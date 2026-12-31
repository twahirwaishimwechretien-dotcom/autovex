// ==========================================================
// AUTOVEX - LIVE 3D ON THE PRODUCT CARDS
// Product cards that have a matching 3D model show the part
// itself, turning slowly. Hover: the part follows the mouse and
// opens up. No button to press.
//
// - ONE shared WebGL renderer for all cards (light on weak laptops)
// - only cards on screen are drawn (max 6, max 3 on weak devices)
// - the photo stays until the 3D is ready, and if WebGL fails
// - other cards (no 3D model) get a gentle 3D tilt on hover
// ==========================================================

import * as THREE from "three";
import { makeEnvironment, makeMaterials, shadowTexture } from "./autovex-parts.js";
import { ALL_PARTS } from "./autovex-registry.js";

const BUILDERS = ALL_PARTS;
const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SW = lowPower ? 352 : 512;
const SH = lowPower ? 264 : 384;

function off() { document.documentElement.classList.add("av-3d-off"); }

let renderer = null, scene = null, camera = null, M = null, failed = false;
const models = {};
const mounts = [];
let running = false, lastTime = 0, clock = null, spin = 0, elapsed = 0;

function init() {
    if (renderer || failed) return !failed;
    try {
        const c = document.createElement("canvas");
        renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !lowPower, alpha: true });
        renderer.setPixelRatio(1);
        renderer.setSize(SW, SH, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.setClearColor(0x000000, 0);

        scene = new THREE.Scene();
        scene.environment = makeEnvironment(renderer);
        const light = new THREE.DirectionalLight(0xfff1dc, 1.4);
        light.position.set(4, 6, 6);
        scene.add(light);

        camera = new THREE.PerspectiveCamera(30, SW / SH, 0.1, 100);
        camera.position.set(0, 0.4, 11.6);
        camera.lookAt(0, 0, 0);

        M = makeMaterials();
        clock = new THREE.Clock();
        c.addEventListener("webglcontextlost", function (e) { e.preventDefault(); teardown(); });
        return true;
    } catch (err) {
        console.error("AUTOVEX card 3D unavailable, keeping photos:", err);
        failed = true;
        off();
        return false;
    }
}

function teardown() {
    failed = true;
    off();
    running = false;
    mounts.forEach(function (m) {
        if (m.cv && m.cv.parentNode) m.cv.parentNode.removeChild(m.cv);
        if (m.wrapper) m.wrapper.classList.remove("av-has3d");
    });
    mounts.length = 0;
}

function getModel(key) {
    if (models[key]) return models[key];
    const build = BUILDERS[key];
    if (!build) return null;
    try {
        const m = build(M, { lowPower: lowPower });
        const holder = new THREE.Group();
        holder.add(m.group);
        holder.scale.setScalar(0.95 * (m.size || 1));
        holder.visible = false;
        scene.add(holder);
        m.parts.forEach(function (p) { p.base = p.o.position.clone(); });
        const sh = new THREE.Mesh(
            new THREE.PlaneGeometry(6.5, 6.5),
            new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
        );
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = (m.floor !== undefined ? m.floor : -2.9);
        holder.add(sh);
        models[key] = { m: m, holder: holder };
    } catch (err) {
        console.error("AUTOVEX card 3D part failed:", key, err);
        models[key] = null;
    }
    return models[key];
}

const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
        const mt = mounts.find(function (x) { return x.card === en.target; });
        if (mt) mt.visible = en.isIntersecting;
    });
    wake();
}, { rootMargin: "80px" });

function mount(card) {
    if (failed || card.__av3d) return;
    const key = card.getAttribute("data-av-part");
    const wrapper = card.querySelector(".product-image-wrapper");
    if (!key || !wrapper || !BUILDERS[key]) return;
    if (!init()) return;

    const cv = document.createElement("canvas");
    cv.className = "av-card3d";
    cv.width = SW;
    cv.height = SH;
    cv.setAttribute("aria-hidden", "true");
    wrapper.appendChild(cv);

    const mt = {
        card: card, wrapper: wrapper, cv: cv, ctx: cv.getContext("2d"), key: key,
        visible: false, drawn: false,
        yaw: -0.65 + Math.random() * 0.6, mx: 0, e: 0, te: 0
    };
    card.__av3d = mt;
    mounts.push(mt);

    card.addEventListener("pointerenter", function () { mt.te = 0.4; wake(); });
    card.addEventListener("pointerleave", function () { mt.te = 0; mt.mx = 0; wake(); });
    card.addEventListener("pointermove", function (e) {
        const r = card.getBoundingClientRect();
        mt.mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    });
    io.observe(card);
}

function wake() {
    if (running || failed) return;
    running = true;
    lastTime = 0;
    requestAnimationFrame(frame);
}

let rrCursor = 0;
let budget = lowPower ? 3 : 6;
const BUDGET_MAX = lowPower ? 5 : 9;
let avgMs = 8, frameCount = 0;

function frame(now) {
    if (failed) { running = false; return; }
    const vis = mounts.filter(function (m) { return m.visible; });
    const settled = vis.every(function (m) { return Math.abs(m.e - m.te) < 0.002 && m.drawn; });
    if (!vis.length || document.hidden || (reduce && settled)) {
        running = false;
        return;
    }
    if (now - lastTime < (lowPower ? 22 : 0)) { requestAnimationFrame(frame); return; }
    lastTime = now;

    const t0 = performance.now();
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    if (!reduce) spin += dt * 0.7;

    // every visible card gets its turn: a few per frame, taking turns
    let active;
    if (vis.length <= budget) {
        active = vis;
    } else {
        active = [];
        for (let i = 0; i < budget; i++) active.push(vis[(rrCursor + i) % vis.length]);
        rrCursor = (rrCursor + budget) % vis.length;
    }

    active.forEach(function (mt) {
        const entry = getModel(mt.key);
        if (!entry) return;
        const m = entry.m, holder = entry.holder;

        const cdt = Math.min(0.12, elapsed - (mt.last === undefined ? elapsed : mt.last));
        mt.last = elapsed;
        mt.e += (mt.te - mt.e) * Math.min(1, cdt * 7);

        holder.visible = true;
        holder.rotation.y = mt.yaw + (reduce ? 0 : elapsed * 0.45) + mt.mx * 0.7;
        holder.rotation.x = 0.16;
        m.parts.forEach(function (p) {
            p.o.position.set(
                p.base.x + p.v[0] * mt.e,
                p.base.y + p.v[1] * mt.e,
                p.base.z + p.v[2] * mt.e
            );
        });
        m.tick(dt, spin);
        if (m.spark) {
            const pulse = 0.5 + 0.5 * Math.sin(elapsed * 22) * Math.sin(elapsed * 7.3);
            m.spark.material.opacity = (1 - Math.min(1, mt.e * 3)) * (0.35 + 0.65 * pulse);
            m.spark.scale.setScalar(0.35 + 0.45 * pulse);
        }

        renderer.render(scene, camera);
        mt.ctx.clearRect(0, 0, SW, SH);
        mt.ctx.drawImage(renderer.domElement, 0, 0);
        holder.visible = false;

        if (!mt.drawn) {
            mt.drawn = true;
            mt.wrapper.classList.add("av-has3d");     // photo is replaced only once 3D is on screen
        }
    });

    // adapt to this computer: heavy frames -> fewer cards per frame, light frames -> more
    avgMs = avgMs * 0.9 + (performance.now() - t0) * 0.1;
    frameCount++;
    if (frameCount % 20 === 0) {
        if (avgMs > (lowPower ? 16 : 11) && budget > 2) budget--;
        else if (avgMs < (lowPower ? 7 : 5) && budget < BUDGET_MAX) budget++;
    }

    requestAnimationFrame(frame);
}

// ---- find the cards (they arrive from Supabase after the page loads)
function scan() {
    document.querySelectorAll(".product-card[data-av-part]").forEach(mount);
}

function watchProducts() {
    document.querySelectorAll(".products").forEach(function (box) {
        new MutationObserver(scan).observe(box, { childList: true });
    });
    scan();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watchProducts);
} else {
    watchProducts();
}
document.addEventListener("visibilitychange", wake);

// ---- gentle 3D tilt on cards that have no 3D model (mouse only)
(function () {
    if (reduce) return;
    const SEL = ".product-card:not([data-av-part]), .av-vcard, .home-category-card";
    let current = null;

    function reset(el) {
        el.style.transform = "";
        el.style.transition = "";
    }

    document.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        const el = e.target && e.target.closest ? e.target.closest(SEL) : null;
        if (current && current !== el) reset(current);
        current = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .12s ease-out";
        el.style.transform = "perspective(900px) rotateX(" + (-py * 7).toFixed(2) + "deg) rotateY(" +
            (px * 9).toFixed(2) + "deg) translateY(-6px)";
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
        if (current) { reset(current); current = null; }
    });
})();
