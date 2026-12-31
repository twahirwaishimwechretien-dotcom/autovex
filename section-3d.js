// ==========================================================
// AUTOVEX - 3D ACCENTS FOR THE REST OF THE PAGE (Stage 4)
// - loading screen: a brake disc assembles itself
// - About: a 3D part on each Mission / Vision / Values card
// - Our promise + Contact: a 3D part that breaks apart and snaps
//   together as you scroll to it
// One shared WebGL renderer, only elements on screen are drawn,
// fully optional: if 3D fails the page looks normal.
// ==========================================================

import * as THREE from "three";
import { makeEnvironment, makeMaterials, shadowTexture } from "./autovex-parts.js";
import { ALL_PARTS } from "./autovex-registry.js";

const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SW = lowPower ? 352 : 480;
const SH = lowPower ? 264 : 360;

const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let renderer = null, scene = null, camera = null, M = null, clock = null, failed = false;
const models = {};
const mounts = [];
let running = false, elapsed = 0, spin = 0, rr = 0;
const budget = lowPower ? 2 : 4;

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
        console.error("AUTOVEX section 3D unavailable:", err);
        failed = true;
        return false;
    }
}

function teardown() {
    failed = true;
    running = false;
    mounts.forEach(function (m) { if (m.cv && m.cv.parentNode) m.cv.parentNode.removeChild(m.cv); });
    mounts.length = 0;
}

function getModel(key) {
    if (models[key] !== undefined) return models[key];
    const build = ALL_PARTS[key];
    if (!build) { models[key] = null; return null; }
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
        console.error("AUTOVEX section 3D part failed:", key, err);
        models[key] = null;
    }
    return models[key];
}

const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
        const mt = mounts.find(function (x) { return x.el === en.target; });
        if (mt) mt.visible = en.isIntersecting;
    });
    wake();
}, { rootMargin: "60px" });

function mount(el) {
    if (failed || el.__av3d) return;
    const key = el.getAttribute("data-part");
    if (!key || !ALL_PARTS[key]) return;
    if (!init()) return;
    const cv = document.createElement("canvas");
    cv.width = SW;
    cv.height = SH;
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;";
    el.appendChild(cv);
    const mt = {
        el: el, cv: cv, ctx: cv.getContext("2d"), key: key,
        mode: el.getAttribute("data-explode") || "none",
        visible: el.getAttribute("data-explode") === "loader",
        yaw: -0.65 + Math.random() * 0.5, e: 0, te: 0, t0: null, last: undefined, mx: 0, hover: false
    };
    el.__av3d = mt;
    mounts.push(mt);
    el.addEventListener("pointerenter", function () { mt.hover = true; wake(); });
    el.addEventListener("pointerleave", function () { mt.hover = false; mt.mx = 0; });
    el.addEventListener("pointermove", function (e) {
        const r = el.getBoundingClientRect();
        mt.mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    });
    io.observe(el);
    wake();
}

function wake() {
    if (running || failed) return;
    running = true;
    requestAnimationFrame(frame);
}

function frame(now) {
    if (failed) { running = false; return; }
    const vis = mounts.filter(function (m) { return m.visible; });
    if (!vis.length || document.hidden) { running = false; return; }

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    if (!reduce) spin += dt * 0.7;

    let active = vis;
    if (vis.length > budget) {
        active = [];
        for (let i = 0; i < budget; i++) active.push(vis[(rr + i) % vis.length]);
        rr = (rr + budget) % vis.length;
    }

    active.forEach(function (mt) {
        const entry = getModel(mt.key);
        if (!entry) return;
        const m = entry.m, holder = entry.holder;

        // how far "opened up" the part should be
        if (mt.mode === "scroll") {
            const r = mt.el.getBoundingClientRect();
            const c = (r.top + r.height / 2) / window.innerHeight;       // 0.5 = centred on screen
            mt.te = reduce ? 0 : smooth(0.3, 0.95, Math.abs(c - 0.5) * 2) * 0.95;
        } else if (mt.mode === "loader") {
            if (mt.t0 === null) mt.t0 = elapsed;
            mt.te = reduce ? 0 : clamp(1 - (elapsed - mt.t0) / 1.4, 0, 1);
        }
        if (mt.hover && mt.mode !== "loader") mt.te = Math.max(mt.te, 0.4);

        const cdt = Math.min(0.12, elapsed - (mt.last === undefined ? elapsed : mt.last));
        mt.last = elapsed;
        mt.e += (mt.te - mt.e) * Math.min(1, cdt * 6);

        holder.visible = true;
        holder.rotation.y = mt.yaw + (reduce ? 0 : elapsed * (mt.mode === "loader" ? 0.9 : 0.45)) + mt.mx * 0.6;
        holder.rotation.x = 0.16;
        m.parts.forEach(function (p) {
            p.o.position.set(p.base.x + p.v[0] * mt.e, p.base.y + p.v[1] * mt.e, p.base.z + p.v[2] * mt.e);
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
    });

    requestAnimationFrame(frame);
}

// ---- put the 3D parts into the About / Promise / Contact sections
function inject() {
    function add(parent, part, mode, atStart) {
        if (!parent || parent.querySelector(".av-mini3d")) return;
        const d = document.createElement("div");
        d.className = "av-mini3d";
        d.setAttribute("data-part", part);
        d.setAttribute("data-explode", mode);
        if (atStart) parent.insertBefore(d, parent.firstChild); else parent.appendChild(d);
    }
    const pillarParts = ["plug", "headlight", "gears"];
    document.querySelectorAll(".av-pillar").forEach(function (el, i) { add(el, pillarParts[i % 3], "scroll", true); });
    add(document.querySelector(".av-promise"), "brake", "scroll", true);
    add(document.querySelector(".av-contact-copy"), "alternator", "scroll", false);
}

function start() {
    inject();
    document.querySelectorAll(".av-mini3d[data-part], #av-loader [data-part]").forEach(mount);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
document.addEventListener("visibilitychange", wake);
