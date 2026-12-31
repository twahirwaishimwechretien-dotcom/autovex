// ==========================================================
// AUTOVEX - "SERPENTINE" SCROLL STORY
// A drive chain made of real metal links slithers like a snake.
//   Act 1  giant title behind the coiled chain, gem swatches change the finish
//   Act 2  the camera dives into the sprocket "head", the chain turns gold
//   Act 3  the chain closes into a loop, the page turns cream and a
//          product panel opens (finish, vehicle, WhatsApp enquiry)
// Inspired by a jewelry-brand reel, rebuilt with an auto spare part.
// - pinned scroll section, one WebGL canvas, instanced links (light)
// - pauses off-screen, low-power mode, nothing is added without WebGL
// ==========================================================

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeEnvironment } from "./autovex-parts.js";

const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const N = lowPower ? 28 : 38;          // number of links
const PITCH = 0.5;                      // world distance between two pins
const LEN = N * PITCH;

const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = function (a, b, t) { return a + (b - a) * t; };

function webglOK() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
}

const GEMS = [
    { id: "diamond", name: "Diamond", finish: "Steel", eye: 0xcfeaff, col: 0xcfd3d8, metal: 1.0, rough: 0.26, coat: 0, css: "#dfe9f2" },
    { id: "emerald", name: "Emerald", finish: "Gold", eye: 0x2ecc71, col: 0xd9a441, metal: 1.0, rough: 0.22, coat: 0, css: "#2ecc71" },
    { id: "ruby", name: "Ruby", finish: "Wine", eye: 0xff3b4d, col: 0xa71938, metal: 0.55, rough: 0.24, coat: 1, css: "#d81f3a" }
];

// ---------------------------------------------------------- page layout
const CSS = `
.av-serp { position: relative; height: 420vh; background: #1d1210; color: #F1E3CB; }
.av-serp-stage { position: sticky; top: var(--av-header, 0px); height: calc(100vh - var(--av-header, 0px)); min-height: 560px; overflow: hidden; }
.av-serp-bg, .av-serp-bg2 { position: absolute; inset: 0; }
.av-serp-bg { background: radial-gradient(70% 80% at 50% 45%, #7a1428 0%, #3b0f18 45%, #1d1210 100%); }
.av-serp-bg2 { background: #E8D5B3; opacity: 0; }
.av-serp-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 3; }
.av-serp-title {
    position: absolute; left: 0; right: 0; top: 17%; z-index: 2; text-align: center; pointer-events: none;
    font-family: "Playfair Display", Georgia, "Times New Roman", serif; font-weight: 500;
    font-size: clamp(64px, 17vw, 270px); line-height: 1; letter-spacing: -0.02em; color: #F1E3CB; white-space: nowrap;
}
.av-serp-cap { position: absolute; left: 6%; top: 28px; z-index: 4; margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 3px; color: #F1E3CB; opacity: .85; transition: color .4s; }
.av-serp-hint { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 4; font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: 16px; color: #F1E3CB; opacity: .8; }
.av-serp-gems { position: absolute; left: 6%; bottom: 26px; z-index: 5; display: flex; align-items: center; gap: 10px; }
.av-serp-gems button, .av-serp-panel .av-serp-sw button {
    width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 2px solid rgba(241,227,203,.55); cursor: pointer; transition: transform .2s, border-color .2s;
}
.av-serp-gems button:hover, .av-serp-panel .av-serp-sw button:hover { transform: scale(1.12); }
.av-serp-gems button.is-on, .av-serp-panel .av-serp-sw button.is-on { border-color: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.25); }
.av-serp-gemname { font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: 14px; margin-left: 4px; }
.av-serp-act2 { position: absolute; left: 6%; bottom: 14%; z-index: 5; max-width: 380px; opacity: 0; transform: translateY(20px); transition: opacity .5s, transform .5s; pointer-events: none; }
.av-serp-act2.is-on { opacity: 1; transform: none; pointer-events: auto; }
.av-serp-act2 small { display: block; font-size: 11px; font-weight: 800; letter-spacing: 3px; margin-bottom: 8px; }
.av-serp-act2 h3 { margin: 0 0 8px; font-family: "Playfair Display", Georgia, serif; font-style: italic; font-weight: 500; font-size: clamp(44px, 6vw, 78px); line-height: 1; }
.av-serp-act2 p { margin: 0 0 18px; font-size: 14px; line-height: 1.7; opacity: .9; }
.av-serp-btn { display: inline-block; background: #F1E3CB; color: #4A3428; border: 0; border-radius: 999px; padding: 13px 26px; font-size: 12px; font-weight: 900; letter-spacing: 1.5px; cursor: pointer; text-decoration: none; }
.av-serp-btn:hover { background: #fff; }
.av-serp-panel {
    position: absolute; right: 5%; top: 50%; z-index: 5; width: min(380px, 40%); transform: translateY(-46%); opacity: 0; pointer-events: none;
    background: #F1E3CB; color: #4A3428; border: 1px solid rgba(74,52,40,.16); border-radius: 16px; padding: 28px; box-shadow: 0 24px 60px rgba(74,52,40,.2);
    transition: opacity .5s, transform .5s;
}
.av-serp-panel.is-on { opacity: 1; transform: translateY(-50%); pointer-events: auto; }
.av-serp-panel small { display: block; color: #A71938; font-size: 11px; font-weight: 900; letter-spacing: 2.4px; margin-bottom: 8px; }
.av-serp-panel h3 { margin: 0 0 4px; font-family: "Playfair Display", Georgia, serif; font-weight: 500; font-size: 36px; line-height: 1.05; }
.av-serp-panel .av-serp-price { margin: 0 0 18px; font-size: 13px; font-weight: 900; letter-spacing: 1.6px; color: #A71938; }
.av-serp-panel label { display: block; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; margin: 14px 0 8px; }
.av-serp-panel .av-serp-sw { display: flex; align-items: center; gap: 10px; }
.av-serp-panel .av-serp-sw button { border-color: rgba(74,52,40,.35); }
.av-serp-panel .av-serp-sw button.is-on { border-color: #4A3428; box-shadow: 0 0 0 3px rgba(74,52,40,.18); }
.av-serp-panel input { width: 100%; min-height: 46px; padding: 0 14px; border: 1px solid rgba(74,52,40,.25); border-radius: 10px; background: #FFF9EF; color: #4A3428; font-size: 14px; font-family: inherit; box-sizing: border-box; }
.av-serp-panel .av-serp-wa { display: block; width: 100%; text-align: center; margin-top: 18px; background: #A71938; color: #fff; padding: 14px; border-radius: 999px; font-size: 12px; font-weight: 900; letter-spacing: 1.4px; text-decoration: none; box-sizing: border-box; }
.av-serp-panel .av-serp-wa:hover { background: #80132b; }
.av-serp.is-light .av-serp-cap, .av-serp.is-light .av-serp-hint { color: #4A3428; }
.av-serp.is-light .av-serp-gems { opacity: 0; pointer-events: none; }
@media (max-width: 800px) {
    .av-serp { height: 380vh; }
    .av-serp-title { top: 20%; font-size: clamp(48px, 17vw, 120px); }
    .av-serp-cap { left: 5%; top: 16px; font-size: 10px; }
    .av-serp-gems { left: 5%; bottom: 18px; }
    .av-serp-act2 { left: 5%; right: 5%; bottom: 80px; max-width: none; }
    .av-serp-panel { right: 4%; left: 4%; width: auto; top: auto; bottom: 14px; transform: none; padding: 18px; }
    .av-serp-panel.is-on { transform: none; }
    .av-serp-panel h3 { font-size: 26px; }
}
@media (prefers-reduced-motion: reduce) { .av-serp-act2, .av-serp-panel { transition: none; } }
`;

function buildDom() {
    if (!document.getElementById("avSerpFont")) {
        const l = document.createElement("link");
        l.id = "avSerpFont";
        l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap";
        document.head.appendChild(l);
    }
    const st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    const gemBtns = GEMS.map(function (g, i) {
        return '<button type="button" data-g="' + i + '" aria-label="' + g.name + ' (' + g.finish + ')" style="background:' + g.css + '"></button>';
    }).join("");

    const sec = document.createElement("section");
    sec.className = "av-serp";
    sec.id = "serpentine";
    sec.setAttribute("aria-label", "Serpentine chain");
    sec.innerHTML =
        '<div class="av-serp-stage">' +
        '<div class="av-serp-bg"></div><div class="av-serp-bg2"></div>' +
        '<div class="av-serp-title" aria-hidden="true">SERPENTINE</div>' +
        '<canvas class="av-serp-canvas" aria-hidden="true"></canvas>' +
        '<p class="av-serp-cap">THE SERPENTINE COLLECTION</p>' +
        '<div class="av-serp-hint" id="avSerpHint">Scroll \u2193</div>' +
        '<div class="av-serp-gems" id="avSerpGems">' + gemBtns + '<span class="av-serp-gemname" id="avSerpGemName"></span></div>' +
        '<div class="av-serp-act2" id="avSerpAct2"><small>THE SIGNATURE DRIVE</small><h3>Serpentine</h3>' +
        '<p>A drive chain that winds through every engine. Preview it in steel, gold or wine, then ask us for the real part.</p>' +
        '<button type="button" class="av-serp-btn" id="avSerpPersonalize">Personalize</button></div>' +
        '<aside class="av-serp-panel" id="avSerpPanel" aria-label="Serpentine chain details">' +
        '<small>AUTOVEX SIGNATURE</small><h3>Serpentine Chain Kit</h3><p class="av-serp-price">ASK FOR PRICE</p>' +
        '<label>FINISH <span id="avSerpFinish"></span></label><div class="av-serp-sw" id="avSerpSw">' + gemBtns + '</div>' +
        '<label for="avSerpVehicle">YOUR VEHICLE</label><input id="avSerpVehicle" type="text" placeholder="Brand, model and year">' +
        '<a class="av-serp-wa" id="avSerpWa" href="#contact" target="_blank" rel="noopener noreferrer">ENQUIRE ON WHATSAPP</a>' +
        '</aside></div>';
    const anchor = document.querySelector(".av-parts");
    if (anchor) anchor.parentNode.insertBefore(sec, anchor);
    else (document.querySelector("main") || document.body).appendChild(sec);
    return sec;
}

// ---------------------------------------------------------- 3D pieces
function stadiumGeo(thickness, rr, hole, pitch, xOff) {
    const s = new THREE.Shape();
    const h = pitch / 2;
    s.absarc(-h, 0, rr, Math.PI / 2, Math.PI * 1.5, false);
    s.lineTo(h, -rr);
    s.absarc(h, 0, rr, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-h, rr);
    [-h, h].forEach(function (cx) {
        const p = new THREE.Path();
        p.absarc(cx, 0, hole, 0, Math.PI * 2, true);
        s.holes.push(p);
    });
    const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 10 });
    g.translate(0, 0, -thickness / 2 + xOff);
    g.rotateY(-Math.PI / 2);          // chain axis -> +Z, plate thickness -> X
    return g;
}

function cylXGeo(r, len, z, seg) {
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.rotateZ(Math.PI / 2);            // axis along X
    g.translate(0, 0, z);
    return g;
}

function linkGeo(outer) {
    const gap = outer ? 0.36 : 0.22;
    const parts = [stadiumGeo(0.08, 0.3, 0.12, 1, gap), stadiumGeo(0.08, 0.3, 0.12, 1, -gap)];
    // stadiumGeo already rotated: its xOff moved along thickness before rotation, so plates sit at +/-gap on X
    if (outer) {
        parts.push(cylXGeo(0.1, 0.96, -0.5, 10), cylXGeo(0.1, 0.96, 0.5, 10));
    } else {
        parts.push(cylXGeo(0.24, 0.36, -0.5, 14), cylXGeo(0.24, 0.36, 0.5, 14));
    }
    // plates and cylinders are built differently (indexed / not indexed): make them all the same before joining
    const flat = parts.map(function (g) { return g.index ? g.toNonIndexed() : g; });
    const merged = mergeGeometries(flat);
    if (!merged) {
        console.error("AUTOVEX Serpentine: could not join the link parts, using a simple link instead");
        return new THREE.BoxGeometry(0.7, 0.3, 1.0);
    }
    return merged;
}

function gearGeo(teeth, rOut, rIn, depth) {
    const s = new THREE.Shape();
    for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2, st = (Math.PI * 2) / teeth;
        [[0, rIn], [0.2, rOut], [0.55, rOut], [0.75, rIn]].forEach(function (p, k) {
            const x = Math.cos(a + st * p[0]) * p[1], y = Math.sin(a + st * p[0]) * p[1];
            if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
        });
    }
    s.closePath();
    const h = new THREE.Path();
    h.absarc(0, 0, rIn * 0.45, 0, Math.PI * 2, true);
    s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 8 });
    g.translate(0, 0, -depth / 2);
    return g;
}

// position of a joint along the slithering body
function bodyPos(s, t, out) {
    const u = s / LEN;
    const amp = 0.25 + 3.4 * Math.pow(u, 0.8);
    const ph = s * 0.55 - t * 1.3;
    out[0] = amp * Math.sin(ph);
    out[1] = (0.15 + 1.5 * u) * Math.sin(s * 0.33 - t * 0.9 + 1.2) + 0.2 * Math.sin(ph * 2);
    out[2] = 2.0 - s * 0.2 + 1.1 * Math.cos(ph) * u;
}

function run(sec) {
    const stage = sec.querySelector(".av-serp-stage");
    const canvas = sec.querySelector(".av-serp-canvas");
    const bgDark = sec.querySelector(".av-serp-bg");
    const bgLight = sec.querySelector(".av-serp-bg2");
    const title = sec.querySelector(".av-serp-title");
    const hint = sec.querySelector("#avSerpHint");
    const act2 = sec.querySelector("#avSerpAct2");
    const panel = sec.querySelector("#avSerpPanel");
    const gemName = sec.querySelector("#avSerpGemName");
    const finishLbl = sec.querySelector("#avSerpFinish");
    const vehicle = sec.querySelector("#avSerpVehicle");
    const wa = sec.querySelector("#avSerpWa");
    const gemBtns = Array.prototype.slice.call(sec.querySelectorAll(".av-serp-gems button, .av-serp-sw button"));

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !lowPower, alpha: true });
    renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.environment = makeEnvironment(renderer);
    const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
    key.position.set(3, 5, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff4d6a, 1.4);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

    const mat = new THREE.MeshPhysicalMaterial({ color: GEMS[0].col, metalness: 1, roughness: 0.26, clearcoatRoughness: 0.15, envMapIntensity: 1.4 });
    const half = Math.ceil(N / 2);
    const outerMesh = new THREE.InstancedMesh(linkGeo(true), mat, half);
    const innerMesh = new THREE.InstancedMesh(linkGeo(false), mat, N - half);
    outerMesh.frustumCulled = false;
    innerMesh.frustumCulled = false;
    scene.add(outerMesh, innerMesh);

    const head = new THREE.Group();
    const gear = new THREE.Mesh(gearGeo(14, 0.62, 0.5, 0.26), mat);
    head.add(gear);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: GEMS[0].eye, emissiveIntensity: 2.6, roughness: 0.15 });
    const eyes = [-1, 1].map(function (sx) {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), eyeMat);
        e.position.set(sx * 0.2, 0.12, 0.2);
        head.add(e);
        return e;
    });
    scene.add(head);

    const dummy = new THREE.Object3D();
    const P = [];
    for (let i = 0; i <= N; i++) P.push([0, 0, 0]);
    const tmp = [0, 0, 0];

    // ---- finish / gem
    let gemIdx = 0, manual = false, autoIdx = 0;
    function applyGem(i) {
        gemIdx = i;
        const g = GEMS[i];
        mat.color.setHex(g.col);
        mat.metalness = g.metal;
        mat.roughness = g.rough;
        mat.clearcoat = g.coat;
        eyeMat.emissive.setHex(g.eye);
        gemBtns.forEach(function (b) { b.classList.toggle("is-on", Number(b.getAttribute("data-g")) === i); });
        gemName.textContent = g.name + " \u00b7 " + g.finish;
        finishLbl.textContent = "\u2014 " + g.finish;
        updateWa();
    }
    function updateWa() {
        const num = (typeof whatsappNumber !== "undefined") ? whatsappNumber : "";
        const msg = "Hello AUTOVEX, I am interested in the Serpentine Chain Kit (finish: " + GEMS[gemIdx].finish + ").\n" +
            "Vehicle: " + (vehicle.value || "not provided") + "\nPlease confirm the price, availability and vehicle compatibility.";
        wa.href = num ? "https://wa.me/" + num + "?text=" + encodeURIComponent(msg) : "#contact";
    }
    gemBtns.forEach(function (b) {
        b.addEventListener("click", function () { manual = true; applyGem(Number(b.getAttribute("data-g"))); });
    });
    vehicle.addEventListener("input", updateWa);
    applyGem(0);

    sec.querySelector("#avSerpPersonalize").addEventListener("click", function () {
        const top = sec.getBoundingClientRect().top + window.scrollY;
        const range = sec.offsetHeight - stage.offsetHeight;
        window.scrollTo({ top: top + range * 0.9, behavior: reduce ? "auto" : "smooth" });
    });

    // ---- layout + scroll
    let narrow = false;
    function layout() {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        narrow = camera.aspect < 0.95;
    }
    new ResizeObserver(layout).observe(stage);
    layout();

    let pTarget = 0, p = 0;
    function readScroll() {
        const r = sec.getBoundingClientRect();
        const range = sec.offsetHeight - stage.offsetHeight;
        pTarget = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
    }
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    p = pTarget;

    let visible = false;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(sec);
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); sec.style.display = "none"; });

    // ---- frame
    const clock = new THREE.Clock();
    let t = 0, last = 0;
    const camTarget = [0, 0, 0];

    function frame(now) {
        requestAnimationFrame(frame);
        if (!visible || document.hidden) { clock.getDelta(); return; }
        if (lowPower && now - last < 33) return;
        last = now;
        const dt = Math.min(clock.getDelta(), 0.05);
        p += (pTarget - p) * Math.min(1, dt * 6);
        if (!reduce) t += dt;

        const a1 = 1 - smooth(0.22, 0.36, p);
        const a2on = p > 0.34 && p < 0.6;
        const b = smooth(0.58, 0.8, p);                           // loop + cream page
        const zoom = smooth(0.2, 0.42, p) - smooth(0.5, 0.68, p);  // dive into the head

        // automatic gold + emerald in the middle of the story, like the reel
        if (!manual) {
            const want = p > 0.38 ? 1 : 0;
            if (want !== autoIdx) { autoIdx = want; applyGem(want); }
        }

        // joints: slither <-> loop
        const R = LEN / (Math.PI * 2);
        const cx = narrow ? 0 : -2.3, cy = narrow ? 1.5 : 0;
        for (let j = 0; j <= N; j++) {
            bodyPos(j * PITCH, t, tmp);
            const ang = (j / N) * Math.PI * 2 + t * 0.15;
            const rx = cx + R * Math.cos(ang), ry = cy + R * Math.sin(ang), rz = 0.2 * Math.sin(ang * 3 + t);
            P[j][0] = lerp(tmp[0], rx, b);
            P[j][1] = lerp(tmp[1], ry, b);
            P[j][2] = lerp(tmp[2], rz, b);
        }
        let oi = 0, ii = 0;
        for (let j = 0; j < N; j++) {
            const A = P[j], B = P[j + 1];
            dummy.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2);
            dummy.lookAt(B[0], B[1], B[2]);
            dummy.scale.set(PITCH * 1.45, PITCH * 1.45, PITCH);      // chunkier links
            dummy.updateMatrix();
            if (j % 2 === 0) outerMesh.setMatrixAt(oi++, dummy.matrix); else innerMesh.setMatrixAt(ii++, dummy.matrix);
        }
        outerMesh.instanceMatrix.needsUpdate = true;
        innerMesh.instanceMatrix.needsUpdate = true;

        head.position.set(P[0][0], P[0][1], P[0][2] + 0.1);
        head.rotation.set(0, 0, 0);
        head.scale.setScalar(1.55);
        gear.rotation.z = t * 0.8;
        const pulse = 1 + 0.25 * Math.sin(t * 3);
        eyeMat.emissiveIntensity = 2.6 * pulse;

        // camera: wide -> dive into the head -> back for the loop
        const dist = narrow ? 15 : 11.5;
        camTarget[0] = lerp(0, P[0][0], zoom);
        camTarget[1] = lerp(narrow ? 0.4 : 0, P[0][1], zoom);
        camTarget[2] = lerp(0, P[0][2], zoom);
        camera.position.set(camTarget[0] * 0.3, camTarget[1] * 0.3 + 0.2, dist - (dist - 5.2) * zoom);
        camera.lookAt(camTarget[0], camTarget[1], camTarget[2]);

        // page: title, backdrop, texts
        title.style.opacity = a1.toFixed(3);
        title.style.transform = "translateY(" + (zoom * -40).toFixed(1) + "px) scale(" + (1 + zoom * 0.12).toFixed(3) + ")";
        bgLight.style.opacity = b.toFixed(3);
        bgDark.style.opacity = (1 - b).toFixed(3);
        hint.style.opacity = (0.8 * (1 - smooth(0.0, 0.08, p))).toFixed(3);
        act2.classList.toggle("is-on", a2on);
        panel.classList.toggle("is-on", p > 0.84);
        sec.classList.toggle("is-light", b > 0.55);

        try {
            renderer.render(scene, camera);
        } catch (err) {
            if (!frame.warned) { frame.warned = true; console.error("AUTOVEX Serpentine could not draw:", err); }
        }
    }
    requestAnimationFrame(frame);
}

function start() {
    if (!webglOK()) return;
    let sec;
    try {
        sec = buildDom();
        run(sec);
    } catch (err) {
        console.error("AUTOVEX Serpentine failed, skipping it:", err);
        if (sec && sec.parentNode) sec.parentNode.removeChild(sec);
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
