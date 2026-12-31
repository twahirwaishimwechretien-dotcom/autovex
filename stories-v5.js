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
import { makeEnvironment, makeMaterials } from "./autovex-parts.js";
import { ALL_PARTS } from "./autovex-registry.js";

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


// ---------------------------------------------------------- 5. ROTOR (glowing brake disc + sparks)
function buildRotor(scene) {
    const seg = lowPower ? 40 : 72;
    const root = new THREE.Group();
    scene.add(root);
    const discMat = new THREE.MeshPhysicalMaterial({ color: 0xb9bdc3, metalness: 1, roughness: 0.3, envMapIntensity: 1.4, emissive: 0xff4a10, emissiveIntensity: 0 });
    const calMat = new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.25, roughness: 0.28, clearcoat: 1 });
    const pad = new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.8 });
    const steel = metal(0xb9bdc3, 0.3);

    const disc = new THREE.Group();
    disc.add(ringMesh(2.45, 0.85, 0.22, discMat, seg, [{ n: 24, ringR: 1.55, r: 0.075 }, { n: 24, ringR: 1.95, r: 0.075 }, { n: 24, ringR: 2.25, r: 0.06 }]));
    cylZ(disc, 0.9, 0.9, 0.5, discMat, 0, 0, -0.25, seg);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        cylZ(disc, 0.09, 0.09, 0.16, steel, Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.5, 10);
    }
    root.add(disc);

    const cs = new THREE.Shape();
    cs.absarc(0, 0, 2.75, -0.38, 0.38, false);
    cs.lineTo(Math.cos(0.38) * 1.9, Math.sin(0.38) * 1.9);
    cs.absarc(0, 0, 1.9, 0.38, -0.38, true);
    cs.closePath();
    const calGeo = new THREE.ExtrudeGeometry(cs, { depth: 0.85, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 24 });
    calGeo.translate(0, 0, -0.425);
    const caliper = new THREE.Mesh(calGeo, calMat);
    caliper.rotation.z = 0.6;
    root.add(caliper);
    const padA = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.12), pad);
    const padB = padA.clone();
    [padA, padB].forEach(function (p, i) {
        p.position.set(Math.cos(0.6) * 2.3, Math.sin(0.6) * 2.3, i ? -0.2 : 0.2);
        p.rotation.z = 0.6 - Math.PI / 2;
        root.add(p);
    });

    // sparks thrown from the pads
    const NS = lowPower ? 30 : 70;
    const pos = new Float32Array(NS * 3);
    const sd = [];
    for (let i = 0; i < NS; i++) sd.push({ ph: Math.random(), sp: 0.6 + Math.random() * 0.9, ang: 0.6 + (Math.random() - 0.5) * 1.3, z: (Math.random() - 0.5) * 0.5, lift: Math.random() });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const sparkMat = new THREE.PointsMaterial({ size: 0.11, map: glowTex(), color: 0xffa63a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const sparks = new THREE.Points(geo, sparkMat);
    sparks.frustumCulled = false;
    root.add(sparks);

    let spin = 0;
    const ox = Math.cos(0.6) * 2.4, oy = Math.sin(0.6) * 2.4;
    return {
        root: root,
        finishes: [{ name: "Wine", css: "#a71938", col: 0xa71938 }, { name: "Gold", css: "#d9a441", col: 0xd9a441 }, { name: "Silver", css: "#dfe3e8", col: 0xcfd3d8 }],
        setFinish: function (i) { calMat.color.setHex([0xa71938, 0xd9a441, 0xcfd3d8][i]); },
        update: function (c) {
            const heat = smooth(0.08, 0.4, c.p) * (1 - c.b);
            discMat.emissiveIntensity = 2.2 * heat;
            spin += c.dt * (0.5 + 6 * smooth(0.1, 0.4, c.p) - 5.4 * c.b);
            disc.rotation.z = spin;
            sparkMat.opacity = 0.95 * heat;
            for (let i = 0; i < NS; i++) {
                const d = sd[i];
                const u = (c.t * d.sp * 0.9 + d.ph) % 1;
                const dist = 0.2 + u * 2.4;
                pos[i * 3] = ox + Math.cos(d.ang) * dist * 0.9 + Math.sin(0.6) * dist * 0.4;
                pos[i * 3 + 1] = oy + Math.sin(d.ang) * dist * 0.9 - u * u * 1.6 * (0.4 + d.lift);
                pos[i * 3 + 2] = d.z;
            }
            geo.attributes.position.needsUpdate = true;
            const e = c.b;
            caliper.position.z = 1.3 * e;
            padA.position.z = 0.2 + 0.9 * e;
            padB.position.z = -0.2 - 0.9 * e;
            disc.position.z = -0.6 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.6, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.74, c.b));
            root.rotation.y = lerp(-0.12 + Math.sin(c.t * 0.4) * 0.05, -0.95, c.b);
            root.rotation.x = lerp(0.05, 0.16, c.b);
            const dist2 = c.narrow ? 17 : 13.2;
            c.camera.position.set(ox * 0.12 * c.zoom, oy * 0.12 * c.zoom, dist2 - (dist2 - 6.2) * c.zoom);
            c.camera.lookAt(ox * 0.5 * c.zoom, oy * 0.5 * c.zoom, 0);
        }
    };
}

// ---------------------------------------------------------- 6. SPRING (bouncing coil spring)
function buildSpring(scene) {
    const seg = lowPower ? 20 : 36;
    const root = new THREE.Group();
    scene.add(root);
    const springMat = new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.5, roughness: 0.24, clearcoat: 1, envMapIntensity: 1.3 });
    const steel = metal(0xb9bdc3, 0.3), dark = metal(0x5c6066, 0.4), bright = metal(0xe4e6e8, 0.15);
    const rubber = new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.7 });

    const Y0 = -2.1, H = 4.2, TURNS = 8, R = 1.05;
    const pts = [];
    const steps = TURNS * (lowPower ? 12 : 22);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps, a = t * TURNS * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * R, t * H, Math.sin(a) * R));
    }
    const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, 0.115, lowPower ? 6 : 10, false), springMat);
    spring.position.y = Y0;
    root.add(spring);

    const lower = new THREE.Group();
    cyl(lower, 0.5, 0.5, 2.6, dark, 0, -1.0, 0, seg);
    cyl(lower, 1.3, 1.3, 0.14, steel, 0, Y0 - 0.07, 0, seg);
    cyl(lower, 0.3, 0.3, 0.5, steel, 0, -2.6, 0, seg);
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 10, seg), bright);
    eye.position.y = -3.0;
    lower.add(eye);
    root.add(lower);

    const top = new THREE.Group();
    cyl(top, 1.3, 1.3, 0.14, steel, 0, 0, 0, seg);
    cyl(top, 0.75, 0.75, 0.42, rubber, 0, 0.3, 0, seg);
    cyl(top, 0.55, 0.55, 0.08, steel, 0, 0.55, 0, seg);
    cyl(top, 0.16, 0.16, 0.4, bright, 0, 0.8, 0, 6);
    root.add(top);
    const rod = cyl(root, 0.22, 0.22, 3.4, bright, 0, 0, 0, 20);

    return {
        root: root,
        finishes: [{ name: "Wine", css: "#a71938", col: 0xa71938 }, { name: "Gold", css: "#d9a441", col: 0xd9a441 }, { name: "Silver", css: "#dfe3e8", col: 0xcfd3d8 }],
        setFinish: function (i) { springMat.color.setHex([0xa71938, 0xd9a441, 0xcfd3d8][i]); },
        update: function (c) {
            const amp = (0.05 + 0.24 * smooth(0.06, 0.4, c.p)) * (1 - c.b);
            const sy = 1 + amp * Math.sin(c.t * (2.4 + 3 * smooth(0.1, 0.4, c.p)));
            spring.scale.y = sy;
            const topY = Y0 + H * sy;
            const e = c.b;
            top.position.y = topY + 0.07 + 2.4 * e;
            rod.position.y = topY - 1.4 + 1.2 * e;
            spring.position.set(1.9 * e, Y0, 0.9 * e);
            lower.position.y = -1.1 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.72, c.b));
            root.rotation.y = lerp(-0.3 + Math.sin(c.t * 0.4) * 0.06, -0.8, c.b);
            root.rotation.x = lerp(0.05, 0.12, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0.2, dist - (dist - 6.0) * c.zoom);
            c.camera.lookAt(0, lerp(0, 0.6, c.zoom), 0);
        }
    };
}

// ---------------------------------------------------------- 7. TORQUE (meshing gear train)
function buildTorque(scene) {
    const root = new THREE.Group();
    scene.add(root);
    const gearMat = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.24, envMapIntensity: 1.5 });
    const red = new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.3, roughness: 0.28, clearcoat: 1 });
    const steel = metal(0xb9bdc3, 0.3);
    const U = 0.0833;

    function gear(T) {
        const r = T * U, rIn = r - 0.11, rOut = r + 0.11;
        const s = new THREE.Shape();
        for (let i = 0; i < T; i++) {
            const a = (i / T) * Math.PI * 2, st = (Math.PI * 2) / T;
            [[0, rIn], [0.2, rOut], [0.55, rOut], [0.75, rIn]].forEach(function (p, k) {
                const x = Math.cos(a + st * p[0]) * p[1], y = Math.sin(a + st * p[0]) * p[1];
                if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
            });
        }
        s.closePath();
        const h = new THREE.Path();
        h.absarc(0, 0, r * 0.3, 0, Math.PI * 2, true);
        s.holes.push(h);
        if (T >= 16) {
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const p = new THREE.Path();
                p.absarc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.14, 0, Math.PI * 2, true);
                s.holes.push(p);
            }
        }
        const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 8 });
        g.translate(0, 0, -0.25);
        const grp = new THREE.Group();
        grp.add(new THREE.Mesh(g, gearMat));
        cylZ(grp, r * 0.3 + 0.12, r * 0.3 + 0.12, 0.62, red, 0, 0, 0, 24);
        root.add(grp);
        return grp;
    }

    const TB = 24;
    const defs = [{ T: 24, phi: 0, d: 0 }, { T: 12, phi: 0.6 }, { T: 16, phi: 2.7 }, { T: 10, phi: -1.3 }];
    const gears = defs.map(function (d) {
        const g = gear(d.T);
        d.dist = d.d === 0 ? 0 : (TB + d.T) * U;
        d.px = Math.cos(d.phi) * d.dist;
        d.py = Math.sin(d.phi) * d.dist;
        g.position.set(d.px, d.py, 0);
        return g;
    });

    let spin = 0;
    return {
        root: root,
        finishes: FIN,
        setFinish: function (i) { setFin(gearMat, i); },
        update: function (c) {
            spin += c.dt * (0.35 + 3.2 * smooth(0.1, 0.45, c.p) - 2.9 * c.b);
            const e = c.b;
            const dz = [0, 1.3, -1.3, 2.6];
            defs.forEach(function (d, k) {
                const g = gears[k];
                if (k === 0) g.rotation.z = spin;
                else g.rotation.z = -(TB / d.T) * spin + d.phi * (1 + TB / d.T) + Math.PI / d.T;
                g.position.set(d.px * (1 + 0.25 * e), d.py * (1 + 0.25 * e), dz[k] * e);
            });
            root.position.set(lerp(0.4, c.narrow ? 0 : -2.2, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.72, c.b));
            root.rotation.y = lerp(-0.12 + Math.sin(c.t * 0.35) * 0.05, -0.85, c.b);
            root.rotation.x = lerp(0.05, 0.18, c.b);
            const dist = c.narrow ? 18 : 14.5;
            const tx = lerp(0, defs[1].px, c.zoom), ty = lerp(0, defs[1].py, c.zoom);
            c.camera.position.set(tx * 0.4, ty * 0.4, dist - (dist - 6.4) * c.zoom);
            c.camera.lookAt(tx, ty, 0);
        }
    };
}

// ---------------------------------------------------------- 8. VOLT (spark plug with lightning)
function buildVolt(scene) {
    const M = makeMaterials();
    const m = ALL_PARTS.plug(M, { lowPower: lowPower });
    const holder = new THREE.Group();
    holder.add(m.group);
    holder.scale.setScalar(1.7);
    scene.add(holder);
    m.parts.forEach(function (p) { p.base = p.o.position.clone(); });

    const ARC = [
        { name: "Blue", css: "#6fa8ff", hex: 0x6fa8ff },
        { name: "White", css: "#fff4e0", hex: 0xfff4e0 },
        { name: "Violet", css: "#b57bff", hex: 0xb57bff }
    ];
    const NA = lowPower ? 4 : 7;
    const SEGS = 9;
    const arcGroup = new THREE.Group();
    arcGroup.position.set(0.08, -1.97, 0.06);
    m.group.add(arcGroup);
    const arcMat = new THREE.LineBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const arcs = [];
    for (let i = 0; i < NA; i++) {
        const geo = new THREE.BufferGeometry();
        const arr = new Float32Array(SEGS * 3);
        geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
        const line = new THREE.Line(geo, arcMat);
        line.frustumCulled = false;
        arcGroup.add(line);
        arcs.push({ geo: geo, arr: arr });
    }
    const gt = glowTex();
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: 0x6fa8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    flare.scale.set(3.4, 3.4, 1);
    arcGroup.add(flare);

    let reroll = 0;
    function rollArcs(len) {
        arcs.forEach(function (a) {
            const ang = Math.random() * Math.PI * 2, L = len * (0.5 + Math.random() * 0.8);
            const dx = Math.cos(ang), dy = Math.sin(ang) * 0.9;
            for (let k = 0; k < SEGS; k++) {
                const t = k / (SEGS - 1);
                const j = k === 0 ? 0 : 0.28 * (Math.random() - 0.5) * L * 0.5;
                a.arr[k * 3] = dx * L * t + (-dy) * j;
                a.arr[k * 3 + 1] = dy * L * t + dx * j;
                a.arr[k * 3 + 2] = (Math.random() - 0.5) * 0.2 * t;
            }
            a.geo.attributes.position.needsUpdate = true;
        });
    }
    rollArcs(1.1);

    return {
        root: holder,
        finishes: ARC,
        setFinish: function (i) { arcMat.color.setHex(ARC[i].hex); flare.material.color.setHex(ARC[i].hex); },
        update: function (c) {
            reroll -= c.dt;
            const power = (0.35 + 0.65 * smooth(0.05, 0.3, c.p)) * (1 - c.b);
            if (reroll <= 0) { rollArcs(1.0 + 0.7 * power); reroll = 0.05 + Math.random() * 0.08; }
            const flick = 0.55 + 0.45 * Math.random();
            arcMat.opacity = power * flick;
            flare.material.opacity = 0.75 * power * flick;
            const e = c.b;
            m.parts.forEach(function (p) {
                p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            if (m.spark) m.spark.material.opacity = 0;
            holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0.3, c.narrow ? 1.4 : 0.1, c.b), 0);
            holder.scale.setScalar(lerp(1.7, 1.15, c.b));
            holder.rotation.y = lerp(-0.35 + Math.sin(c.t * 0.5) * 0.18, -0.9, c.b);
            holder.rotation.x = 0.1;
            const dist = c.narrow ? 17 : 13;
            const ty = lerp(0.2, -3.2, c.zoom);
            c.camera.position.set(0, ty * 0.5, dist - (dist - 5.2) * c.zoom);
            c.camera.lookAt(0, ty, 0);
        }
    };
}

// ---------------------------------------------------------- 9. STEER (steering wheel)
function buildSteer(scene) {
    const seg = lowPower ? 28 : 56;
    const root = new THREE.Group();
    scene.add(root);
    const leather = new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.58, metalness: 0.05 });
    const steel = metal(0xb9bdc3, 0.28), dark = metal(0x5c6066, 0.4);
    const red = new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.3, roughness: 0.3, clearcoat: 1 });

    const rim = new THREE.Group();
    rim.add(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.26, 22, seg), leather));
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.54), red);
    mark.position.set(0, 2.3, 0);
    rim.add(mark);
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.52), new THREE.MeshStandardMaterial({ color: 0x6a5040, roughness: 0.8 }));
        st.position.set(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0);
        st.rotation.z = a;
        if (i % 2 === 0) rim.add(st);
    }

    const hub = new THREE.Group();
    [180, 0, -90].forEach(function (deg) {
        const a = deg * Math.PI / 180;
        const sp = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.2), steel);
        sp.position.set(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0);
        sp.rotation.z = a;
        hub.add(sp);
    });
    cylZ(hub, 0.78, 0.78, 0.34, leather, 0, 0, 0.05, seg);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 32), steel);
    cap.position.z = 0.24;
    hub.add(cap);
    cylZ(hub, 0.36, 0.36, 0.06, red, 0, 0, 0.22, 28);

    const column = new THREE.Group();
    cylZ(column, 0.32, 0.32, 3.2, dark, 0, 0, -2.0, 24);
    cylZ(column, 0.45, 0.45, 0.9, leather, 0, 0, -0.7, 24);

    root.add(rim, hub, column);
    const COLORS = [{ name: "Black", css: "#2a201b", col: 0x1c1512 }, { name: "Tan", css: "#b5834a", col: 0xb5834a }, { name: "Wine", css: "#7d1a2a", col: 0x7d1a2a }];
    return {
        root: root,
        finishes: COLORS,
        setFinish: function (i) { leather.color.setHex(COLORS[i].col); },
        update: function (c) {
            const turn = Math.sin(c.p * 11) * 0.95 * (1 - c.b) + Math.sin(c.t * 0.7) * 0.04;
            rim.rotation.z = hub.rotation.z = turn;
            const e = c.b;
            rim.position.z = -0.3 * e;
            hub.position.z = 1.3 * e;
            column.position.z = -2.0 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.74, c.b));
            root.rotation.y = lerp(-0.12 + Math.sin(c.t * 0.4) * 0.05, -0.95, c.b);
            root.rotation.x = lerp(0.1, 0.2, c.b);
            const dist = c.narrow ? 17 : 13.2;
            c.camera.position.set(0, 0, dist - (dist - 5.4) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 10. ORBIT (giant wheel bearing)
function buildOrbit(scene) {
    const M = makeMaterials();
    const m = ALL_PARTS.bearing(M, { lowPower: lowPower });
    const holder = new THREE.Group();
    holder.add(m.group);
    holder.scale.setScalar(1.25);
    scene.add(holder);
    m.parts.forEach(function (p) { p.base = p.o.position.clone(); });
    let spin = 0;
    return {
        root: holder,
        finishes: FIN,
        setFinish: function (i) { setFin(M.steel, i); setFin(M.bright, i); },
        update: function (c) {
            spin += c.dt * (0.4 + 4 * smooth(0.1, 0.45, c.p) - 3.6 * c.b);
            const e = c.b;
            m.parts.forEach(function (p) {
                p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            m.tick(c.dt, spin);
            holder.position.set(lerp(0, c.narrow ? 0 : -2.5, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            holder.scale.setScalar(lerp(1.25, 0.9, c.b));
            holder.rotation.y = lerp(-0.25 + Math.sin(c.t * 0.4) * 0.07, -0.95, c.b);
            holder.rotation.x = lerp(0.12, 0.2, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0, dist - (dist - 5.0) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}


// ---------------------------------------------------------- helpers for the new batch
function flowDots(n, size, additive) {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: size, map: glowTex(), vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return { pts: pts, pos: pos, col: col, geo: geo, mat: mat };
}
function regStory(key, scale) {
    const M = makeMaterials();
    const m = ALL_PARTS[key](M, { lowPower: lowPower });
    const holder = new THREE.Group();
    holder.add(m.group);
    holder.scale.setScalar(scale);
    m.parts.forEach(function (p) { p.base = p.o.position.clone(); });
    return { M: M, m: m, holder: holder };
}
function applyParts(m, e) {
    m.parts.forEach(function (p) {
        p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
    });
}
function arcLines(n, segs, hex, parent) {
    const mat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const arcs = [];
    for (let i = 0; i < n; i++) {
        const geo = new THREE.BufferGeometry();
        const arr = new Float32Array(segs * 3);
        geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
        const line = new THREE.Line(geo, mat);
        line.frustumCulled = false;
        parent.add(line);
        arcs.push({ geo: geo, arr: arr });
    }
    return { mat: mat, arcs: arcs, segs: segs };
}
function rollArcs(set, len) {
    set.arcs.forEach(function (a) {
        const ang = Math.PI * (0.15 + Math.random() * 0.7), L = len * (0.5 + Math.random() * 0.8);
        const dx = Math.cos(ang), dy = Math.sin(ang);
        for (let k = 0; k < set.segs; k++) {
            const t = k / (set.segs - 1);
            const j = k === 0 ? 0 : 0.14 * (Math.random() - 0.5) * L;
            a.arr[k * 3] = dx * L * t + (-dy) * j;
            a.arr[k * 3 + 1] = dy * L * t + dx * j;
            a.arr[k * 3 + 2] = (Math.random() - 0.5) * 0.15 * t;
        }
        a.geo.attributes.position.needsUpdate = true;
    });
}

// ---------------------------------------------------------- 11. BLAZE (exhaust with flames)
function buildExhaust(scene) {
    const seg = lowPower ? 24 : 40;
    const root = new THREE.Group();
    scene.add(root);
    const chrome = metal(0xe4e6e8, 0.12), dark = metal(0x3a3d42, 0.5), inner = new THREE.MeshStandardMaterial({ color: 0x0a0809, roughness: 0.9, side: THREE.DoubleSide });
    const tips = [], flames = [];
    const FLAME = [
        { name: "Orange", css: "#ff8a1f", rgb: [1, 0.5, 0.1] },
        { name: "Blue", css: "#5db7ff", rgb: [0.3, 0.55, 1] },
        { name: "White", css: "#fff4e0", rgb: [1, 0.93, 0.8] }
    ];
    let fc = FLAME[0].rgb;
    const gt = glowTex();
    [-1.25, 1.25].forEach(function (x) {
        const g = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.4, seg, 1, true), twoSided(chrome));
        shell.rotation.x = Math.PI / 2;
        g.add(shell);
        const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.38, seg, 1, true), inner);
        bore.rotation.x = Math.PI / 2;
        g.add(bore);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 10, seg), chrome);
        rim.position.z = 1.2;
        g.add(rim);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.04, 8, seg), dark);
        lip.position.z = -0.9;
        g.add(lip);
        g.position.x = x;
        root.add(g);
        tips.push(g);
        for (let k = 0; k < 9; k++) {
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: 0xff8a1f, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
            sp.position.set(x, 0, 1.3);
            root.add(sp);
            flames.push({ sp: sp, x: x, ph: Math.random() });
        }
    });
    const pipes = new THREE.Group();
    [-1.25, 1.25].forEach(function (x) { cylZ(pipes, 0.5, 0.5, 1.8, dark, x, 0, -2.0, seg); });
    root.add(pipes);
    const can = new THREE.Group();
    cylX(can, 1.15, 1.15, 5.2, dark, 0, 0, -3.5, seg);
    [-2.6, 2.6].forEach(function (x) { cylX(can, 1.19, 1.19, 0.12, chrome, x, 0, -3.5, seg); });
    for (let i = 0; i < 5; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.03, 6, seg), chrome);
        r.rotation.y = Math.PI / 2;
        r.position.set(-1.6 + i * 0.8, 0, -3.5);
        can.add(r);
    }
    root.add(can);

    let burst = 0, burstT = 0.4;
    return {
        root: root, finishes: FLAME,
        setFinish: function (i) { fc = FLAME[i].rgb; },
        update: function (c) {
            const power = (0.35 + 0.65 * smooth(0.05, 0.3, c.p)) * (1 - c.b);
            burstT -= c.dt;
            if (burstT <= 0) { burst = 0.6 + Math.random() * 0.6; burstT = 0.25 + Math.random() * 0.5; }
            burst = Math.max(0, burst - c.dt * 2.2);
            const f = clamp(0.25 + burst, 0, 1.2) * power;
            flames.forEach(function (fl) {
                const u = (c.t * 2.4 + fl.ph) % 1;
                fl.sp.position.set(fl.x, 0, 1.3 + u * 3.4 * Math.max(0.2, f));
                const sc = (0.5 + u * 2.2) * (0.5 + f);
                fl.sp.scale.set(sc, sc, 1);
                fl.sp.material.opacity = Math.max(0, (1 - u)) * 0.9 * Math.min(1, f * 1.3);
                fl.sp.material.color.setRGB(Math.min(1, fc[0] + 0.2 * (1 - u)), Math.min(1, fc[1] + 0.35 * (1 - u)), Math.min(1, fc[2] + 0.2 * (1 - u)));
            });
            const e = c.b;
            tips[0].position.set(-1.25 - 0.8 * e, 0.5 * e, 1.5 * e);
            tips[1].position.set(1.25 + 0.8 * e, 0.5 * e, 1.5 * e);
            pipes.position.z = 0.4 * e;
            can.position.set(0, -0.6 * e, -1.2 * e);
            root.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.78, c.b));
            root.rotation.y = lerp(-0.62 + Math.sin(c.t * 0.4) * 0.05, -0.9, c.b);
            root.rotation.x = lerp(0.04, 0.14, c.b);
            const dist = c.narrow ? 16 : 12.5;
            c.camera.position.set(lerp(0, 1.5, c.zoom), 0, dist - (dist - 5.8) * c.zoom);
            c.camera.lookAt(lerp(0, 1.5, c.zoom), 0, 1.2 * c.zoom);
        }
    };
}

// ---------------------------------------------------------- 12. CHARGE (battery filling with energy)
function buildCharge(scene) {
    const R = regStory("battery", 1.6);
    scene.add(R.holder);
    const COL = [
        { name: "Green", css: "#34e08a", hex: 0x34e08a },
        { name: "Blue", css: "#5db7ff", hex: 0x5db7ff },
        { name: "Amber", css: "#ffa63a", hex: 0xffa63a }
    ];
    const cellMat = [];
    const cells = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const mt = new THREE.MeshStandardMaterial({ color: 0x1a1512, emissive: COL[0].hex, emissiveIntensity: 0, roughness: 0.4 });
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.17, 0.06), mt);
        cell.position.set(-1.05 + i * 0.3, 0.64, 0.8);
        cells.add(cell);
        cellMat.push(mt);
    }
    R.m.group.add(cells);

    const arcSets = [-1, 1].map(function (sx) {
        const g = new THREE.Group();
        g.position.set(sx * 1.1, 1.3, 0.42);
        R.m.group.add(g);
        return arcLines(lowPower ? 3 : 5, 8, COL[0].hex, g);
    });
    let reroll = 0, hex = COL[0].hex;
    return {
        root: R.holder, finishes: COL,
        setFinish: function (i) {
            hex = COL[i].hex;
            cellMat.forEach(function (m) { m.emissive.setHex(hex); });
            arcSets.forEach(function (a) { a.mat.color.setHex(hex); });
        },
        update: function (c) {
            const charge = smooth(0.04, 0.45, c.p);
            const lit = charge * 8;
            cellMat.forEach(function (m, i) { m.emissiveIntensity = clamp(lit - i, 0, 1) * (2.4 + 0.5 * Math.sin(c.t * 4 + i)); });
            reroll -= c.dt;
            const power = (0.25 + 0.75 * charge) * (1 - c.b);
            if (reroll <= 0) { arcSets.forEach(function (a) { rollArcs(a, 0.9 + 0.8 * power); }); reroll = 0.05 + Math.random() * 0.08; }
            arcSets.forEach(function (a) { a.mat.opacity = power * (0.5 + 0.5 * Math.random()); });
            applyParts(R.m, c.b * 0.9);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(-0.2, c.narrow ? 1.2 : -0.1, c.b), 0);
            R.holder.scale.setScalar(lerp(1.6, 1.05, c.b));
            R.holder.rotation.y = lerp(-0.32 + Math.sin(c.t * 0.4) * 0.07, -0.9, c.b);
            R.holder.rotation.x = lerp(0.12, 0.2, c.b);
            const dist = c.narrow ? 17 : 13;
            c.camera.position.set(0, 0.5, dist - (dist - 5.6) * c.zoom);
            c.camera.lookAt(0, 0.4, 0);
        }
    };
}

// ---------------------------------------------------------- 13. ENGAGE (clutch opening and slamming shut)
function buildEngage(scene) {
    const R = regStory("clutch", 1.5);
    scene.add(R.holder);
    let spin = 0;
    return {
        root: R.holder, finishes: FIN,
        setFinish: function (i) { setFin(R.M.steel, i); setFin(R.M.darkSteel, i); },
        update: function (c) {
            spin += c.dt * (0.4 + 5 * smooth(0.1, 0.45, c.p) - 4.4 * c.b);
            const cycle = 0.5 + 0.5 * Math.sin(c.t * 1.4);
            const e = c.b * 0.95 + (1 - c.b) * smooth(0.04, 0.2, c.p) * 0.85 * cycle * cycle;
            applyParts(R.m, e);
            R.m.tick(c.dt, spin);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.5, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            R.holder.scale.setScalar(lerp(1.5, 1.0, c.b));
            R.holder.rotation.y = lerp(-0.8 + Math.sin(c.t * 0.35) * 0.06, -1.0, c.b);
            R.holder.rotation.x = lerp(0.1, 0.18, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0, dist - (dist - 5.6) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 14. FLOW (radiator, coolant running through)
function buildFlow(scene) {
    const R = regStory("radiator", 1.55);
    scene.add(R.holder);
    const NP = lowPower ? 70 : 170;
    const F = flowDots(NP, 0.16, false);
    const dots = [];
    for (let i = 0; i < NP; i++) dots.push({ ph: Math.random(), row: -1.05 + Math.random() * 2.1, z: 0.24 + Math.random() * 0.06 });
    R.m.group.add(F.pts);
    return {
        root: R.holder, finishes: FIN,
        setFinish: function (i) { setFin(R.M.steel, i); },
        update: function (c) {
            const speed = 0.25 + 0.9 * smooth(0.05, 0.45, c.p) - 0.8 * c.b;
            for (let i = 0; i < NP; i++) {
                const d = dots[i];
                d.ph = (d.ph + c.dt * speed * (0.8 + (i % 5) * 0.08)) % 1;
                const u = d.ph;
                F.pos[i * 3] = -1.55 + 3.1 * u;
                F.pos[i * 3 + 1] = d.row + Math.sin(c.t * 3 + i) * 0.03;
                F.pos[i * 3 + 2] = d.z;
                F.col[i * 3] = lerp(1.0, 0.25, u);
                F.col[i * 3 + 1] = lerp(0.2, 0.6, u);
                F.col[i * 3 + 2] = lerp(0.1, 1.0, u);
            }
            F.geo.attributes.position.needsUpdate = true;
            F.geo.attributes.color.needsUpdate = true;
            F.mat.opacity = 0.95 * (1 - c.b);
            applyParts(R.m, c.b);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.5, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            R.holder.scale.setScalar(lerp(1.55, 1.05, c.b));
            R.holder.rotation.y = lerp(-0.22 + Math.sin(c.t * 0.35) * 0.06, -0.95, c.b);
            R.holder.rotation.x = lerp(0.08, 0.18, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0, dist - (dist - 6.0) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 15. BREATHE (air filter catching dirt)
function buildBreathe(scene) {
    const R = regStory("airfilter", 1.7);
    scene.add(R.holder);
    const NP = lowPower ? 90 : 220;
    const F = flowDots(NP, 0.12, false);
    const dots = [];
    for (let i = 0; i < NP; i++) dots.push({ ph: Math.random(), x: (Math.random() - 0.5) * 2.7, y: (Math.random() - 0.5) * 1.9, dirty: Math.random() < 0.55 });
    R.m.group.add(F.pts);
    return {
        root: R.holder, finishes: FIN,
        setFinish: function (i) { setFin(R.M.steel, i); },
        update: function (c) {
            const speed = 0.2 + 0.5 * smooth(0.05, 0.45, c.p) - 0.4 * c.b;
            for (let i = 0; i < NP; i++) {
                const d = dots[i];
                d.ph = (d.ph + c.dt * speed * (0.8 + (i % 4) * 0.1)) % 1;
                let z;
                if (d.dirty) z = lerp(6, 0.32, d.ph);
                else z = lerp(6, -6, d.ph);
                F.pos[i * 3] = d.x + Math.sin(c.t * 2 + i) * 0.05;
                F.pos[i * 3 + 1] = d.y + Math.cos(c.t * 1.7 + i) * 0.05;
                F.pos[i * 3 + 2] = z;
                const behind = z < 0;
                F.col[i * 3] = d.dirty ? 0.55 : (behind ? 0.7 : 0.95);
                F.col[i * 3 + 1] = d.dirty ? 0.38 : (behind ? 0.9 : 0.8);
                F.col[i * 3 + 2] = d.dirty ? 0.22 : (behind ? 1.0 : 0.7);
            }
            F.geo.attributes.position.needsUpdate = true;
            F.geo.attributes.color.needsUpdate = true;
            F.mat.opacity = 0.95 * (1 - c.b);
            applyParts(R.m, c.b);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.5, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            R.holder.scale.setScalar(lerp(1.7, 1.1, c.b));
            R.holder.rotation.y = lerp(-0.85 + Math.sin(c.t * 0.35) * 0.06, -1.0, c.b);
            R.holder.rotation.x = lerp(0.08, 0.16, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0, dist - (dist - 6.0) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 16. REDLINE (rev gauge)
function gaugeTex() {
    const S = 1024, cx = S / 2, cy = S / 2;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const g = c.getContext("2d");
    g.fillStyle = "#0d0a0c";
    g.fillRect(0, 0, S, S);
    const ang = function (v) { return (225 - (v / 8) * 270) * Math.PI / 180; };
    g.lineCap = "round";
    g.strokeStyle = "#d81f3a";
    g.lineWidth = 26;
    g.beginPath();
    g.arc(cx, cy, 405, -ang(8), -ang(6.2), false);
    g.stroke();
    for (let v = 0; v <= 8; v += 0.25) {
        const major = Math.abs(v - Math.round(v)) < 0.01;
        const a = ang(v), r1 = 430, r2 = major ? 360 : 395;
        g.strokeStyle = v >= 6.2 ? "#ff6a7a" : "#F1E3CB";
        g.lineWidth = major ? 9 : 4;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r1, cy - Math.sin(a) * r1);
        g.lineTo(cx + Math.cos(a) * r2, cy - Math.sin(a) * r2);
        g.stroke();
        if (major) {
            g.fillStyle = v >= 6.2 ? "#ff6a7a" : "#F1E3CB";
            g.font = "bold 66px Arial, Helvetica, sans-serif";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(String(Math.round(v)), cx + Math.cos(a) * 295, cy - Math.sin(a) * 295);
        }
    }
    g.fillStyle = "#F1E3CB";
    g.font = "bold 40px Arial, Helvetica, sans-serif";
    g.textAlign = "center";
    g.fillText("x1000 RPM", cx, cy + 190);
    g.font = "bold 58px Arial, Helvetica, sans-serif";
    g.fillStyle = "#d81f3a";
    g.fillText("AUTOVEX", cx, cy + 270);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function buildGauge(scene) {
    const seg = lowPower ? 32 : 64;
    const root = new THREE.Group();
    scene.add(root);
    const chrome = metal(0xe4e6e8, 0.1), dark = metal(0x2a2c30, 0.45);
    const needleMat = new THREE.MeshStandardMaterial({ color: 0xd81f3a, emissive: 0xd81f3a, emissiveIntensity: 0.8, roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false });

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.2, 18, seg), chrome);
    bezel.position.z = 0.55;
    root.add(bezel);
    const body = new THREE.Group();
    cylZ(body, 2.45, 2.45, 0.9, dark, 0, 0, 0, seg);
    root.add(body);
    const face = new THREE.Group();
    const faceMesh = new THREE.Mesh(new THREE.CircleGeometry(2.25, seg), new THREE.MeshStandardMaterial({ map: gaugeTex(), roughness: 0.6 }));
    face.add(faceMesh);
    face.position.z = 0.46;
    root.add(face);
    const needle = new THREE.Group();
    const nb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.0, 0.05), needleMat);
    nb.position.y = 0.8;
    needle.add(nb);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.05), needleMat);
    tail.position.y = -0.2;
    needle.add(tail);
    cylZ(needle, 0.22, 0.22, 0.14, chrome, 0, 0, 0.05, 24);
    needle.position.z = 0.62;
    root.add(needle);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(2.3, seg), glassMat);
    glass.position.z = 0.78;
    root.add(glass);

    const NEEDLE = [
        { name: "Red", css: "#d81f3a", hex: 0xd81f3a },
        { name: "Amber", css: "#ffa63a", hex: 0xffa63a },
        { name: "Ice", css: "#5db7ff", hex: 0x5db7ff }
    ];
    return {
        root: root, finishes: NEEDLE,
        setFinish: function (i) { needleMat.color.setHex(NEEDLE[i].hex); needleMat.emissive.setHex(NEEDLE[i].hex); },
        update: function (c) {
            const v = 8 * (0.02 + 0.9 * smooth(0.04, 0.5, c.p)) + 0.05 * Math.sin(c.t * 12) * smooth(0.3, 0.5, c.p);
            const a = (225 - (v / 8) * 270) * Math.PI / 180;
            needle.rotation.z = a - Math.PI / 2;
            needleMat.emissiveIntensity = 0.8 + 1.8 * smooth(6.0, 7.6, v);
            const e = c.b;
            glass.position.z = 0.78 + 1.6 * e;
            needle.position.z = 0.62 + 1.0 * e;
            bezel.position.z = 0.55 + 0.5 * e;
            body.position.z = -1.0 * e;
            root.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            root.scale.setScalar(lerp(1, 0.78, c.b));
            root.rotation.y = lerp(-0.2 + Math.sin(c.t * 0.4) * 0.05, -0.95, c.b);
            root.rotation.x = lerp(0.06, 0.16, c.b);
            const shake = smooth(6.6, 7.8, v) * (1 - c.b) * 0.03;
            const dist = c.narrow ? 16 : 12.8;
            c.camera.position.set((Math.random() - 0.5) * shake * 10, (Math.random() - 0.5) * shake * 10, dist - (dist - 5.2) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}


// ---------------------------------------------------------- 17. PULSE (ignition coil, electric rings)
function buildPulse(scene) {
    const R = regStory("coil", 1.9);
    scene.add(R.holder);
    const COL = [
        { name: "Blue", css: "#5db7ff", hex: 0x5db7ff },
        { name: "Violet", css: "#b57bff", hex: 0xb57bff },
        { name: "Amber", css: "#ffa63a", hex: 0xffa63a }
    ];
    const rings = [];
    for (let i = 0; i < 6; i++) {
        const mt = new THREE.MeshBasicMaterial({ color: COL[0].hex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.018, 8, 56), mt);
        r.rotation.x = Math.PI / 2;
        R.m.group.add(r);
        rings.push({ mesh: r, ph: i / 6 });
    }
    const arcGroup = new THREE.Group();
    arcGroup.position.set(0, -2.6, 0);
    R.m.group.add(arcGroup);
    const arcs = arcLines(lowPower ? 3 : 5, 8, COL[0].hex, arcGroup);
    arcs.arcs.forEach(function () { /* created */ });
    let reroll = 0;
    return {
        root: R.holder, finishes: COL,
        setFinish: function (i) {
            rings.forEach(function (r) { r.mesh.material.color.setHex(COL[i].hex); });
            arcs.mat.color.setHex(COL[i].hex);
        },
        update: function (c) {
            const power = (0.3 + 0.7 * smooth(0.04, 0.4, c.p)) * (1 - c.b);
            rings.forEach(function (r) {
                const u = (c.t * (0.5 + 0.8 * power) + r.ph) % 1;
                const sc = 0.8 + u * 3.6;
                r.mesh.scale.set(sc, sc, sc);
                r.mesh.position.y = 0.2 + Math.sin(u * Math.PI) * 0.15;
                r.mesh.material.opacity = (1 - u) * 0.85 * power;
            });
            reroll -= c.dt;
            if (reroll <= 0) { rollArcs(arcs, 0.8 + 0.6 * power); reroll = 0.05 + Math.random() * 0.09; }
            arcs.mat.opacity = power * (0.4 + 0.6 * Math.random());
            applyParts(R.m, c.b);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0.2, c.narrow ? 1.4 : 0.1, c.b), 0);
            R.holder.scale.setScalar(lerp(1.9, 1.2, c.b));
            R.holder.rotation.y = lerp(-0.4 + Math.sin(c.t * 0.45) * 0.2, -0.9, c.b);
            R.holder.rotation.x = 0.08;
            const dist = c.narrow ? 17 : 13;
            c.camera.position.set(0, 0.4, dist - (dist - 5.4) * c.zoom);
            c.camera.lookAt(0, lerp(0.2, -0.4, c.zoom), 0);
        }
    };
}

// ---------------------------------------------------------- 18. SPRAY (fuel injector mist cone)
function buildSpray(scene) {
    const R = regStory("injector", 2.1);
    scene.add(R.holder);
    const COL = [
        { name: "Amber", css: "#ffa63a", rgb: [1, 0.62, 0.2] },
        { name: "Ice", css: "#8fd0ff", rgb: [0.55, 0.82, 1] },
        { name: "White", css: "#fff4e0", rgb: [1, 0.95, 0.85] }
    ];
    let tint = COL[0].rgb;
    const NP = lowPower ? 90 : 240;
    const F = flowDots(NP, 0.13, true);
    const dots = [];
    for (let i = 0; i < NP; i++) dots.push({ ph: Math.random(), a: Math.random() * Math.PI * 2, k: 0.6 + Math.random() * 0.8 });
    R.m.group.add(F.pts);
    const tipY = -1.8;
    return {
        root: R.holder, finishes: COL,
        setFinish: function (i) { tint = COL[i].rgb; },
        update: function (c) {
            const strength = (0.35 + 0.65 * smooth(0.04, 0.4, c.p)) * (1 - c.b);
            const pulse = 0.35 + 0.65 * smooth(-0.2, 0.5, Math.sin(c.t * 7));
            for (let i = 0; i < NP; i++) {
                const d = dots[i];
                const u = (c.t * (0.9 + 0.5 * strength) + d.ph) % 1;
                const r = u * 1.7 * d.k;
                F.pos[i * 3] = Math.cos(d.a) * r;
                F.pos[i * 3 + 1] = tipY - u * 3.4;
                F.pos[i * 3 + 2] = Math.sin(d.a) * r;
                const fade = (1 - u) * pulse * strength;
                F.col[i * 3] = tint[0] * fade;
                F.col[i * 3 + 1] = tint[1] * fade;
                F.col[i * 3 + 2] = tint[2] * fade;
            }
            F.geo.attributes.position.needsUpdate = true;
            F.geo.attributes.color.needsUpdate = true;
            applyParts(R.m, c.b);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(1.0, c.narrow ? 1.6 : 0.2, c.b), 0);
            R.holder.scale.setScalar(lerp(2.1, 1.25, c.b));
            R.holder.rotation.y = lerp(-0.3 + Math.sin(c.t * 0.4) * 0.12, -0.9, c.b);
            R.holder.rotation.x = 0.06;
            const dist = c.narrow ? 17 : 13;
            c.camera.position.set(0, 0, dist - (dist - 5.6) * c.zoom);
            c.camera.lookAt(0, lerp(-0.4, -1.8, c.zoom), 0);
        }
    };
}

// ---------------------------------------------------------- 19. CRANK (starter motor, gear thrown into mesh)
function buildCrankStory(scene) {
    const R = regStory("starter", 1.75);
    scene.add(R.holder);
    const NS = lowPower ? 24 : 54;
    const F = flowDots(NS, 0.1, true);
    const sp = [];
    for (let i = 0; i < NS; i++) sp.push({ ph: Math.random(), a: Math.random() * Math.PI * 2, k: 0.5 + Math.random() });
    R.m.group.add(F.pts);
    let spin = 0;
    return {
        root: R.holder, finishes: FIN,
        setFinish: function (i) { setFin(R.M.steel, i); },
        update: function (c) {
            spin += c.dt * (0.5 + 8 * smooth(0.08, 0.4, c.p) * (1 - c.b));
            const cyc = 0.5 + 0.5 * Math.sin(c.t * 1.6);
            const thrust = (1 - c.b) * smooth(0.04, 0.2, c.p) * cyc * cyc * 0.9;
            R.m.parts.forEach(function (p, i) {
                const e = i === 0 ? Math.max(thrust, c.b) : 0.08 * thrust + c.b;
                p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            R.m.tick(c.dt, spin);
            const hit = smooth(0.6, 0.95, thrust) * (1 - c.b);
            for (let i = 0; i < NS; i++) {
                const d = sp[i];
                const u = (c.t * 1.2 + d.ph) % 1;
                F.pos[i * 3] = 3.3 + Math.cos(d.a) * u * 1.4 * d.k;
                F.pos[i * 3 + 1] = -0.05 + Math.sin(d.a) * u * 1.4 * d.k - u * u * 0.9;
                F.pos[i * 3 + 2] = Math.sin(d.a * 1.7) * u * 0.9;
                const f = (1 - u) * hit;
                F.col[i * 3] = 1.0 * f; F.col[i * 3 + 1] = 0.62 * f; F.col[i * 3 + 2] = 0.2 * f;
            }
            F.geo.attributes.position.needsUpdate = true;
            F.geo.attributes.color.needsUpdate = true;
            R.holder.position.set(lerp(-0.5, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            R.holder.scale.setScalar(lerp(1.75, 1.15, c.b));
            R.holder.rotation.y = lerp(-0.5 + Math.sin(c.t * 0.35) * 0.06, -0.95, c.b);
            R.holder.rotation.x = lerp(0.08, 0.16, c.b);
            const dist = c.narrow ? 18 : 14.5;
            c.camera.position.set(lerp(0, 2, c.zoom), 0, dist - (dist - 6.2) * c.zoom);
            c.camera.lookAt(lerp(0, 2, c.zoom), 0, 0);
        }
    };
}

// ---------------------------------------------------------- 20. CURRENT (alternator, energy around the coil)
function buildCurrent(scene) {
    const R = regStory("alternator", 1.7);
    scene.add(R.holder);
    const COL = [
        { name: "Green", css: "#34e08a", hex: 0x34e08a, rgb: [0.2, 0.88, 0.54] },
        { name: "Blue", css: "#5db7ff", hex: 0x5db7ff, rgb: [0.36, 0.72, 1] },
        { name: "Amber", css: "#ffa63a", hex: 0xffa63a, rgb: [1, 0.65, 0.23] }
    ];
    let tint = COL[0].rgb;
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.035, 8, 80), new THREE.MeshBasicMaterial({ color: COL[0].hex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
    R.m.group.add(glowRing);
    const NP = lowPower ? 40 : 90;
    const F = flowDots(NP, 0.16, true);
    R.m.group.add(F.pts);
    const dots = [];
    for (let i = 0; i < NP; i++) dots.push({ a: (i / NP) * Math.PI * 2, r: 1.33 + (Math.random() - 0.5) * 0.12 });
    let spin = 0;
    return {
        root: R.holder, finishes: COL,
        setFinish: function (i) { tint = COL[i].rgb; glowRing.material.color.setHex(COL[i].hex); },
        update: function (c) {
            const power = (0.25 + 0.75 * smooth(0.04, 0.45, c.p)) * (1 - c.b);
            spin += c.dt * (0.5 + 7 * smooth(0.08, 0.45, c.p) - 6.4 * c.b);
            R.m.tick(c.dt, spin);
            glowRing.material.opacity = 0.15 + 0.5 * power * (0.8 + 0.2 * Math.sin(c.t * 9));
            for (let i = 0; i < NP; i++) {
                const d = dots[i];
                const a = d.a + spin * 0.6;
                F.pos[i * 3] = Math.cos(a) * d.r;
                F.pos[i * 3 + 1] = Math.sin(a) * d.r;
                F.pos[i * 3 + 2] = 0.34;
                const f = (0.4 + 0.6 * Math.sin(a * 3 + c.t * 5) * 0.5 + 0.3) * power;
                F.col[i * 3] = tint[0] * f; F.col[i * 3 + 1] = tint[1] * f; F.col[i * 3 + 2] = tint[2] * f;
            }
            F.geo.attributes.position.needsUpdate = true;
            F.geo.attributes.color.needsUpdate = true;
            applyParts(R.m, c.b);
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0, c.narrow ? 1.5 : 0, c.b), 0);
            R.holder.scale.setScalar(lerp(1.7, 1.1, c.b));
            R.holder.rotation.y = lerp(-0.18 + Math.sin(c.t * 0.4) * 0.05, -0.95, c.b);
            R.holder.rotation.x = lerp(0.08, 0.17, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 0, dist - (dist - 5.6) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 21. TRAVEL (control arm swinging through suspension travel)
function buildTravel(scene) {
    const R = regStory("arm", 1.6);
    const pivot = new THREE.Group();
    pivot.position.x = -1.9 * 1.6;
    pivot.add(R.holder);
    R.holder.position.x = 1.9 * 1.6;
    scene.add(pivot);
    const root = new THREE.Group();
    scene.add(root);
    const sweep = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.5, 48, 1, -0.35, 0.7), new THREE.MeshBasicMaterial({ color: 0xff4d6a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    sweep.rotation.x = -Math.PI / 2;
    sweep.position.set(-1.9 * 1.6, -1.4, 0);
    scene.add(sweep);
    return {
        root: pivot, finishes: FIN,
        setFinish: function (i) { setFin(R.M.darkSteel, i); setFin(R.M.steel, i); },
        update: function (c) {
            const amp = (0.12 + 0.55 * smooth(0.05, 0.4, c.p)) * (1 - c.b);
            pivot.rotation.y = Math.sin(c.t * 1.3) * amp;
            sweep.material.opacity = 0.5 * amp;
            applyParts(R.m, c.b);
            pivot.position.x = lerp(-3.0 - (c.narrow ? 0 : 0), c.narrow ? -3.0 : -5.4, c.b);
            pivot.position.y = lerp(0, c.narrow ? 1.4 : 0, c.b);
            pivot.scale.setScalar(lerp(1, 0.8, c.b));
            sweep.position.x = pivot.position.x;
            R.holder.rotation.y = lerp(0, 0, c.b);
            pivot.rotation.x = lerp(0.1, 0.18, c.b);
            const dist = c.narrow ? 17 : 13.5;
            c.camera.position.set(0, 3.0 * (1 - c.zoom * 0.6), dist - (dist - 6.0) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- 22. REFLECT (side mirror tilting, indicator blinking)
function buildReflect(scene) {
    const R = regStory("mirror", 2.0);
    scene.add(R.holder);
    const SHELL = [
        { name: "Wine", css: "#a71938", hex: 0xa71938 },
        { name: "Pearl", css: "#e9e5dc", hex: 0xe9e5dc },
        { name: "Midnight", css: "#1c2230", hex: 0x1c2230 }
    ];
    const glass = R.m.parts[0].o, frame = R.m.parts[1].o, signal = R.m.parts[2].o, shell = R.m.parts[3].o;
    return {
        root: R.holder, finishes: SHELL,
        setFinish: function (i) { if (shell.material && shell.material.color) shell.material.color.setHex(SHELL[i].hex); },
        update: function (c) {
            const act = (0.2 + 0.8 * smooth(0.04, 0.4, c.p)) * (1 - c.b);
            const tx = Math.sin(c.t * 0.9) * 0.28 * act, ty = Math.sin(c.t * 0.6 + 1) * 0.35 * act;
            glass.rotation.set(tx, ty, 0);
            frame.rotation.set(tx, ty, 0);
            if (signal.material) signal.material.emissiveIntensity = (Math.sin(c.t * 7) > 0 ? 2.6 : 0.15) * (0.3 + 0.7 * act) + 0.1;
            const e = c.b;
            [glass, frame].forEach(function (o, i) {
                const p = R.m.parts[i];
                o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            [2, 3, 4].forEach(function (i) {
                const p = R.m.parts[i];
                p.o.position.set(p.base.x + p.v[0] * e, p.base.y + p.v[1] * e, p.base.z + p.v[2] * e);
            });
            R.holder.position.set(lerp(0, c.narrow ? 0 : -2.4, c.b), lerp(0.2, c.narrow ? 1.4 : 0.1, c.b), 0);
            R.holder.scale.setScalar(lerp(2.0, 1.25, c.b));
            R.holder.rotation.y = lerp(-0.5 + Math.sin(c.t * 0.5) * 0.45, -0.95, c.b);
            R.holder.rotation.x = 0.06;
            const dist = c.narrow ? 17 : 13.2;
            c.camera.position.set(0, 0, dist - (dist - 5.4) * c.zoom);
            c.camera.lookAt(0, 0, 0);
        }
    };
}

// ---------------------------------------------------------- story list
const STORIES = [
    { id: "wheel", anchor: ".av-parts", title: "WHEEL", cap: "THE WHEEL COLLECTION", kicker: "THE SIGNATURE RIM", name: "Forged",
      desc: "A rim that never stops turning. Preview it in silver, gold or wine, then ask us for the real wheels.",
      product: "Forged Wheel Set", build: buildWheel,
      bg: "radial-gradient(70% 80% at 50% 45%, #5a3a2e 0%, #2f1d19 50%, #170e0c 100%)" },
    { id: "lumen", anchor: ".av-parts", title: "LUMEN", cap: "THE LIGHT COLLECTION", kicker: "THE SIGNATURE BEAM", name: "Lumen",
      desc: "Lights that own the night. Choose white, amber or blue, then ask us for the real headlights.",
      product: "Lumen LED Headlight", build: buildLumen,
      bg: "radial-gradient(70% 80% at 50% 50%, #26141a 0%, #120a0d 55%, #07040a 100%)" },
    { id: "turbo", anchor: ".av-parts", title: "TURBO", cap: "THE BOOST COLLECTION", kicker: "THE SIGNATURE BOOST", name: "Boost",
      desc: "Dive into the blades. A turbine that spins faster the further you go. Choose a finish and ask for the real part.",
      product: "Turbocharger", build: buildTurbo,
      bg: "radial-gradient(70% 80% at 50% 45%, #6a3a1a 0%, #32190d 50%, #170d09 100%)" },
    { id: "piston", anchor: ".av-vehicles", title: "PISTON", cap: "THE POWER COLLECTION", kicker: "THE SIGNATURE ENGINE", name: "Power",
      desc: "Four pistons in perfect rhythm. Watch the engine open up, then ask us for the parts you need.",
      product: "Piston Set", build: buildPiston,
      bg: "radial-gradient(70% 80% at 50% 45%, #6a1a2c 0%, #34101a 50%, #170b0f 100%)" },
    { id: "rotor", anchor: ".av-vehicles", title: "ROTOR", cap: "THE HEAT COLLECTION", kicker: "THE SIGNATURE STOP", name: "Heat",
      desc: "A brake disc that glows red-hot under load. Choose a caliper colour, then ask us for the real brakes.",
      product: "Performance Brake Kit", build: buildRotor,
      bg: "radial-gradient(70% 80% at 50% 45%, #5a1a10 0%, #2a0f0b 50%, #120807 100%)" },
    { id: "spring", anchor: ".home-about", title: "SPRING", cap: "THE RIDE COLLECTION", kicker: "THE SIGNATURE RIDE", name: "Rebound",
      desc: "A coil spring that soaks up every bump. Pick a colour, then ask us for the real suspension.",
      product: "Coil Spring Kit", build: buildSpring,
      bg: "radial-gradient(70% 80% at 50% 45%, #4a2a2a 0%, #271616 50%, #130b0b 100%)" },
    { id: "torque", anchor: ".home-about", title: "TORQUE", cap: "THE DRIVE COLLECTION", kicker: "THE SIGNATURE GEARS", name: "Torque",
      desc: "Gears that mesh in perfect time. Preview the finish, then ask us for the real gear set.",
      product: "Gear Set", build: buildTorque,
      bg: "radial-gradient(70% 80% at 50% 45%, #3f3a2e 0%, #221f19 50%, #100e0b 100%)" },
    { id: "volt", anchor: ".av-contact", title: "VOLT", cap: "THE SPARK COLLECTION", kicker: "THE SIGNATURE SPARK", name: "Volt",
      desc: "Lightning in the cylinder. Choose the spark colour, then ask us for the real spark plugs.",
      product: "Iridium Spark Plug Set", build: buildVolt,
      bg: "radial-gradient(70% 80% at 50% 45%, #1a2540 0%, #0d1224 50%, #05070f 100%)" },
    { id: "steer", anchor: ".av-contact", title: "STEER", cap: "THE CONTROL COLLECTION", kicker: "THE SIGNATURE GRIP", name: "Grip",
      desc: "A steering wheel that turns as you scroll. Pick the leather, then ask us for the real wheel.",
      product: "Sport Steering Wheel", build: buildSteer,
      bg: "radial-gradient(70% 80% at 50% 45%, #4a342a 0%, #261a15 50%, #120c09 100%)" },
    { id: "orbit", anchor: ".av-contact", title: "ORBIT", cap: "THE SMOOTH COLLECTION", kicker: "THE SIGNATURE ROLL", name: "Orbit",
      desc: "Steel balls in perfect orbit. Choose a finish, then ask us for the real wheel bearings.",
      product: "Wheel Bearing Kit", build: buildOrbit,
      bg: "radial-gradient(70% 80% at 50% 45%, #2e3238 0%, #181b1f 50%, #0a0c0e 100%)" },
    { id: "gauge", anchor: ".home-about", title: "REDLINE", cap: "THE DASH COLLECTION", kicker: "THE SIGNATURE RPM", name: "Redline",
      desc: "Push it all the way to the red. Pick the needle colour, then ask us for the real gauges.",
      product: "Sport Rev Gauge", build: buildGauge,
      bg: "radial-gradient(70% 80% at 50% 45%, #3a0f16 0%, #1d0a0e 50%, #0b0507 100%)" },
    { id: "clutch", anchor: ".av-vehicles", title: "ENGAGE", cap: "THE DRIVE COLLECTION", kicker: "THE SIGNATURE GRIP", name: "Engage",
      desc: "Open, close, engage. See how the plates work together, then ask us for the real clutch kit.",
      product: "Performance Clutch Kit", build: buildEngage,
      bg: "radial-gradient(70% 80% at 50% 45%, #3a3a2e 0%, #1e1e17 50%, #0d0d0a 100%)" },
    { id: "exhaust", anchor: ".av-contact", title: "BLAZE", cap: "THE SOUND COLLECTION", kicker: "THE SIGNATURE ROAR", name: "Blaze",
      desc: "Flames on every downshift. Pick the flame colour, then ask us for the real exhaust.",
      product: "Dual Exhaust System", build: buildExhaust,
      bg: "radial-gradient(70% 80% at 50% 50%, #3a1a0a 0%, #1c0d06 50%, #0a0503 100%)" },
    { id: "charge", anchor: ".av-contact", title: "CHARGE", cap: "THE POWER COLLECTION", kicker: "THE SIGNATURE CHARGE", name: "Charge",
      desc: "Watch the battery fill with power. Pick a glow colour, then ask us for the real battery.",
      product: "High-Power Battery", build: buildCharge,
      bg: "radial-gradient(70% 80% at 50% 45%, #0f2a22 0%, #08171a 50%, #04090c 100%)" },
    { id: "flow", anchor: ".home-cta", title: "FLOW", cap: "THE COOLING COLLECTION", kicker: "THE SIGNATURE COOL", name: "Flow",
      desc: "Hot coolant in, cool coolant out. Pick a finish, then ask us for the real radiator.",
      product: "Performance Radiator", build: buildFlow,
      bg: "radial-gradient(70% 80% at 50% 45%, #2a1a3a 0%, #130d1e 50%, #07050c 100%)" },
    { id: "breathe", anchor: ".home-cta", title: "BREATHE", cap: "THE AIR COLLECTION", kicker: "THE SIGNATURE FLOW", name: "Breathe",
      desc: "Dirty air stops here, clean air goes through. Pick a finish, then ask us for the real air filter.",
      product: "High-Flow Air Filter", build: buildBreathe,
      bg: "radial-gradient(70% 80% at 50% 45%, #1e2a3a 0%, #0f161e 50%, #06090d 100%)" },
    { id: "pulse", anchor: ".home-about", title: "PULSE", cap: "THE SPARK COLLECTION", kicker: "THE SIGNATURE PULSE", name: "Pulse",
      desc: "Every spark starts with a pulse. Choose a colour, then ask us for the real ignition coils.",
      product: "Ignition Coil Set", build: buildPulse,
      bg: "radial-gradient(70% 80% at 50% 45%, #1a2a4a 0%, #0d1526 50%, #05080f 100%)" },
    { id: "spray", anchor: ".home-about", title: "SPRAY", cap: "THE FUEL COLLECTION", kicker: "THE SIGNATURE MIST", name: "Mist",
      desc: "A perfect cone of fuel, thousands of times a minute. Pick a tint, then ask us for the real injectors.",
      product: "Fuel Injector Set", build: buildSpray,
      bg: "radial-gradient(70% 80% at 50% 45%, #3a2a10 0%, #1c150a 50%, #0a0804 100%)" },
    { id: "crank", anchor: ".av-vehicles", title: "CRANK", cap: "THE START COLLECTION", kicker: "THE SIGNATURE START", name: "Crank",
      desc: "One turn of the key and the gear slams into mesh. Pick a finish, then ask us for the real starter.",
      product: "Starter Motor", build: buildCrankStory,
      bg: "radial-gradient(70% 80% at 50% 45%, #3a2218 0%, #1c110c 50%, #0a0605 100%)" },
    { id: "current", anchor: ".home-cta", title: "CURRENT", cap: "THE ENERGY COLLECTION", kicker: "THE SIGNATURE CURRENT", name: "Current",
      desc: "Watch the energy run around the coil. Choose a glow, then ask us for the real alternator.",
      product: "Alternator", build: buildCurrent,
      bg: "radial-gradient(70% 80% at 50% 45%, #0f2a1c 0%, #08160f 50%, #030a06 100%)" },
    { id: "travel", anchor: ".home-cta", title: "TRAVEL", cap: "THE HANDLING COLLECTION", kicker: "THE SIGNATURE TRAVEL", name: "Travel",
      desc: "Up and down over every bump. See the arm swing, then ask us for real control arms.",
      product: "Control Arm Kit", build: buildTravel,
      bg: "radial-gradient(70% 80% at 50% 45%, #2e2a3a 0%, #17151e 50%, #09080c 100%)" },
    { id: "reflect", anchor: ".av-contact", title: "REFLECT", cap: "THE VISION COLLECTION", kicker: "THE SIGNATURE VIEW", name: "Reflect",
      desc: "A mirror that tilts and blinks. Pick a shell colour, then ask us for the real side mirrors.",
      product: "Side Mirror", build: buildReflect,
      bg: "radial-gradient(70% 80% at 50% 45%, #3a1a2a 0%, #1d0d15 50%, #0a0508 100%)" }
];

// ---------------------------------------------------------- page layout
const CSS = `
.av-st { position: relative; height: 340vh; background: #170e0c; color: #F1E3CB; }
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
    .av-st { height: 320vh; }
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
    const anchor = document.querySelector(cfg.anchor || ".av-parts") || document.querySelector(".av-parts");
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
        applyFinish(st, st.fin || 0);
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

function disposeStory(s) {
    try {
        s.scene.traverse(function (o) {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
                    ["map", "normalMap", "emissiveMap", "roughnessMap"].forEach(function (k) { if (m[k]) m[k].dispose(); });
                    m.dispose();
                });
            }
        });
    } catch (e) { /* nothing to free */ }
    s.scene = null;
    s.camera = null;
    s.obj = null;
    s.built = false;
}
let lastSweep = 0;
function sweepMemory(now) {
    if (now - lastSweep < 2500) return;
    lastSweep = now;
    states.forEach(function (s) {
        if (!s.built || s.failed || s.visible) return;
        const r = s.sec.getBoundingClientRect();
        if (r.bottom < -window.innerHeight * 3 || r.top > window.innerHeight * 4) disposeStory(s);
    });
}

let last = 0;
const clock = new THREE.Clock();
function frame(now) {
    requestAnimationFrame(frame);
    sweepMemory(now);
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

function addIndex() {
    const st = document.createElement("style");
    st.textContent = `
.av-st-index { position: fixed; right: 14px; top: calc(var(--av-header, 80px) + 10px); z-index: 90; font-family: Arial, Helvetica, sans-serif; }
.av-st-index button { background: #4A3428; color: #F1E3CB; border: 0; border-radius: 999px; padding: 9px 16px; font-size: 11px; font-weight: 900; letter-spacing: 1.4px; cursor: pointer; box-shadow: 0 8px 22px rgba(0,0,0,.25); }
.av-st-index button:hover { background: #A71938; }
.av-st-index-list { margin-top: 8px; width: 210px; max-height: 60vh; overflow-y: auto; background: #F1E3CB; border: 1px solid rgba(74,52,40,.2); border-radius: 12px; padding: 8px; box-shadow: 0 16px 40px rgba(0,0,0,.3); }
.av-st-index-list[hidden] { display: none; }
.av-st-index-list a { display: block; padding: 8px 12px; border-radius: 8px; color: #4A3428; font-size: 12px; font-weight: 800; letter-spacing: 1.2px; text-decoration: none; }
.av-st-index-list a:hover { background: #E8D5B3; color: #A71938; }
.av-st-index-list .av-st-sep { padding: 6px 12px 2px; font-size: 10px; letter-spacing: 2px; color: #A71938; font-weight: 900; }
@media (max-width: 800px) { .av-st-index { right: 8px; } .av-st-index button { padding: 8px 12px; font-size: 10px; } }
`;
    document.head.appendChild(st);
    const box = document.createElement("div");
    box.className = "av-st-index";
    box.style.display = "none";
    box.innerHTML = '<button type="button" aria-expanded="false" aria-controls="avStIdx">3D STORIES</button>' +
        '<div class="av-st-index-list" id="avStIdx" hidden>' +
        '<a href="#serpentine">SERPENTINE</a>' +
        STORIES.map(function (c) { return '<a href="#story-' + c.id + '">' + c.title + '</a>'; }).join("") +
        '<div class="av-st-sep">SHOP</div><a href="#parts">PARTS</a><a href="#vehicles">VEHICLES</a><a href="#contact">CONTACT</a></div>';
    document.body.appendChild(box);
    const btn = box.querySelector("button"), list = box.querySelector(".av-st-index-list");
    btn.addEventListener("click", function () {
        const open = list.hasAttribute("hidden");
        if (open) list.removeAttribute("hidden"); else list.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    list.addEventListener("click", function () { list.setAttribute("hidden", ""); btn.setAttribute("aria-expanded", "false"); });
    window.addEventListener("scroll", function () { box.style.display = window.scrollY > 500 ? "block" : "none"; }, { passive: true });
}

function start() {
    if (!webglOK()) return;
    try {
        addFont();
        const st = document.createElement("style");
        st.textContent = CSS;
        document.head.appendChild(st);
        STORIES.forEach(function (cfg) { states.push(setupStory(cfg)); });
        addIndex();
        requestAnimationFrame(frame);
    } catch (err) {
        console.error("AUTOVEX stories failed to start:", err);
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
