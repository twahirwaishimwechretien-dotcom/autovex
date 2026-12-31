// ==========================================================
// AUTOVEX - THE PORTAL (flagship cinematic intro)
//   1  Hero: your G-Wagon, a giant title, light-colour swatches
//   2  "Scroll to enter": zoom into the round LED headlight
//   3  Fly through the lens like a tunnel
//   4  A dark parts hall: spare parts hang on a curved rail
//   5  The camera glides to the hero part, a night city fades in
//   6  Product page: title, finish swatches, WhatsApp enquiry
// Inspired by a streetwear reel (tiger eye -> boutique -> product),
// rebuilt with the AUTOVEX G-Wagon and spare parts.
// - one WebGL canvas, built only when you start scrolling
// - the old hero is hidden only when this works; otherwise it stays
// ==========================================================

import * as THREE from "three";
import { makeEnvironment, makeMaterials } from "./autovex-parts.js";
import { ALL_PARTS } from "./autovex-registry.js";

const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const IMG_W = 1672, IMG_H = 941;       // size of autovex-g-wagon.webp
const HX = 0.445, HY = 0.50;           // the round LED headlight inside the photo
const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = function (a, b, t) { return a + (b - a) * t; };

function webglOK() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
}

const THEMES = [
    { name: "Crimson", css: "#ff2a4a", hex: 0xff2a4a, cal: 0xa71938 },
    { name: "Ice", css: "#5db7ff", hex: 0x5db7ff, cal: 0x2d6fb5 },
    { name: "Pearl", css: "#fff4e0", hex: 0xfff4e0, cal: 0xcfd3d8 }
];

const CSS = `
.av-portal { position: relative; height: 780vh; background: #050305; color: #F1E3CB; }
.av-pt-stage { position: sticky; top: var(--av-header, 0px); height: calc(100vh - var(--av-header, 0px)); min-height: 560px; overflow: hidden; background: #050305; }
.av-pt-city, .av-pt-photo, .av-pt-glow, .av-pt-canvas { position: absolute; }
.av-pt-city { inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; z-index: 0; }
.av-pt-photo { z-index: 1; background: url("autovex-g-wagon.webp") center / 100% 100% no-repeat; will-change: transform, opacity; }
.av-pt-glow { inset: 0; z-index: 2; pointer-events: none; mix-blend-mode: screen; transition: background .5s; }
.av-pt-canvas { inset: 0; width: 100%; height: 100%; z-index: 3; opacity: 0; display: block; }
.av-pt-title { position: absolute; left: 4%; right: 4%; top: 7%; z-index: 4; pointer-events: none; text-align: left;
    font-family: "Arial Black", Arial, Helvetica, sans-serif; font-weight: 900; font-style: italic; letter-spacing: -0.03em; line-height: .9;
    font-size: clamp(70px, 19vw, 300px); color: #fff; text-shadow: 0 10px 40px rgba(0,0,0,.5); white-space: nowrap; }
.av-pt-script { position: absolute; left: 5%; bottom: 17%; z-index: 4; pointer-events: none; margin: 0;
    font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: clamp(22px, 3vw, 40px); color: #fff; text-shadow: 0 4px 20px rgba(0,0,0,.6); }
.av-pt-enter { position: absolute; left: 50%; top: 18px; transform: translateX(-50%); z-index: 6; display: flex; gap: 14px; align-items: center; }
.av-pt-enter span { background: rgba(10,6,8,.55); border: 1px solid rgba(255,255,255,.35); color: #fff; border-radius: 999px; padding: 9px 18px; font-size: 12px; font-weight: 800; letter-spacing: 1.4px; backdrop-filter: blur(6px); }
.av-pt-enter a { color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; text-decoration: underline; opacity: .85; }
.av-pt-sw { position: absolute; left: 5%; bottom: 7%; z-index: 6; display: flex; align-items: center; gap: 12px; }
.av-pt-sw button, .av-pt-panel .av-pt-sw2 button { width: 30px; height: 30px; padding: 0; border-radius: 50%; border: 2px solid rgba(255,255,255,.6); cursor: pointer; transition: transform .2s; }
.av-pt-sw button:hover, .av-pt-panel .av-pt-sw2 button:hover { transform: scale(1.12); }
.av-pt-sw button.is-on, .av-pt-panel .av-pt-sw2 button.is-on { border-color: #fff; box-shadow: 0 0 0 4px rgba(255,255,255,.22); }
.av-pt-swname { font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: 15px; color: #fff; }
.av-pt-big { position: absolute; left: 5%; top: 10%; z-index: 5; margin: 0; pointer-events: none; opacity: 0; transition: opacity .6s;
    font-family: "Playfair Display", Georgia, serif; font-style: italic; font-weight: 700; font-size: clamp(54px, 10vw, 160px); line-height: .95; color: #fff; text-shadow: 0 8px 40px rgba(0,0,0,.6); }
.av-pt-big.is-on { opacity: 1; }
.av-pt-caption { position: absolute; left: 5%; bottom: 8%; z-index: 5; max-width: 340px; opacity: 0; transition: opacity .6s; pointer-events: none; }
.av-pt-caption.is-on { opacity: 1; }
.av-pt-caption small { display: block; font-size: 11px; font-weight: 800; letter-spacing: 3px; margin-bottom: 8px; color: #F1E3CB; }
.av-pt-caption p { margin: 0; font-size: 14px; line-height: 1.7; color: #F1E3CB; }
.av-pt-panel { position: absolute; right: 5%; bottom: 8%; z-index: 6; width: min(340px, 42%); background: rgba(12,8,10,.72); backdrop-filter: blur(14px);
    border: 1px solid rgba(255,255,255,.18); border-radius: 14px; padding: 22px; color: #fff; opacity: 0; transform: translateY(20px); pointer-events: none; transition: opacity .5s, transform .5s; }
.av-pt-panel.is-on { opacity: 1; transform: none; pointer-events: auto; }
.av-pt-panel small { display: block; font-size: 11px; font-weight: 800; letter-spacing: 2.4px; opacity: .7; margin-bottom: 6px; }
.av-pt-panel h3 { margin: 0 0 4px; font-family: "Playfair Display", Georgia, serif; font-weight: 500; font-size: 28px; }
.av-pt-panel .av-pt-price { margin: 0 0 12px; font-size: 12px; font-weight: 900; letter-spacing: 1.6px; color: #ff9aa9; }
.av-pt-panel label { display: block; font-size: 10px; font-weight: 800; letter-spacing: 1.6px; margin: 12px 0 8px; opacity: .85; }
.av-pt-panel .av-pt-sw2 { display: flex; gap: 10px; }
.av-pt-panel input { width: 100%; min-height: 42px; padding: 0 12px; border: 1px solid rgba(255,255,255,.25); border-radius: 8px; background: rgba(255,255,255,.08); color: #fff; font-size: 13px; font-family: inherit; box-sizing: border-box; }
.av-pt-panel input::placeholder { color: rgba(255,255,255,.55); }
.av-pt-panel .av-pt-wa { display: block; text-align: center; margin-top: 14px; background: #A71938; color: #fff; padding: 13px; border-radius: 999px; font-size: 11px; font-weight: 900; letter-spacing: 1.4px; text-decoration: none; }
.av-pt-panel .av-pt-wa:hover { background: #80132b; }
.av-pt-panel .av-pt-more { display: block; text-align: center; margin-top: 10px; color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 1.4px; opacity: .8; text-decoration: underline; }
@media (max-width: 800px) {
    .av-portal { height: 680vh; }
    .av-pt-title { top: 6%; }
    .av-pt-script { bottom: 22%; }
    .av-pt-sw { bottom: 5%; }
    .av-pt-big { top: 8%; }
    .av-pt-caption { bottom: 28%; max-width: 80%; }
    .av-pt-panel { right: 4%; left: 4%; width: auto; bottom: 14px; padding: 16px; }
}
@media (prefers-reduced-motion: reduce) { .av-pt-panel, .av-pt-big, .av-pt-caption { transition: none; } }
`;

function buildDom() {
    if (!document.getElementById("avSerpFont") && !document.getElementById("avStFont") && !document.getElementById("avPtFont")) {
        const l = document.createElement("link");
        l.id = "avPtFont";
        l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500;1,700&display=swap";
        document.head.appendChild(l);
    }
    const st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    const sw = THEMES.map(function (t, i) {
        return '<button type="button" data-t="' + i + '" aria-label="' + t.name + '" style="background:' + t.css + '"></button>';
    }).join("");

    const sec = document.createElement("section");
    sec.className = "av-portal";
    sec.id = "portal";
    sec.setAttribute("aria-label", "AUTOVEX intro");
    sec.innerHTML =
        '<div class="av-pt-stage">' +
        '<canvas class="av-pt-city" aria-hidden="true"></canvas>' +
        '<div class="av-pt-photo" aria-hidden="true"></div>' +
        '<div class="av-pt-glow"></div>' +
        '<canvas class="av-pt-canvas" aria-hidden="true"></canvas>' +
        '<h1 class="av-pt-title">AUTOVEX</h1>' +
        '<p class="av-pt-script">Every Part. Every Drive.</p>' +
        '<div class="av-pt-enter"><span>Scroll to enter \u2193</span><a href="#parts">Skip to shop</a></div>' +
        '<div class="av-pt-sw" id="avPtSw1">' + sw + '<span class="av-pt-swname"></span></div>' +
        '<h2 class="av-pt-big">Night Drive</h2>' +
        '<div class="av-pt-caption" id="avPtCap1"><small>THE PARTS HALL</small><p>Every part has a story. Follow the rail, then choose yours.</p></div>' +
        '<aside class="av-pt-panel"><small>AUTOVEX SIGNATURE</small><h3>Performance Brake Kit</h3><p class="av-pt-price">ASK FOR PRICE</p>' +
        '<label>COLOUR <span class="av-pt-fname"></span></label><div class="av-pt-sw2">' + sw + '</div>' +
        '<label>YOUR VEHICLE</label><input type="text" class="av-pt-veh" placeholder="Brand, model and year">' +
        '<a class="av-pt-wa" href="#contact" target="_blank" rel="noopener noreferrer">ENQUIRE ON WHATSAPP</a>' +
        '<a class="av-pt-more" href="#parts">Browse all parts \u2193</a></aside>' +
        '</div>';
    const main = document.querySelector("main") || document.body;
    main.insertBefore(sec, main.firstChild);
    return sec;
}

// ---------------------------------------------------------- the night city (drawn once)
function drawCity(cv) {
    const W = 1600, H = 900;
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#070b18");
    sky.addColorStop(0.55, "#1b1030");
    sky.addColorStop(0.82, "#4a1a30");
    sky.addColorStop(1, "#1a0a12");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) {
        g.fillStyle = "rgba(255,255,255," + (0.15 + Math.random() * 0.5) + ")";
        g.fillRect(Math.random() * W, Math.random() * H * 0.5, 1.5, 1.5);
    }
    // tower
    const tx = W * 0.72, tb = H * 0.86, th = H * 0.5;
    g.strokeStyle = "rgba(255,120,40,.9)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(tx - 70, tb); g.lineTo(tx, tb - th); g.lineTo(tx + 70, tb);
    g.moveTo(tx - 52, tb - th * 0.3); g.lineTo(tx + 52, tb - th * 0.3);
    g.moveTo(tx - 34, tb - th * 0.6); g.lineTo(tx + 34, tb - th * 0.6);
    g.stroke();
    const tg = g.createRadialGradient(tx, tb - th * 0.45, 4, tx, tb - th * 0.45, 260);
    tg.addColorStop(0, "rgba(255,130,40,.35)");
    tg.addColorStop(1, "rgba(255,130,40,0)");
    g.fillStyle = tg;
    g.fillRect(tx - 260, tb - th * 0.45 - 260, 520, 520);
    // buildings (three layers)
    for (let layer = 0; layer < 3; layer++) {
        const base = H * (0.7 + layer * 0.07);
        let x = -40;
        while (x < W + 40) {
            const w = 44 + Math.random() * 80;
            const h = (80 + Math.random() * 260) * (1 - layer * 0.22);
            g.fillStyle = "rgba(" + (10 + layer * 6) + "," + (8 + layer * 4) + "," + (16 + layer * 6) + ",1)";
            g.fillRect(x, base - h, w, h + 400);
            if (layer >= 1) {
                for (let wy = base - h + 10; wy < base - 6; wy += 14) {
                    for (let wx = x + 6; wx < x + w - 6; wx += 11) {
                        if (Math.random() < 0.28) {
                            g.fillStyle = Math.random() < 0.8 ? "rgba(255,214,120,.85)" : "rgba(160,200,255,.8)";
                            g.fillRect(wx, wy, 4, 6);
                        }
                    }
                }
            }
            x += w + 2 + Math.random() * 10;
        }
    }
    // bokeh
    for (let i = 0; i < 46; i++) {
        const x = Math.random() * W, y = H * (0.45 + Math.random() * 0.5), r = 14 + Math.random() * 40;
        const c = ["255,214,120", "255,120,150", "160,200,255", "255,255,255"][Math.floor(Math.random() * 4)];
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(" + c + ",.28)");
        gr.addColorStop(1, "rgba(" + c + ",0)");
        g.fillStyle = gr;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    }
}

// ---------------------------------------------------------- the 3D scene
const RINGS = lowPower ? 17 : 23;
const SPACING = 0.95;
const HALL_Z = -36;
const ARC_R = 9;

function buildScene(renderer) {
    const scene = new THREE.Scene();
    scene.environment = makeEnvironment(renderer);
    scene.fog = new THREE.FogExp2(0x070508, 0.03);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xfff1dc, 1.2);
    key.position.set(2, 6, 8);
    scene.add(key);
    const heroLight = new THREE.PointLight(0xff2a4a, 120, 24, 2);
    heroLight.position.set(0, 2.6, HALL_Z + 3.5);
    scene.add(heroLight);
    const tunnelLight = new THREE.PointLight(0xff2a4a, 60, 26, 2);
    tunnelLight.position.set(0, 0, -6);
    scene.add(tunnelLight);

    // ---- the lens tunnel
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 1, roughness: 0.28, emissive: 0xff2a4a, emissiveIntensity: 0.9 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: 1, roughness: 0.4 });
    const tunnel = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(1.75, 0.05, 8, lowPower ? 40 : 72);
    const bladeGeo = new THREE.BoxGeometry(0.06, 0.55, 0.14);
    for (let i = 0; i < RINGS; i++) {
        const r = new THREE.Mesh(ringGeo, ringMat);
        r.position.z = -i * SPACING;
        tunnel.add(r);
        const n = lowPower ? 14 : 26;
        for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2 + i * 0.09;
            const b = new THREE.Mesh(bladeGeo, bladeMat);
            b.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, -i * SPACING - 0.3);
            b.rotation.z = a + Math.PI / 2 + 0.5;
            tunnel.add(b);
        }
    }
    scene.add(tunnel);

    // ---- the parts hall
    const M = makeMaterials();
    const keys = lowPower
        ? ["plug", "radiator", "shock", "brake", "battery", "headlight", "alternator"]
        : ["filter", "plug", "radiator", "shock", "brake", "battery", "headlight", "alternator", "clutch"];
    const heroIdx = Math.floor(keys.length / 2);
    const steelRail = new THREE.MeshStandardMaterial({ color: 0xb9bdc3, metalness: 1, roughness: 0.25, envMapIntensity: 1.2 });

    const railPts = [];
    for (let a = -88; a <= 88; a += 4) {
        const al = a * Math.PI / 180;
        railPts.push(new THREE.Vector3(ARC_R * Math.sin(al), 3.2, HALL_Z - ARC_R * (1 - Math.cos(al))));
    }
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 90, 0.05, 8, false), steelRail));

    const items = keys.map(function (key, i) {
        const off = (i - heroIdx);
        const al = off * 0.31;
        const x = ARC_R * Math.sin(al), z = HALL_Z - ARC_R * (1 - Math.cos(al));
        const holder = new THREE.Group();
        let m = null;
        try {
            m = ALL_PARTS[key](M, { lowPower: lowPower });
            holder.add(m.group);
        } catch (err) {
            console.error("AUTOVEX portal part failed:", key, err);
        }
        let maxDim = 4.6;
        try {
            const sz = new THREE.Box3().setFromObject(holder).getSize(new THREE.Vector3());
            const md = Math.max(sz.x, sz.y, sz.z);
            if (isFinite(md) && md > 0.3) maxDim = md;
        } catch (e) { /* keep default */ }
        const base = 2.5 / maxDim;
        holder.position.set(x, 1.15, z);
        scene.add(holder);
        const hang = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 6), steelRail);
        hang.position.set(x, 3.2 - 0.5, z);
        scene.add(hang);
        return { key: key, holder: holder, hang: hang, base: base, face: -al * 0.55, x: x, z: z, m: m };
    });

    return { scene: scene, camera: camera, tunnel: tunnel, ringMat: ringMat, heroLight: heroLight, tunnelLight: tunnelLight, items: items, heroIdx: heroIdx, M: M };
}

// ---------------------------------------------------------- run
function run(sec) {
    const stage = sec.querySelector(".av-pt-stage");
    const photo = sec.querySelector(".av-pt-photo");
    const glow = sec.querySelector(".av-pt-glow");
    const canvas = sec.querySelector(".av-pt-canvas");
    const city = sec.querySelector(".av-pt-city");
    const title = sec.querySelector(".av-pt-title");
    const script = sec.querySelector(".av-pt-script");
    const enter = sec.querySelector(".av-pt-enter");
    const swBox = sec.querySelector("#avPtSw1");
    const big = sec.querySelector(".av-pt-big");
    const cap = sec.querySelector("#avPtCap1");
    const panel = sec.querySelector(".av-pt-panel");
    const swName = sec.querySelector(".av-pt-swname");
    const fName = sec.querySelector(".av-pt-fname");
    const veh = sec.querySelector(".av-pt-veh");
    const wa = sec.querySelector(".av-pt-wa");
    const swBtns = Array.prototype.slice.call(sec.querySelectorAll(".av-pt-sw button, .av-pt-sw2 button"));

    let theme = 0, S = null, renderer = null, sceneBuilt = false, cityDrawn = false, failed = false;
    let W = 1, H = 1, narrow = false, lay = null;

    function applyTheme(i) {
        theme = i;
        const t = THEMES[i];
        swBtns.forEach(function (b) { b.classList.toggle("is-on", Number(b.getAttribute("data-t")) === i); });
        swName.textContent = t.name;
        fName.textContent = "\u2014 " + t.name;
        const c = t.css;
        glow.style.background =
            "radial-gradient(60% 70% at 0% 55%, " + c + "66 0%, transparent 70%), radial-gradient(60% 70% at 100% 55%, " + c + "55 0%, transparent 70%)";
        if (S) {
            S.ringMat.emissive.setHex(t.hex);
            S.heroLight.color.setHex(t.hex);
            S.tunnelLight.color.setHex(t.hex);
            S.M.red.color.setHex(t.cal);
        }
        updateWa();
    }
    function updateWa() {
        const num = (typeof whatsappNumber !== "undefined") ? whatsappNumber : "";
        const msg = "Hello AUTOVEX, I am interested in the Performance Brake Kit (colour: " + THEMES[theme].name + ").\n" +
            "Vehicle: " + (veh.value || "not provided") + "\nPlease confirm the price, availability and vehicle compatibility.";
        wa.href = num ? "https://wa.me/" + num + "?text=" + encodeURIComponent(msg) : "#contact";
    }
    swBtns.forEach(function (b) { b.addEventListener("click", function () { applyTheme(Number(b.getAttribute("data-t"))); }); });
    veh.addEventListener("input", updateWa);

    function layout() {
        W = stage.clientWidth;
        H = stage.clientHeight;
        narrow = W / Math.max(1, H) < 0.95;
        const sc = Math.max(W / IMG_W, H / IMG_H);
        const bw = IMG_W * sc, bh = IMG_H * sc;
        lay = { left: (W - bw) / 2, top: (H - bh) / 2, bw: bw, bh: bh };
        photo.style.left = lay.left + "px";
        photo.style.top = lay.top + "px";
        photo.style.width = bw + "px";
        photo.style.height = bh + "px";
        photo.style.transformOrigin = (HX * bw) + "px " + (HY * bh) + "px";
    }
    new ResizeObserver(layout).observe(stage);
    layout();

    let pT = 0, p = 0;
    function readScroll() {
        const r = sec.getBoundingClientRect();
        const range = sec.offsetHeight - stage.offsetHeight;
        pT = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
    }
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    p = pT;

    let visible = true;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(sec);

    function failSafe(why) {
        if (failed) return;
        failed = true;
        console.error("AUTOVEX portal off:", why);
        document.documentElement.classList.add("av-portal-off");
        sec.style.display = "none";
    }

    function ensureScene() {
        if (sceneBuilt || failed) return !failed;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !lowPower, alpha: true });
            renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.setClearColor(0x000000, 0);
            canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); failSafe("context lost"); });
            S = buildScene(renderer);
            sceneBuilt = true;
            applyTheme(theme);
        } catch (err) {
            failSafe(err);
        }
        return !failed;
    }

    const clock = new THREE.Clock();
    let t = 0, last = 0;
    let curW = 0, curH = 0;

    function frame(now) {
        requestAnimationFrame(frame);
        if (failed || !visible || document.hidden) { clock.getDelta(); return; }
        if (lowPower && now - last < 33) return;
        last = now;
        const dt = Math.min(clock.getDelta(), 0.05);
        p += (pT - p) * Math.min(1, dt * 6);
        if (!reduce) t += dt;

        // ---- timeline
        const kZoom = smooth(0.07, 0.24, p);                 // zoom into the headlight
        const photoOp = 1 - smooth(0.2, 0.27, p);
        const titleOp = 1 - smooth(0.05, 0.14, p);
        const fly = smooth(0.2, 0.44, p);                    // fly through the lens
        const pan = smooth(0.52, 0.68, p);                   // glide along the rail
        const dolly = smooth(0.68, 0.82, p);                 // close in on the hero part
        const cityOp = smooth(0.7, 0.84, p);
        const outroOn = p > 0.84;

        // ---- photo zoom (headlight stays the centre of the zoom and moves to the middle of the screen)
        const hlX = lay.left + HX * lay.bw, hlY = lay.top + HY * lay.bh;
        const s = lerp(1, narrow ? 5 : 6.5, kZoom);
        const dx = (W / 2 - hlX) * kZoom, dy = (H / 2 - hlY) * kZoom;
        photo.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
        photo.style.opacity = photoOp.toFixed(3);
        title.style.opacity = titleOp.toFixed(3);
        title.style.transform = "translateY(" + (-kZoom * 60).toFixed(0) + "px)";
        script.style.opacity = titleOp.toFixed(3);
        enter.style.opacity = (1 - smooth(0.04, 0.12, p)).toFixed(3);
        swBox.style.opacity = (1 - smooth(0.05, 0.13, p)).toFixed(3);
        swBox.style.pointerEvents = p < 0.1 ? "auto" : "none";
        city.style.opacity = cityOp.toFixed(3);
        big.classList.toggle("is-on", outroOn);
        cap.classList.toggle("is-on", p > 0.5 && p < 0.66);
        panel.classList.toggle("is-on", p > 0.88);

        // ---- 3D (built only when the visitor starts to scroll)
        const needs3d = p > 0.03;
        if (needs3d && !sceneBuilt) { if (!ensureScene()) return; }
        if (!cityDrawn && p > 0.55) { try { drawCity(city); } catch (e) { /* optional */ } cityDrawn = true; }
        if (!sceneBuilt) return;

        const w = Math.max(2, W), h = Math.max(2, H);
        if (w !== curW || h !== curH) { renderer.setSize(w, h, false); curW = w; curH = h; }
        S.camera.aspect = w / h;
        S.camera.updateProjectionMatrix();

        canvas.style.opacity = smooth(0.16, 0.24, p).toFixed(3);

        // camera path
        const camZ = lerp(9, -23.5, fly) - 7 * dolly;
        const hand = smooth(0.4, 0.5, p);
        const camX = -5.5 * hand + 5.5 * pan;
        const camY = lerp(0, 1.3, hand) - 0.25 * pan + 0.1 * dolly;
        const lookZ = lerp(camZ - 10, HALL_Z, hand);
        const lookX = camX * 0.45;
        const lookY = lerp(0, 1.0, hand);
        const narrowPush = narrow ? 3 : 0;
        S.camera.position.set(camX, camY, camZ + narrowPush * hand);
        S.camera.lookAt(lookX, lookY, lookZ);

        // tunnel + lights
        S.tunnel.rotation.z = t * 0.12;
        S.heroLight.intensity = 80 + 60 * pan;
        S.tunnelLight.position.z = camZ - 4;

        // parts: sway gently, the neighbours leave when the hero comes forward
        const leave = smooth(0.64, 0.74, p);
        S.items.forEach(function (it, i) {
            const hero = i === S.heroIdx;
            const k = hero ? 1 : 1 - leave;
            const sc = it.base * (hero ? (1 + 0.45 * dolly) : k);
            it.holder.visible = k > 0.01;
            it.hang.visible = k > 0.01;
            it.hang.scale.y = hero ? 1 - 0.0 : k;
            it.holder.scale.setScalar(Math.max(0.0001, sc));
            it.holder.rotation.y = it.face + Math.sin(t * 0.5 + i) * 0.25 + (hero ? t * 0.35 * dolly : 0);
            it.holder.position.y = (hero ? 1.15 + 0.35 * dolly : 1.15) + Math.sin(t * 0.8 + i) * 0.06;
            if (it.m) {
                const e = hero ? 0.35 * smooth(0.76, 0.9, p) : 0;
                it.m.parts.forEach(function (pt) {
                    if (!pt.base) pt.base = pt.o.position.clone();
                    pt.o.position.set(pt.base.x + pt.v[0] * e, pt.base.y + pt.v[1] * e, pt.base.z + pt.v[2] * e);
                });
                it.m.tick(dt, t);
            }
        });

        try { renderer.render(S.scene, S.camera); } catch (err) { if (!frame.w) { frame.w = 1; console.error("AUTOVEX portal could not draw:", err); } }
    }

    applyTheme(0);
    requestAnimationFrame(frame);
    document.documentElement.classList.add("av-portal-on");
}

function start() {
    if (!webglOK()) { document.documentElement.classList.add("av-portal-off"); return; }
    let sec;
    try {
        sec = buildDom();
        run(sec);
    } catch (err) {
        console.error("AUTOVEX portal failed to start:", err);
        document.documentElement.classList.add("av-portal-off");
        if (sec && sec.parentNode) sec.parentNode.removeChild(sec);
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
