// ==========================================================
// AUTOVEX - FOUR MORE SCROLL STORIES (same style as "Serpentine")
//   WHEEL   a rim that spins faster as you scroll, finish swatches
//   LUMEN   a headlight that lights up in the dark, light-colour swatches
//   TURBO   a turbocharger, the camera dives into the spinning blades
//   PISTON  four pistons pumping, the engine opens up into its parts
// Each story: 1) giant title behind the part  2) dive + text
//             3) cream product page with panel and WhatsApp enquiry
// ONE shared WebGL renderer draws whichever story is on screen
// (light on weak laptops). If 3D is unavailable nothing is added.
// ==========================================================

import * as THREE from "three";
import { makeEnvironment } from "./autovex-parts.js";

const lowPower = (navigator.hardwareConcurrency || 4) <= 2;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = function (a, b, t) { return a + (b - a) * t; };

function webglOK() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
}

// ---------------------------------------------------------- small 3D helpers
function cyl(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 32), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
}
function cylZ(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = cyl(parent, rt, rb, h, mat, x, y, z, seg);
    m.rotation.x = Math.PI / 2;
    return m;
}
function cylX(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = cyl(parent, rt, rb, h, mat, x, y, z, seg);
    m.rotation.z = Math.PI / 2;
    return m;
}
function twoSided(mat) { const m = mat.clone(); m.side = THREE.DoubleSide; return m; }
function ringMesh(rOut, rIn, depth, mat, seg, holes) {
    const s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    if (rIn > 0) { const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h); }
    (holes || []).forEach(function (hd) {
        for (let i = 0; i < hd.n; i++) {
            const a = (i / hd.n) * Math.PI * 2;
            const p = new THREE.Path();
            p.absarc(Math.cos(a) * hd.ringR, Math.sin(a) * hd.ringR, hd.r, 0, Math.PI * 2, true);
            s.holes.push(p);
        }
    });
    const geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: Math.min(0.03, depth * 0.25), bevelSize: 0.03, bevelSegments: 2, curveSegments: seg || 40 });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, mat);
}
function roundedRectGeo(w, h, r, depth) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -depth / 2);
    return g;
}
function glowTex() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 62);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}
function metal(color, rough) {
    return new THREE.MeshPhysicalMaterial({ color: color, metalness: 1, roughness: rough === undefined ? 0.28 : rough, envMapIntensity: 1.4 });
}

const FIN = [
    { name: "Silver", css: "#dfe3e8", col: 0xcfd3d8, metal: 1.0, rough: 0.22 },
    { name: "Gold", css: "#d9a441", col: 0xd9a441, metal: 1.0, rough: 0.2 },
    { name: "Wine", css: "#a71938", col: 0xa71938, metal: 0.55, rough: 0.25 }
];
function setFin(mat, i) {
    const f = FIN[i];
    mat.color.setHex(f.col);
    mat.metalness = f.metal;
    mat.roughness = f.rough;
}

// ---------------------------------------------------------- 1. WHEEL
function buildWheel(scene) {
    const seg = lowPower ? 36 : 64;
    const root = new THREE.Group();
    scene.add(root);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.22, envMapIntensity: 1.5 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide });
    const steel = metal(0xb9bdc3, 0.3), dark = metal(0x5c6066, 0.4);
    const red = new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.25, roughness: 0.3, clearcoat: 1 });

    const tireGeo = new THREE.LatheGeometry([[1.92, -0.5], [2.2, -0.56], [2.5, -0.44], [2.64, -0.16], [2.66, 0], [2.64, 0.16], [2.5, 0.44], [2.2, 0.56], [1.92, 0.5]]
        .map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg);
    tireGeo.rotateX(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubber);
    [-0.3, 0, 0.3].forEach(function (z) {
        const g = new THREE.Mesh(new THREE.TorusGeometry(2.655, 0.03, 6, seg), new THREE.MeshStandardMaterial({ color: 0x0a0706, roughness: 0.9 }));
        g.position.z = z;
        tire.add(g);
    });
    root.add(tire);

    const rim = new THREE.Group();
    const barrelGeo = new THREE.LatheGeometry([[1.5, -0.48], [1.92, -0.46], [2.0, -0.38], [2.0, 0.38], [1.92, 0.46], [1.5, 0.48]]
        .map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg);
    barrelGeo.rotateX(Math.PI / 2);
    rim.add(new THREE.Mesh(barrelGeo, twoSided(rimMat)));
    const sp = new THREE.Shape();
    sp.moveTo(0.4, -0.16); sp.lineTo(1.95, -0.1); sp.lineTo(1.95, 0.1); sp.lineTo(0.4, 0.16); sp.closePath();
    const spokeGeo = new THREE.ExtrudeGeometry(sp, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    spokeGeo.translate(0, 0, 0.1);
    for (let i = 0; i < 10; i++) {
        const s = new THREE.Mesh(spokeGeo, rimMat);
        s.rotation.z = (i / 10) * Math.PI * 2;
        rim.add(s);
    }
    cylZ(rim, 0.55, 0.55, 0.3, rimMat, 0, 0, 0.2, seg);
    const ringT = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 32), steel);
    ringT.position.z = 0.36;
    rim.add(ringT);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        cylZ(rim, 0.065, 0.065, 0.14, steel, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.36, 10);
    }
    root.add(rim);

    const disc = ringMesh(1.55, 0.55, 0.12, steel, seg, [{ n: 16, ringR: 1.08, r: 0.07 }]);
    disc.position.z = -0.4;
    root.add(disc);

    const cs = new THREE.Shape();
    cs.absarc(0, 0, 1.7, -0.4, 0.4, false);
    cs.lineTo(Math.cos(0.4) * 1.0, Math.sin(0.4) * 1.0);
    cs.absarc(0, 0, 1.0, 0.4, -0.4, true);
    cs.closePath();
    const calGeo = new THREE.ExtrudeGeometry(cs, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 24 });
    calGeo.translate(0, 0, -0.275);
    const caliper = new THREE.Mesh(calGeo, red);
    caliper.rotation.z = 0.55;
    caliper.position.z = -0.4;
    root.add(caliper);

    let spin = 0;
    return {
        root: root,
        finishes: FIN,
        setFinish: function (i) { setFin(rimMat, i); },
        update: function (c) {
            spin += c.dt * (0.6 + 7 * smooth(0.12, 0.42, c.p) - 6.2 * c.b);
            tire.rotation.z = rim.rotation.z = disc.rotation.z = spin;
            const e = c.b;
            tire.position.z = -1.7 * e;
            rim.position.z = 0.9 * e;
            disc.position.z = -0.4 - 0.5 * e;
            caliper.position.set(0, 0.7 * e, -0.4 - 1.2 * e);
            root.position.set(lerp(0, c.narrow ? 0 : -2.6, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.78, c.b));
            root.rotation.y = lerp(-0.18 + Math.sin(c.t * 0.4) * 0.06, -1.0, c.b);
            root.rotation.x = lerp(0.06, 0.18, c.b);
            const dist = c.narrow ? 16 : 12.5;
            c.camera.position.set(0, 0, dist - (dist - 5.8) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 2. LUMEN (headlight)
function buildLumen(scene) {
    const seg = lowPower ? 24 : 40;
    const root = new THREE.Group();
    scene.add(root);
    const plastic = new THREE.MeshStandardMaterial({ color: 0x241b17, roughness: 0.5, metalness: 0.15 });
    const chrome = metal(0xe4e6e8, 0.12);
    const bezel = metal(0x8c9096, 0.3);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1, envMapIntensity: 1.2, depthWrite: false });
    const glow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 0.2, roughness: 0.4 });
    const amberStrip = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffa63a, emissiveIntensity: 0.2, roughness: 0.4 });

    const housing = new THREE.Mesh(roundedRectGeo(4.4, 2.0, 0.5, 0.7), plastic);
    housing.position.z = -0.2;
    root.add(housing);
    const reflector = new THREE.Mesh(roundedRectGeo(4.1, 1.75, 0.42, 0.08), chrome);
    reflector.position.z = 0.2;
    root.add(reflector);

    const projs = [];
    [-1.05, 1.05].forEach(function (x) {
        const p = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0.12, 0], [0.34, 0.14], [0.56, 0.4], [0.64, 0.58]].map(function (a) { return new THREE.Vector2(a[0], a[1]); }), seg), twoSided(chrome));
        bowl.rotation.x = Math.PI / 2;
        p.add(bowl);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 10, seg), bezel);
        ring.position.z = 0.58;
        p.add(ring);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.6, seg, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass);
        lens.rotation.x = Math.PI / 2;
        lens.scale.z = 0.7;
        lens.position.z = 0.58;
        p.add(lens);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.1), glow);
        led.position.z = 0.1;
        p.add(led);
        p.position.set(x, 0.02, 0.35);
        root.add(p);
        projs.push(p);
    });
    const drl = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.11, 0.1), glow);
    drl.position.set(0, 0.78, 0.55);
    root.add(drl);
    const turn = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.08), amberStrip);
    turn.position.set(0, -0.78, 0.55);
    root.add(turn);
    const cover = new THREE.Mesh(roundedRectGeo(4.4, 2.0, 0.5, 0.06), glass);
    cover.position.z = 1.1;
    root.add(cover);

    const gt = glowTex();
    function sprite(sx, sy) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: 0xfff4e0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
        s.scale.set(sx, sy, 1);
        root.add(s);
        return s;
    }
    const glowL = sprite(6, 6), glowR = sprite(6, 6), streak = sprite(15, 1.6);
    glowL.position.set(-1.05, 0.02, 1.3);
    glowR.position.set(1.05, 0.02, 1.3);
    streak.position.set(0, 0.02, 1.3);

    const LIGHT = [
        { name: "White", css: "#fff4e0", hex: 0xfff4e0 },
        { name: "Amber", css: "#ffa63a", hex: 0xffa63a },
        { name: "Blue", css: "#6fa8ff", hex: 0x6fa8ff }
    ];
    let tint = LIGHT[0].hex;
    return {
        root: root,
        finishes: LIGHT,
        setFinish: function (i) {
            tint = LIGHT[i].hex;
            glow.emissive.setHex(tint);
            [glowL, glowR, streak].forEach(function (s) { s.material.color.setHex(tint); });
        },
        update: function (c) {
            const on = smooth(0.03, 0.2, c.p) * (1 - c.b);
            const pulse = 0.92 + 0.08 * Math.sin(c.t * 3);
            glow.emissiveIntensity = 0.15 + 4.5 * on;
            amberStrip.emissiveIntensity = 0.15 + 2.5 * on;
            glowL.material.opacity = glowR.material.opacity = 0.9 * on * pulse;
            streak.material.opacity = 0.55 * on * pulse;
            const e = c.b;
            cover.position.z = 1.1 + 1.8 * e;
            drl.position.set(0, 0.78 + 1.0 * e, 0.55 + 1.0 * e);
            turn.position.set(0, -0.78 - 1.0 * e, 0.55 + 1.0 * e);
            projs[0].position.set(-1.05 - 1.5 * e, 0.02, 0.35 + 1.2 * e);
            projs[1].position.set(1.05 + 1.5 * e, 0.02, 0.35 + 1.2 * e);
            housing.position.z = -0.2 - 1.4 * e;
            reflector.position.z = 0.2 - 0.4 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.5, c.b), lerp(0, c.narrow ? 1.6 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.78, c.b));
            root.rotation.y = lerp(0.22 * Math.sin(c.t * 0.35), -0.9, c.b);
            root.rotation.x = lerp(0.04, 0.12, c.b);
            const dist = c.narrow ? 16 : 12;
            const tx = lerp(0, -1.05, c.zoom), ty = lerp(0, 0.0, c.zoom);
            c.camera.position.set(tx * 0.4, ty, dist - (dist - 4.6) * c.zoom);
            c.camera.lookAt(tx, ty, 0.5 * c.zoom);
        }
    };
}

// ---------------------------------------------------------- 3. TURBO
function buildTurbo(scene) {
    const seg = lowPower ? 32 : 56;
    const root = new THREE.Group();
    scene.add(root);
    const housing = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.24, envMapIntensity: 1.5 });
    const steel = metal(0xb9bdc3, 0.3), dark = metal(0x5c6066, 0.4);

    const inlet = new THREE.Group();
    const inletGeo = new THREE.LatheGeometry([[1.02, 0.95], [1.08, 0.5], [1.3, 0.05], [1.7, -0.3], [1.95, -0.6]]
        .map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg);
    inletGeo.rotateX(Math.PI / 2);
    inlet.add(new THREE.Mesh(inletGeo, twoSided(housing)));
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.07, 10, seg), steel);
    lip.position.z = 0.95;
    inlet.add(lip);
    root.add(inlet);

    const volute = new THREE.Group();
    volute.add(new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.66, 24, seg), housing));
    cyl(volute, 0.58, 0.58, 1.7, housing, 1.6, 1.3, 0, seg);
    cyl(volute, 0.7, 0.7, 0.14, steel, 1.6, 2.2, 0, seg);
    volute.position.z = -0.9;
    root.add(volute);

    const cartridge = new THREE.Group();
    cylZ(cartridge, 0.78, 0.78, 1.1, dark, 0, 0, 0, seg);
    for (let i = 0; i < 4; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.03, 6, seg), steel);
        r.position.z = -0.4 + i * 0.27;
        cartridge.add(r);
    }
    cyl(cartridge, 0.14, 0.14, 0.5, steel, 0, 0.95, 0, 16);
    cartridge.position.z = -1.9;
    root.add(cartridge);

    const turbine = new THREE.Group();
    turbine.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.58, 20, seg), housing));
    cylZ(turbine, 0.82, 0.82, 1.0, housing, 0, 0, -1.0, seg);
    ringMesh(1.05, 0.7, 0.14, steel, 30).position.z = -1.55;
    turbine.add(ringMesh(1.05, 0.7, 0.14, steel, 30));
    turbine.children[turbine.children.length - 1].position.z = -1.55;
    turbine.position.z = -2.9;
    root.add(turbine);

    const wheel = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 28), steel);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = 0.3;
    wheel.add(hub);
    const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.06, seg), dark);
    backDisc.rotation.x = Math.PI / 2;
    backDisc.position.z = -0.1;
    wheel.add(backDisc);
    const bladeMat = twoSided(metal(0xe4e6e8, 0.18));
    const bladeGeo = new THREE.BoxGeometry(0.62, 0.035, 0.6);
    for (let i = 0; i < 12; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i / 12) * Math.PI * 2;
        const b = new THREE.Mesh(bladeGeo, bladeMat);
        b.position.set(0.58, 0, 0.12);
        b.rotation.x = 0.7;
        arm.add(b);
        wheel.add(arm);
    }
    wheel.position.z = 0.1;
    root.add(wheel);

    let spin = 0;
    return {
        root: root,
        finishes: FIN,
        setFinish: function (i) { setFin(housing, i); },
        update: function (c) {
            spin += c.dt * (0.8 + 16 * smooth(0.1, 0.5, c.p) - 14 * c.b);
            wheel.rotation.z = -spin;
            const e = c.b;
            inlet.position.z = 2.6 * e;
            wheel.position.z = 0.1 + 1.5 * e;
            volute.position.z = -0.9 + 0.3 * e;
            cartridge.position.z = -1.9 - 1.0 * e;
            turbine.position.z = -2.9 - 2.4 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.3, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.72, c.b));
            root.rotation.y = lerp(-0.2 + Math.sin(c.t * 0.4) * 0.07, -1.0, c.b);
            root.rotation.x = lerp(0.1, 0.18, c.b);
            const dist = c.narrow ? 16 : 12.5;
            c.camera.position.set(0, 0, dist - (dist - 3.4) * c.zoom);
            c.camera.lookAt(0, 0, 0.5 * c.zoom);
        }
    };
}

// ---------------------------------------------------------- 4. PISTON (inline four)
function buildPiston(scene) {
    const seg = lowPower ? 20 : 36;
    const root = new THREE.Group();
    scene.add(root);
    const pistonMat = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.22, envMapIntensity: 1.5 });
    const steel = metal(0xb9bdc3, 0.3), dark = metal(0x5c6066, 0.4), bright = metal(0xe4e6e8, 0.15);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.14, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

    const Y0 = -2.0, R = 0.55, L = 2.0;
    const XS = [-2.0, -0.67, 0.67, 2.0];
    const PH = [0, Math.PI, Math.PI, 0];

    const crank = new THREE.Group();
    cylX(crank, 0.22, 0.22, 5.8, dark, 0, 0, 0, 20);
    XS.forEach(function (x, i) {
        [-0.34, 0.34].forEach(function (dx) { cylX(crank, 0.5, 0.5, 0.1, steel, x + dx, 0, 0, 24); });
        const py = Math.cos(PH[i]) * R, pz = Math.sin(PH[i]) * R;
        cylX(crank, 0.17, 0.17, 0.7, bright, x, py, pz, 16);
        cylX(crank, 0.2, 0.2, 0.1, steel, x - 0.34, py * 0.5, pz * 0.5, 16);
    });
    crank.position.y = Y0;
    root.add(crank);

    const pistons = new THREE.Group(), rods = [], ends = [], pgroups = [];
    XS.forEach(function (x) {
        const p = new THREE.Group();
        cyl(p, 0.5, 0.5, 0.9, pistonMat, 0, 0, 0, seg);
        for (let k = 0; k < 3; k++) {
            const r = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.03, 6, seg), dark);
            r.rotation.x = Math.PI / 2;
            r.position.y = 0.25 - k * 0.14;
            p.add(r);
        }
        cylZ(p, 0.1, 0.1, 0.98, bright, 0, -0.3, 0, 12);
        pistons.add(p);
        pgroups.push(p);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 12), bright);
        pistons.add(rod);
        rods.push(rod);
        const end = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), steel);
        pistons.add(end);
        ends.push(end);
    });
    root.add(pistons);

    const sleeves = new THREE.Group();
    XS.forEach(function (x) {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 3.2, seg, 1, true), glass);
        s.position.set(x, Y0 + 2.35, 0);
        sleeves.add(s);
    });
    root.add(sleeves);

    const head = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 1.7), steel);
    plate.position.y = Y0 + 4.0;
    head.add(plate);
    XS.forEach(function (x) { cyl(head, 0.13, 0.13, 0.55, bright, x, Y0 + 4.38, 0, 12); });
    root.add(head);

    const block = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.3, 1.7), dark);
    block.position.y = Y0 - 0.85;
    root.add(block);

    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let theta = 0;
    return {
        root: root,
        finishes: FIN,
        setFinish: function (i) { setFin(pistonMat, i); },
        update: function (c) {
            theta += c.dt * (1.3 + 9 * smooth(0.1, 0.45, c.p) - 8.3 * c.b);
            crank.rotation.x = theta;
            const e = c.b;
            for (let i = 0; i < 4; i++) {
                const ang = theta + PH[i];
                const sn = Math.sin(ang) * R;
                const yPin = Y0 + R * Math.cos(ang) + Math.sqrt(L * L - sn * sn) + 0.8 * e;
                const x = XS[i] * (1 + 0.28 * e);
                pgroups[i].position.set(x, yPin + 0.3, 0);
                const bx = x, by = Y0 + R * Math.cos(ang) - 0.9 * e, bz = R * Math.sin(ang);
                tmpA.set(x, yPin - 0.3, 0);
                tmpB.set(bx, by, bz);
                const dir = tmpB.clone().sub(tmpA);
                const len = dir.length();
                rods[i].position.set((tmpA.x + tmpB.x) / 2, (tmpA.y + tmpB.y) / 2, (tmpA.z + tmpB.z) / 2);
                rods[i].scale.set(1, len, 1);
                rods[i].quaternion.setFromUnitVectors(up, dir.normalize());
                ends[i].position.set(bx, by, bz);
            }
            crank.position.y = Y0 - 0.9 * e;
            crank.position.x = 0;
            sleeves.position.y = 1.8 * e;
            head.position.y = 3.2 * e;
            block.position.y = Y0 - 0.85 - 1.2 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -1.8, c.b), lerp(-0.2, c.narrow ? 1.0 : -0.4, c.b), 0);
            root.scale.setScalar(lerp(1, 0.72, c.b));
            root.rotation.y = lerp(-0.32 + Math.sin(c.t * 0.35) * 0.06, -0.85, c.b);
            root.rotation.x = lerp(0.08, 0.16, c.b);
            const dist = c.narrow ? 17 : 13;
            const tx = lerp(0, -0.67, c.zoom), ty = lerp(0, -0.2, c.zoom);
            c.camera.position.set(tx * 0.3, ty, dist - (dist - 5.4) * c.zoom);
            c.camera.lookAt(tx, ty, 0);
        }
    };
}

// ---------------------------------------------------------- story list
const STORIES = [
    { id: "wheel", title: "WHEEL", cap: "THE WHEEL COLLECTION", kicker: "THE SIGNATURE RIM", name: "Forged",
      desc: "A rim that never stops turning. Preview it in silver, gold or wine, then ask us for the real wheels.",
      product: "Forged Wheel Set", noun: "Wheel", build: buildWheel,
      bg: "radial-gradient(70% 80% at 50% 45%, #5a3a2e 0%, #2f1d19 50%, #170e0c 100%)" },
    { id: "lumen", title: "LUMEN", cap: "THE LIGHT COLLECTION", kicker: "THE SIGNATURE BEAM", name: "Lumen",
      desc: "Lights that own the night. Choose white, amber or blue, then ask us for the real headlights.",
      product: "Lumen LED Headlight", noun: "Headlight", build: buildLumen,
      bg: "radial-gradient(70% 80% at 50% 50%, #26141a 0%, #120a0d 55%, #07040a 100%)" },
    { id: "turbo", title: "TURBO", cap: "THE BOOST COLLECTION", kicker: "THE SIGNATURE BOOST", name: "Boost",
      desc: "Dive into the blades. A turbine that spins faster the further you go. Choose a finish and ask for the real part.",
      product: "Turbocharger", noun: "Turbo", build: buildTurbo,
      bg: "radial-gradient(70% 80% at 50% 45%, #6a3a1a 0%, #32190d 50%, #170d09 100%)" },
    { id: "piston", title: "PISTON", cap: "THE POWER COLLECTION", kicker: "THE SIGNATURE ENGINE", name: "Power",
      desc: "Four pistons in perfect rhythm. Watch the engine open up, then ask us for the parts you need.",
      product: "Piston Set", noun: "Piston", build: buildPiston,
      bg: "radial-gradient(70% 80% at 50% 45%, #6a1a2c 0%, #34101a 50%, #170b0f 100%)" }
];

// ---------------------------------------------------------- page layout
const CSS = `
.av-st { position: relative; height: 400vh; background: #170e0c; color: #F1E3CB; }
.av-st-stage { position: sticky; top: var(--av-header, 0px); height: calc(100vh - var(--av-header, 0px)); min-height: 560px; overflow: hidden; }
.av-st-bg, .av-st-bg2 { position: absolute; inset: 0; }
.av-st-bg2 { background: #E8D5B3; opacity: 0; }
.av-st-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 3; }
.av-st-title { position: absolute; left: 0; right: 0; top: 17%; z-index: 2; text-align: center; pointer-events: none;
    font-family: "Playfair Display", Georgia, "Times New Roman", serif; font-weight: 500;
    font-size: clamp(64px, 17vw, 270px); line-height: 1; letter-spacing: -0.02em; color: #F1E3CB; white-space: nowrap; }
.av-st-cap { position: absolute; left: 6%; top: 28px; z-index: 4; margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 3px; color: #F1E3CB; opacity: .85; }
.av-st-hint { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 4; font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: 16px; color: #F1E3CB; opacity: .8; }
.av-st-gems { position: absolute; left: 6%; bottom: 26px; z-index: 5; display: flex; align-items: center; gap: 10px; }
.av-st-gems button, .av-st-sw button { width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 2px solid rgba(241,227,203,.55); cursor: pointer; transition: transform .2s; }
.av-st-gems button:hover, .av-st-sw button:hover { transform: scale(1.12); }
.av-st-gems button.is-on, .av-st-sw button.is-on { border-color: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.25); }
.av-st-gemname { font-family: "Playfair Display", Georgia, serif; font-style: italic; font-size: 14px; margin-left: 4px; }
.av-st-act2 { position: absolute; left: 6%; bottom: 14%; z-index: 5; max-width: 380px; opacity: 0; transform: translateY(20px); transition: opacity .5s, transform .5s; pointer-events: none; }
.av-st-act2.is-on { opacity: 1; transform: none; pointer-events: auto; }
.av-st-act2 small { display: block; font-size: 11px; font-weight: 800; letter-spacing: 3px; margin-bottom: 8px; }
.av-st-act2 h3 { margin: 0 0 8px; font-family: "Playfair Display", Georgia, serif; font-style: italic; font-weight: 500; font-size: clamp(44px, 6vw, 78px); line-height: 1; }
.av-st-act2 p { margin: 0 0 18px; font-size: 14px; line-height: 1.7; opacity: .9; }
.av-st-btn { display: inline-block; background: #F1E3CB; color: #4A3428; border: 0; border-radius: 999px; padding: 13px 26px; font-size: 12px; font-weight: 900; letter-spacing: 1.5px; cursor: pointer; }
.av-st-btn:hover { background: #fff; }
.av-st-panel { position: absolute; right: 5%; top: 50%; z-index: 5; width: min(380px, 40%); transform: translateY(-46%); opacity: 0; pointer-events: none;
    background: #F1E3CB; color: #4A3428; border: 1px solid rgba(74,52,40,.16); border-radius: 16px; padding: 28px; box-shadow: 0 24px 60px rgba(74,52,40,.2); transition: opacity .5s, transform .5s; }
.av-st-panel.is-on { opacity: 1; transform: translateY(-50%); pointer-events: auto; }
.av-st-panel small { display: block; color: #A71938; font-size: 11px; font-weight: 900; letter-spacing: 2.4px; margin-bottom: 8px; }
.av-st-panel h3 { margin: 0 0 4px; font-family: "Playfair Display", Georgia, serif; font-weight: 500; font-size: 34px; line-height: 1.05; }
.av-st-panel .av-st-price { margin: 0 0 16px; font-size: 13px; font-weight: 900; letter-spacing: 1.6px; color: #A71938; }
.av-st-panel label { display: block; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; margin: 14px 0 8px; }
.av-st-panel .av-st-sw { display: flex; align-items: center; gap: 10px; }
.av-st-panel .av-st-sw button { border-color: rgba(74,52,40,.35); }
.av-st-panel .av-st-sw button.is-on { border-color: #4A3428; box-shadow: 0 0 0 3px rgba(74,52,40,.18); }
.av-st-panel input { width: 100%; min-height: 46px; padding: 0 14px; border: 1px solid rgba(74,52,40,.25); border-radius: 10px; background: #FFF9EF; color: #4A3428; font-size: 14px; font-family: inherit; box-sizing: border-box; }
.av-st-panel .av-st-wa { display: block; width: 100%; text-align: center; margin-top: 18px; background: #A71938; color: #fff; padding: 14px; border-radius: 999px; font-size: 12px; font-weight: 900; letter-spacing: 1.4px; text-decoration: none; box-sizing: border-box; }
.av-st-panel .av-st-wa:hover { background: #80132b; }
.av-st.is-light .av-st-cap, .av-st.is-light .av-st-hint { color: #4A3428; }
.av-st.is-light .av-st-gems { opacity: 0; pointer-events: none; }
@media (max-width: 800px) {
    .av-st { height: 370vh; }
    .av-st-title { top: 20%; font-size: clamp(48px, 17vw, 120px); }
    .av-st-cap { left: 5%; top: 16px; font-size: 10px; }
    .av-st-gems { left: 5%; bottom: 18px; }
    .av-st-act2 { left: 5%; right: 5%; bottom: 80px; max-width: none; }
    .av-st-panel { right: 4%; left: 4%; width: auto; top: auto; bottom: 14px; transform: none; padding: 18px; }
    .av-st-panel.is-on { transform: none; }
    .av-st-panel h3 { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .av-st-act2, .av-st-panel { transition: none; } }
`;

function addFont() {
    if (document.getElementById("avSerpFont") || document.getElementById("avStFont")) return;
    const l = document.createElement("link");
    l.id = "avStFont";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap";
    document.head.appendChild(l);
}

function buildSection(cfg) {
    const sec = document.createElement("section");
    sec.className = "av-st";
    sec.id = "story-" + cfg.id;
    sec.setAttribute("aria-label", cfg.product);
    sec.innerHTML =
        '<div class="av-st-stage">' +
        '<div class="av-st-bg" style="background:' + cfg.bg + '"></div><div class="av-st-bg2"></div>' +
        '<div class="av-st-title" aria-hidden="true">' + cfg.title + '</div>' +
        '<canvas class="av-st-canvas" aria-hidden="true"></canvas>' +
        '<p class="av-st-cap">' + cfg.cap + '</p>' +
        '<div class="av-st-hint">Scroll \u2193</div>' +
        '<div class="av-st-gems"><span class="av-st-swrow"></span><span class="av-st-gemname"></span></div>' +
        '<div class="av-st-act2"><small>' + cfg.kicker + '</small><h3>' + cfg.name + '</h3><p>' + cfg.desc + '</p>' +
        '<button type="button" class="av-st-btn">Personalize</button></div>' +
        '<aside class="av-st-panel" aria-label="' + cfg.product + '"><small>AUTOVEX SIGNATURE</small><h3>' + cfg.product + '</h3>' +
        '<p class="av-st-price">ASK FOR PRICE</p><label>FINISH <span class="av-st-finish"></span></label><div class="av-st-sw"></div>' +
        '<label>YOUR VEHICLE</label><input type="text" class="av-st-veh" placeholder="Brand, model and year">' +
        '<a class="av-st-wa" href="#contact" target="_blank" rel="noopener noreferrer">ENQUIRE ON WHATSAPP</a></aside>' +
        '</div>';
    const anchor = document.querySelector(".av-parts");
    if (anchor) anchor.parentNode.insertBefore(sec, anchor);
    else (document.querySelector("main") || document.body).appendChild(sec);
    return sec;
}

// ---------------------------------------------------------- shared renderer + stories
let renderer = null, envTex = null, rendererFailed = false;
const states = [];
let lastW = 0, lastH = 0;

function ensureRenderer() {
    if (renderer) return true;
    if (rendererFailed) return false;
    try {
        const c = document.createElement("canvas");
        renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !lowPower, alpha: true });
        renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.setClearColor(0x000000, 0);
        envTex = makeEnvironment(renderer);
        c.addEventListener("webglcontextlost", function (e) {
            e.preventDefault();
            rendererFailed = true;
            states.forEach(function (s) { s.sec.style.display = "none"; });
        });
        return true;
    } catch (err) {
        console.error("AUTOVEX stories: 3D unavailable", err);
        rendererFailed = true;
        return false;
    }
}

function setupStory(cfg) {
    const sec = buildSection(cfg);
    const q = function (s) { return sec.querySelector(s); };
    const st = {
        cfg: cfg, sec: sec, stage: q(".av-st-stage"), cv: q(".av-st-canvas"),
        bgDark: q(".av-st-bg"), bgLight: q(".av-st-bg2"), title: q(".av-st-title"), hint: q(".av-st-hint"),
        act2: q(".av-st-act2"), panel: q(".av-st-panel"), gemName: q(".av-st-gemname"), finishLbl: q(".av-st-finish"),
        veh: q(".av-st-veh"), wa: q(".av-st-wa"),
        built: false, failed: false, obj: null, scene: null, camera: null,
        p: 0, pTarget: 0, t: 0, visible: false, manual: false, auto: 0, fin: 0, w: 1, h: 1, narrow: false, pw: 0, ph: 0
    };
    st.ctx2d = st.cv.getContext("2d");

    function readScroll() {
        const r = sec.getBoundingClientRect();
        const range = sec.offsetHeight - st.stage.offsetHeight;
        st.pTarget = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
    }
    st.readScroll = readScroll;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    st.p = st.pTarget;

    new ResizeObserver(function () {
        st.w = st.stage.clientWidth;
        st.h = st.stage.clientHeight;
        st.narrow = st.w / Math.max(1, st.h) < 0.95;
    }).observe(st.stage);
    st.w = st.stage.clientWidth;
    st.h = st.stage.clientHeight;
    st.narrow = st.w / Math.max(1, st.h) < 0.95;

    new IntersectionObserver(function (e) { st.visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(sec);

    q(".av-st-btn").addEventListener("click", function () {
        const top = sec.getBoundingClientRect().top + window.scrollY;
        const range = sec.offsetHeight - st.stage.offsetHeight;
        window.scrollTo({ top: top + range * 0.9, behavior: reduce ? "auto" : "smooth" });
    });
    st.veh.addEventListener("input", function () { updateWa(st); });
    return st;
}

function ensureBuilt(st) {
    if (st.built || st.failed) return !st.failed;
    try {
        st.scene = new THREE.Scene();
        st.scene.environment = envTex;
        const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
        key.position.set(3, 5, 7);
        st.scene.add(key);
        const rim = new THREE.DirectionalLight(0xff4d6a, 1.2);
        rim.position.set(-5, 2, -4);
        st.scene.add(rim);
        st.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        st.obj = st.cfg.build(st.scene);

        const fins = st.obj.finishes;
        const rowHtml = fins.map(function (f, i) {
            return '<button type="button" data-g="' + i + '" aria-label="' + f.name + '" style="background:' + f.css + '"></button>';
        }).join("");
        st.sec.querySelector(".av-st-swrow").innerHTML = rowHtml;
        st.sec.querySelector(".av-st-sw").innerHTML = rowHtml;
        st.sec.querySelectorAll(".av-st-gems button, .av-st-sw button").forEach(function (b) {
            b.addEventListener("click", function () { st.manual = true; applyFinish(st, Number(b.getAttribute("data-g"))); });
        });
        applyFinish(st, 0);
        st.built = true;
    } catch (err) {
        console.error("AUTOVEX story failed:", st.cfg.id, err);
        st.failed = true;
        st.sec.style.display = "none";
    }
    return !st.failed;
}

function applyFinish(st, i) {
    st.fin = i;
    st.obj.setFinish(i);
    const f = st.obj.finishes[i];
    st.sec.querySelectorAll(".av-st-gems button, .av-st-sw button").forEach(function (b) {
        b.classList.toggle("is-on", Number(b.getAttribute("data-g")) === i);
    });
    st.gemName.textContent = f.name;
    st.finishLbl.textContent = "\u2014 " + f.name;
    updateWa(st);
}

function updateWa(st) {
    const f = st.obj ? st.obj.finishes[st.fin].name : "";
    const num = (typeof whatsappNumber !== "undefined") ? whatsappNumber : "";
    const msg = "Hello AUTOVEX, I am interested in the " + st.cfg.product + " (preview finish: " + f + ").\n" +
        "Vehicle: " + (st.veh.value || "not provided") + "\nPlease confirm the price, availability and vehicle compatibility.";
    st.wa.href = num ? "https://wa.me/" + num + "?text=" + encodeURIComponent(msg) : "#contact";
}

let last = 0;
const clock = new THREE.Clock();
function frame(now) {
    requestAnimationFrame(frame);
    // choose the story that fills most of the screen
    let active = null, best = 0;
    states.forEach(function (s) {
        if (!s.visible || s.failed) return;
        const r = s.stage.getBoundingClientRect();
        const ov = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
        if (ov > best) { best = ov; active = s; }
    });
    if (!active || document.hidden) { clock.getDelta(); return; }
    if (lowPower && now - last < 33) return;
    last = now;
    if (!ensureRenderer() || !ensureBuilt(active)) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const s = active;
    s.p += (s.pTarget - s.p) * Math.min(1, dt * 6);
    if (!reduce) s.t += dt;
    const p = s.p;

    const a1 = 1 - smooth(0.22, 0.36, p);
    const b = smooth(0.58, 0.8, p);
    const zoom = smooth(0.2, 0.42, p) - smooth(0.5, 0.68, p);

    if (!s.manual) {
        const want = p > 0.38 ? 1 : 0;
        if (want !== s.auto) { s.auto = want; applyFinish(s, want); }
    }

    s.obj.update({ p: p, t: s.t, dt: reduce ? 0 : dt, a1: a1, b: b, zoom: zoom, narrow: s.narrow, camera: s.camera });

    s.title.style.opacity = a1.toFixed(3);
    s.title.style.transform = "translateY(" + (zoom * -40).toFixed(1) + "px) scale(" + (1 + zoom * 0.12).toFixed(3) + ")";
    s.bgLight.style.opacity = b.toFixed(3);
    s.bgDark.style.opacity = (1 - b).toFixed(3);
    s.hint.style.opacity = (0.8 * (1 - smooth(0, 0.08, p))).toFixed(3);
    s.act2.classList.toggle("is-on", p > 0.34 && p < 0.6);
    s.panel.classList.toggle("is-on", p > 0.84);
    s.sec.classList.toggle("is-light", b > 0.55);

    // draw into this story's canvas
    const w = Math.max(2, s.stage.clientWidth), h = Math.max(2, s.stage.clientHeight);
    if (w !== lastW || h !== lastH) {
        renderer.setSize(w, h, false);
        lastW = w;
        lastH = h;
    }
    s.camera.aspect = w / h;
    s.camera.updateProjectionMatrix();
    try {
        renderer.render(s.scene, s.camera);
        const pw = renderer.domElement.width, ph = renderer.domElement.height;
        if (s.cv.width !== pw || s.cv.height !== ph) { s.cv.width = pw; s.cv.height = ph; }
        s.ctx2d.clearRect(0, 0, pw, ph);
        s.ctx2d.drawImage(renderer.domElement, 0, 0, pw, ph);
    } catch (err) {
        if (!frame.warned) { frame.warned = true; console.error("AUTOVEX stories could not draw:", err); }
    }
}

function start() {
    if (!webglOK()) return;
    try {
        addFont();
        const st = document.createElement("style");
        st.textContent = CSS;
        document.head.appendChild(st);
        STORIES.forEach(function (cfg) { states.push(setupStory(cfg)); });
        requestAnimationFrame(frame);
    } catch (err) {
        console.error("AUTOVEX stories failed to start:", err);
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
