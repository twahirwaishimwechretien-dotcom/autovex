// ==========================================================
// AUTOVEX - FEATURED PARTS SLIDER (inspired by the coffee hero video)
// One 3D part in the middle, a stream of engine oil pours onto it,
// then the part breaks apart and the next one snaps together under
// the same stream. Text on the right changes with each slide,
// a progress bar shows the time left.
// - replaces the plain "FIND WHAT YOU NEED" photo cards (only when
//   3D works; otherwise those cards stay)
// - pauses off-screen / on hover, 30 fps cap on weak laptops
// ==========================================================

import * as THREE from "three";
import { makeEnvironment, makeMaterials } from "./autovex-parts.js";
import { ALL_PARTS } from "./autovex-registry.js";

const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLIDE_SECONDS = 5.5;

const SLIDES = [
    { part: "brake", kicker: "STOPPING POWER", title: "Brake Discs",
      text: "Discs, pads and calipers for your vehicle. Browse what is in stock and ask for the price on WhatsApp." },
    { part: "plug", kicker: "CLEAN IGNITION", title: "Spark Plugs",
      text: "Spark plugs and ignition parts, checked against your vehicle brand, model and year." },
    { part: "radiator", kicker: "STAY COOL", title: "Radiators",
      text: "Radiators and cooling parts that keep your engine at the right temperature." },
    { part: "battery", kicker: "RELIABLE POWER", title: "Car Batteries",
      text: "Batteries and electrical parts for dependable starting. Ask for the price on WhatsApp." },
    { part: "shock", kicker: "SMOOTH RIDE", title: "Shock Absorbers",
      text: "Shock absorbers and suspension parts for a steadier, more comfortable ride." }
];

const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function webglOK() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
}

const CSS = `
.av-showcase { position: relative; background: #E8D5B3; color: #4A3428; padding: 70px 7% 90px; scroll-margin-top: var(--av-header, 78px); overflow: hidden; }
.av-sc-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 30px; align-items: center; max-width: 1250px; margin: 0 auto; min-height: 520px; }
.av-sc-stage { position: relative; height: min(62vh, 560px); min-height: 380px; }
.av-sc-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.av-sc-copy { position: relative; }
.av-sc-eyebrow { color: #A71938; font-size: 11px; font-weight: 900; letter-spacing: 2.6px; margin: 0 0 18px; }
.av-sc-kicker { color: #6a5040; font-size: 12px; font-weight: 800; letter-spacing: 3px; margin: 0 0 6px; }
.av-sc-title { color: #4A3428; font-size: clamp(44px, 6.6vw, 92px); font-weight: 900; line-height: .96; letter-spacing: -3px; margin: 0 0 20px; }
.av-sc-text { color: #6a5040; font-size: 15px; line-height: 1.85; max-width: 440px; margin: 0 0 28px; }
.av-sc-swap { transition: opacity .45s ease, transform .45s ease; }
.av-sc-swap.is-out { opacity: 0; transform: translateY(14px); }
.av-sc-dots { display: flex; justify-content: center; gap: 10px; margin-top: 34px; }
.av-sc-dots button { position: relative; width: 46px; height: 5px; padding: 0; border: 0; border-radius: 5px; background: rgba(74,52,40,.22); cursor: pointer; overflow: hidden; }
.av-sc-dots button i { position: absolute; inset: 0; background: #A71938; transform: scaleX(0); transform-origin: left; }
.av-sc-dots button.is-done i { transform: scaleX(1); }
.av-sc-dots button.is-active i { animation: avScFill var(--sc-dur, 5.5s) linear forwards; }
.av-showcase.is-paused .av-sc-dots button.is-active i { animation-play-state: paused; }
.av-sc-dots button:focus-visible { outline: 2px solid #4A3428; outline-offset: 3px; }
@keyframes avScFill { to { transform: scaleX(1); } }
@media (max-width: 800px) {
    .av-showcase { padding: 46px 6% 64px; }
    .av-sc-grid { grid-template-columns: 1fr; gap: 6px; min-height: 0; }
    .av-sc-stage { height: 330px; min-height: 0; }
    .av-sc-copy { text-align: center; }
    .av-sc-text { margin-left: auto; margin-right: auto; }
}
@media (prefers-reduced-motion: reduce) { .av-sc-swap { transition: none; } }
`;

function buildDom() {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    const sec = document.createElement("section");
    sec.className = "av-showcase";
    sec.id = "showcase";
    sec.setAttribute("aria-label", "Featured parts");
    sec.style.setProperty("--sc-dur", SLIDE_SECONDS + "s");
    sec.innerHTML =
        '<div class="av-sc-grid">' +
        '<div class="av-sc-stage"><canvas class="av-sc-canvas" aria-hidden="true"></canvas></div>' +
        '<div class="av-sc-copy" aria-live="polite">' +
        '<p class="av-sc-eyebrow">FEATURED PARTS</p>' +
        '<p class="av-sc-kicker av-sc-swap" id="avScKicker"></p>' +
        '<h2 class="av-sc-title av-sc-swap" id="avScTitle"></h2>' +
        '<p class="av-sc-text av-sc-swap" id="avScText"></p>' +
        '<a class="home-primary-btn" href="#parts">SHOP NOW <span>\u2192</span></a>' +
        '</div></div>' +
        '<div class="av-sc-dots" role="tablist" aria-label="Choose a featured part">' +
        SLIDES.map(function (s, i) {
            return '<button type="button" role="tab" data-i="' + i + '" aria-label="' + s.title + '"><i></i></button>';
        }).join("") +
        "</div>";
    const old = document.querySelector(".home-featured");
    if (old) { old.parentNode.insertBefore(sec, old); old.style.display = "none"; }
    else { const parts = document.querySelector("#parts") || document.body; parts.parentNode.insertBefore(sec, parts); }
    return sec;
}

function run(sec) {
    const canvas = sec.querySelector(".av-sc-canvas");
    const stage = sec.querySelector(".av-sc-stage");
    const kicker = sec.querySelector("#avScKicker");
    const title = sec.querySelector("#avScTitle");
    const text = sec.querySelector("#avScText");
    const dots = Array.prototype.slice.call(sec.querySelectorAll(".av-sc-dots button"));
    const swaps = [kicker, title, text];
    const N = SLIDES.length;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !lowPower, alpha: true });
    renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.environment = makeEnvironment(renderer);
    const light = new THREE.DirectionalLight(0xfff1dc, 1.4);
    light.position.set(4, 6, 6);
    scene.add(light);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.2, 11.8);
    camera.lookAt(0, 0, 0);

    const M = makeMaterials();
    const items = SLIDES.map(function (s) {
        try {
            const m = ALL_PARTS[s.part](M, { lowPower: lowPower });
            const holder = new THREE.Group();
            holder.add(m.group);
            const base = 1.1 * Math.min(m.size || 1, 1.0);
            holder.scale.setScalar(base);
            holder.visible = false;
            scene.add(holder);
            m.parts.forEach(function (p) { p.base = p.o.position.clone(); });
            const box = new THREE.Box3().setFromObject(m.group);
            let top = box.max.y * base;
            if (!isFinite(top) || top < 0.5 || top > 5) top = 2.0 * base;
            return { m: m, holder: holder, base: base, top: top, yaw: -0.6 + Math.random() * 0.6 };
        } catch (err) {
            console.error("AUTOVEX slider part failed:", s.part, err);
            return null;
        }
    });

    // ---- the pour: oil stream, pool on the part, splash drops
    const oil = new THREE.MeshPhysicalMaterial({
        color: 0xe0a13a, emissive: 0x7a4a10, emissiveIntensity: 0.5,
        roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2
    });
    const STREAM_TOP = 4.2;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 1, 16), oil);
    scene.add(stream);
    // thick glossy blobs travelling down the stream make it look like flowing liquid
    const blobGeo = new THREE.SphereGeometry(1, 16, 12);
    const blobs = [];
    for (let i = 0; i < 9; i++) {
        const b = new THREE.Mesh(blobGeo, oil);
        scene.add(b);
        blobs.push(b);
    }
    const pool = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), oil);
    scene.add(pool);
    const drops = [];
    const dropGeo = new THREE.SphereGeometry(0.06, 12, 9);
    for (let i = 0; i < (lowPower ? 10 : 22); i++) {
        const d = new THREE.Mesh(dropGeo, oil);
        scene.add(d);
        drops.push({ mesh: d, ph: Math.random(), a: Math.random() * Math.PI * 2, k: 0.5 + Math.random() * 0.5 });
    }

    function layout() {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    new ResizeObserver(layout).observe(stage);
    layout();

    // ---- slides
    let idx = 0, prev = -1, age = 10, timer = 0, hover = false, visible = false;

    function setText(i) {
        const s = SLIDES[i];
        kicker.textContent = s.kicker;
        title.textContent = s.title;
        text.textContent = s.text;
    }
    function markDots() {
        dots.forEach(function (d, i) {
            d.classList.remove("is-active", "is-done");
            d.setAttribute("aria-selected", i === idx ? "true" : "false");
        });
        dots.forEach(function (d, i) { if (i < idx) d.classList.add("is-done"); });
        void sec.offsetWidth;                         // restart the progress animation
        dots[idx].classList.add("is-active");
    }
    function goTo(i) {
        if (i === idx && prev !== -1) return;
        prev = idx;
        idx = i;
        age = 0;
        timer = 0;
        swaps.forEach(function (e) { e.classList.add("is-out"); });
        setTimeout(function () {
            setText(idx);
            swaps.forEach(function (e) { e.classList.remove("is-out"); });
        }, 380);
        markDots();
    }
    setText(0);
    markDots();
    dots.forEach(function (d) {
        d.addEventListener("click", function () { goTo(Number(d.getAttribute("data-i"))); });
    });
    sec.addEventListener("pointerenter", function () { hover = true; sec.classList.add("is-paused"); });
    sec.addEventListener("pointerleave", function () { hover = false; sec.classList.remove("is-paused"); });

    // swipe on phones
    let sx = null;
    stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx;
        sx = null;
        if (Math.abs(dx) > 40) goTo((idx + (dx < 0 ? 1 : N - 1)) % N);
    });

    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: "80px" }).observe(sec);
    canvas.addEventListener("webglcontextlost", function (e) {
        e.preventDefault();
        off();
        const old = document.querySelector(".home-featured");
        if (old) old.style.display = "";
        sec.style.display = "none";
    });

    // ---- frame
    const clock = new THREE.Clock();
    let t = 0, last = 0;
    const IMPACT_Y = function (k, inn) { return k.top - 0.9 * k.base; };

    function frame(now) {
        requestAnimationFrame(frame);
        if (!visible || document.hidden) { clock.getDelta(); return; }
        if (lowPower && now - last < 33) return;
        last = now;
        const dt = Math.min(clock.getDelta(), 0.05);
        t += dt;
        age += dt;
        if (!hover) {
            timer += dt;
            if (timer >= SLIDE_SECONDS) goTo((idx + 1) % N);
        }

        const out = smooth(0.0, 0.55, age);
        const inn = smooth(0.35, 1.25, age);

        items.forEach(function (it, k) {
            if (!it) return;
            let show = false, e = 0, sc = 1, y = -0.35;
            if (k === idx) { show = true; e = reduce ? 0 : 1 - inn; sc = 0.55 + 0.45 * inn; y = -0.35 - (1 - inn) * 0.5; }
            else if (k === prev && age < 1.35) { show = true; e = reduce ? 0 : out; sc = 1 - 0.45 * out; y = -0.35 + out * 0.45; }
            it.holder.visible = show;
            if (!show) return;
            it.holder.position.y = y;
            it.holder.scale.setScalar(it.base * sc);
            it.holder.rotation.y = it.yaw + (reduce ? 0 : t * 0.55);
            it.holder.rotation.x = 0.14;
            it.m.parts.forEach(function (p) {
                p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            it.m.tick(dt, t);
            if (it.m.spark) {
                const pulse = 0.5 + 0.5 * Math.sin(t * 22) * Math.sin(t * 7.3);
                it.m.spark.material.opacity = (1 - Math.min(1, e * 3)) * (0.35 + 0.65 * pulse);
                it.m.spark.scale.setScalar(0.35 + 0.45 * pulse);
            }
        });

        // where the oil lands: on top of the current part (slides down smoothly between parts)
        const cur = items[idx], pre = prev >= 0 ? items[prev] : null;
        const curTop = cur ? cur.top * (0.55 + 0.45 * inn) - 0.35 - (1 - inn) * 0.5 : 1.5;
        const preTop = pre ? pre.top * (1 - 0.45 * out) - 0.35 + out * 0.45 : curTop;
        const impact = pre && age < 1.35 ? preTop + (curTop - preTop) * inn : curTop;

        const wob = reduce ? 0 : 0.1 * Math.sin(t * 16);
        const len = Math.max(0.2, STREAM_TOP - impact);
        stream.scale.set(1 + wob, len, 1 - wob);
        stream.position.y = (STREAM_TOP + impact) / 2;
        pool.scale.set(0.8 + (reduce ? 0 : 0.06 * Math.sin(t * 5)), 0.11, 0.8);
        pool.position.y = impact + 0.02;
        blobs.forEach(function (b, i) {
            const u = reduce ? 0.5 : (t * 2.3 + i / blobs.length) % 1;
            b.position.set(0, STREAM_TOP - u * len, 0);
            const squash = 0.9 + 0.2 * Math.sin(u * Math.PI);
            b.scale.set(0.095 * squash, 0.3 / squash, 0.095 * squash);
        });

        drops.forEach(function (d) {
            const u = (t * 0.9 + d.ph) % 1;
            const r = 0.25 + u * 1.4 * d.k;
            d.mesh.position.set(Math.cos(d.a) * r, impact + 0.9 * d.k * Math.sin(Math.PI * u) - u * u * 0.5, Math.sin(d.a) * r);
            d.mesh.scale.setScalar(reduce ? 0.001 : (1 - u) * 0.9 + 0.1);
        });

        renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
}

function off() { document.documentElement.classList.add("av-3d-off"); }

function start() {
    if (!webglOK()) { off(); return; }
    let sec;
    try {
        sec = buildDom();
        run(sec);
    } catch (err) {
        console.error("AUTOVEX slider failed, keeping the original section:", err);
        off();
        if (sec && sec.parentNode) sec.parentNode.removeChild(sec);
        const old = document.querySelector(".home-featured");
        if (old) old.style.display = "";
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
