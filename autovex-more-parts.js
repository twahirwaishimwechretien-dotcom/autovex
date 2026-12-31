// ==========================================================
// AUTOVEX - MORE 3D PARTS (batch 2) + the full parts list
// filter (oil / fuel), airfilter, clutch, headlight, arm (control arm),
// joint (ball joint / tie rod end), bearing, coil, sensor (O2 / MAF)
// Same format as autovex-parts.js: { group, parts[], size, floor, tick }
// ALL_PARTS is the one list used by the product cards and the viewer.
// ==========================================================

import * as THREE from "three";
import { PARTS } from "./autovex-parts.js";
import { buildFuelPump } from "./autovex-extra-parts.js";

// ---------- helpers ----------
function mats(M) {
    return {
        plastic: new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.55, metalness: 0.1 }),
        glass: new THREE.MeshPhysicalMaterial({
            color: 0xffffff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.24,
            clearcoat: 1, envMapIntensity: 1.2, depthWrite: false
        }),
        glow: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1dc, emissiveIntensity: 2.2, roughness: 0.4 }),
        brass: new THREE.MeshPhysicalMaterial({ color: 0xb58a48, metalness: 0.85, roughness: 0.25, envMapIntensity: 1.1 })
    };
}

function cyl(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 32), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
}

// flat ring / disc with optional round holes, facing the camera (axis = Z)
function ringMesh(rOut, rIn, depth, mat, curveSeg, holes) {
    const s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    if (rIn > 0) {
        const h = new THREE.Path();
        h.absarc(0, 0, rIn, 0, Math.PI * 2, true);
        s.holes.push(h);
    }
    (holes || []).forEach(function (hd) {
        for (let i = 0; i < hd.n; i++) {
            const a = (i / hd.n) * Math.PI * 2;
            const p = new THREE.Path();
            p.absarc(Math.cos(a) * hd.ringR, Math.sin(a) * hd.ringR, hd.r, 0, Math.PI * 2, true);
            s.holes.push(p);
        }
    });
    const geo = new THREE.ExtrudeGeometry(s, {
        depth: depth, bevelEnabled: true, bevelThickness: Math.min(0.03, depth * 0.25),
        bevelSize: 0.03, bevelSegments: 2, curveSegments: curveSeg || 40
    });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, mat);
}

function roundedRectGeo(w, h, r, depth) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const geo = new THREE.ExtrudeGeometry(s, {
        depth: depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04,
        bevelSegments: 2, curveSegments: 8
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
}

function rod(a, b, r, mat, seg) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg || 14), mat);
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return m;
}

function canvasTex(w, h, draw, rx, ry) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

// ---------- 1. oil / fuel filter ----------
export function buildFilter(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 44;
    const X = mats(M);
    const g = new THREE.Group();

    const can = new THREE.Group();
    cyl(can, 0.95, 0.95, 2.4, M.red, 0, 0, 0, seg);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, seg, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.red);
    dome.scale.y = 0.32;
    dome.position.y = 1.2;
    can.add(dome);
    cyl(can, 1.03, 1.03, 0.14, M.steel, 0, -1.2, 0, seg);
    [0.55, 0.0, -0.55].forEach(function (y) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.035, 8, seg), M.darkSteel);
        r.rotation.x = Math.PI / 2;
        r.position.y = y;
        can.add(r);
    });
    g.add(can);

    const baseGeo = new THREE.Shape();
    baseGeo.absarc(0, 0, 0.98, 0, Math.PI * 2, false);
    const c0 = new THREE.Path();
    c0.absarc(0, 0, 0.36, 0, Math.PI * 2, true);
    baseGeo.holes.push(c0);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Path();
        p.absarc(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0.1, 0, Math.PI * 2, true);
        baseGeo.holes.push(p);
    }
    const bGeo = new THREE.ExtrudeGeometry(baseGeo, { depth: 0.16, bevelEnabled: false, curveSegments: seg });
    bGeo.rotateX(Math.PI / 2);
    const basePlate = new THREE.Mesh(bGeo, M.darkSteel);
    basePlate.position.y = -1.22;
    g.add(basePlate);

    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 10, seg), M.pad);
    gasket.rotation.x = Math.PI / 2;
    gasket.position.y = -1.4;
    g.add(gasket);

    const nipple = cyl(g, 0.3, 0.3, 0.45, M.bright, 0, -1.3, 0, 24);

    const parts = [
        { o: can, v: [0, 0.8, 0] },
        { o: basePlate, v: [0, -0.7, 0] },
        { o: gasket, v: [0, -1.3, 0] },
        { o: nipple, v: [0, -2.0, 0] }
    ];
    return { group: g, parts: parts, size: 1.05, floor: -2.2, tick: function () {} };
}

// ---------- 2. air filter (panel) ----------
export function buildAirFilter(M, opts) {
    const X = mats(M);
    const g = new THREE.Group();

    const pleats = canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = "#E8D5B3";
        c.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 16) {
            c.fillStyle = "#c9b48c";
            c.fillRect(x, 0, 8, h);
            c.fillStyle = "rgba(74,52,40,0.35)";
            c.fillRect(x, 0, 2, h);
        }
    }, 3, 1);

    const media = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, 2.1, 0.4),
        new THREE.MeshStandardMaterial({ map: pleats, roughness: 0.9, metalness: 0 })
    );
    g.add(media);

    const fs = new THREE.Shape();
    fs.moveTo(-1.6, -1.2); fs.lineTo(1.6, -1.2); fs.lineTo(1.6, 1.2); fs.lineTo(-1.6, 1.2); fs.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-1.45, -1.05); hole.lineTo(-1.45, 1.05); hole.lineTo(1.45, 1.05); hole.lineTo(1.45, -1.05); hole.closePath();
    fs.holes.push(hole);
    const frameGeo = new THREE.ExtrudeGeometry(fs, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    frameGeo.translate(0, 0, -0.25);
    const frame = new THREE.Mesh(frameGeo, X.plastic);
    g.add(frame);

    const meshTex = canvasTex(128, 128, function (c, w, h) {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = "rgba(74,52,40,0.85)";
        c.lineWidth = 3;
        for (let i = 0; i <= w; i += 16) {
            c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke();
            c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke();
        }
    }, 6, 4);
    const grille = new THREE.Mesh(
        new THREE.PlaneGeometry(2.9, 2.1),
        new THREE.MeshBasicMaterial({ map: meshTex, transparent: true, side: THREE.DoubleSide })
    );
    grille.position.z = 0.28;
    g.add(grille);

    const parts = [
        { o: media, v: [0, 0, 1.0] },
        { o: frame, v: [0, 0, -1.2] },
        { o: grille, v: [0, 0, 2.4] }
    ];
    return { group: g, parts: parts, size: 1.15, floor: -1.7, tick: function () {} };
}

// ---------- 3. clutch kit ----------
export function buildClutch(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 32 : 60;
    const g = new THREE.Group();

    // pressure plate cover + diaphragm spring
    const cover = new THREE.Group();
    cover.add(ringMesh(1.95, 1.15, 0.3, M.steel, seg, [{ n: 6, ringR: 1.55, r: 0.09 }]));
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.2, 0.22, seg, 1, true), M.bright);
    cone.rotation.x = Math.PI / 2;
    cone.material = M.bright.clone();
    cone.material.side = THREE.DoubleSide;
    cover.add(cone);
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.05), M.bright);
        f.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.12);
        f.rotation.z = a - Math.PI / 2;
        cover.add(f);
    }
    cover.position.z = 0.55;
    g.add(cover);

    // friction disc with hub and springs
    const disc = new THREE.Group();
    disc.add(ringMesh(1.85, 0.95, 0.12, M.pad, seg));
    disc.add(ringMesh(1.1, 0.28, 0.22, M.darkSteel, seg, [{ n: 6, ringR: 0.78, r: 0.1 }]));
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.26;
        const sp = cyl(disc, 0.07, 0.07, 0.34, M.bright, Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0, 10);
        sp.rotation.x = Math.PI / 2;
    }
    g.add(disc);

    // pressure plate
    const plate = ringMesh(1.75, 0.95, 0.2, M.darkSteel, seg);
    plate.position.z = -0.55;
    g.add(plate);

    const parts = [
        { o: cover, v: [0, 0, 1.7] },
        { o: disc, v: [0, 0, 0] },
        { o: plate, v: [0, 0, -1.7] }
    ];
    return { group: g, parts: parts, size: 1.0, floor: -2.3, tick: function (dt, spin) { disc.rotation.z = spin * 0.4; } };
}

// ---------- 4. headlight ----------
export function buildHeadlight(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const X = mats(M);
    const g = new THREE.Group();

    const housing = new THREE.Mesh(roundedRectGeo(3.6, 1.6, 0.4, 0.5), X.plastic);
    housing.position.z = -0.1;
    g.add(housing);

    // two projector units
    function projector(x) {
        const p = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.LatheGeometry([
            new THREE.Vector2(0.12, 0), new THREE.Vector2(0.3, 0.12), new THREE.Vector2(0.5, 0.35), new THREE.Vector2(0.56, 0.5)
        ], seg), M.bright.clone());
        bowl.material.side = THREE.DoubleSide;
        bowl.rotation.x = Math.PI / 2;
        p.add(bowl);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 10, seg), M.steel);
        ring.position.z = 0.5;
        p.add(ring);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.5, seg, 12, 0, Math.PI * 2, 0, Math.PI / 2), X.glass);
        lens.rotation.x = Math.PI / 2;
        lens.scale.z = 0.7;
        lens.position.z = 0.5;
        p.add(lens);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.1), X.glow);
        led.position.z = 0.08;
        p.add(led);
        p.position.set(x, -0.1, 0.2);
        return p;
    }
    const projL = projector(-0.85);
    const projR = projector(0.85);
    g.add(projL, projR);

    // daytime running light strip
    const drl = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.09, 0.1), X.glow);
    drl.position.set(0, 0.55, 0.38);
    g.add(drl);

    const lensCover = new THREE.Mesh(roundedRectGeo(3.6, 1.6, 0.4, 0.06), X.glass);
    lensCover.position.z = 0.95;
    g.add(lensCover);

    const parts = [
        { o: lensCover, v: [0, 0, 1.8] },
        { o: drl, v: [0, 0.9, 1.0] },
        { o: projL, v: [-0.9, -0.2, 1.0] },
        { o: projR, v: [0.9, -0.2, 1.0] },
        { o: housing, v: [0, 0, -1.2] }
    ];
    return { group: g, parts: parts, size: 1.05, floor: -1.6, tick: function () {} };
}

// ---------- 5. control arm ----------
export function buildControlArm(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 14 : 24;
    const g = new THREE.Group();

    const V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    const arm = new THREE.Group();
    arm.add(rod(V(-1.9, 0.95, 0), V(1.7, 0.0, 0), 0.17, M.darkSteel, seg));
    arm.add(rod(V(-1.9, -0.95, 0), V(1.7, 0.0, 0), 0.17, M.darkSteel, seg));
    arm.add(rod(V(-1.9, 0.95, 0), V(-1.9, -0.95, 0), 0.15, M.darkSteel, seg));
    [V(-1.9, 0.95, 0), V(-1.9, -0.95, 0), V(1.7, 0, 0)].forEach(function (p) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), M.darkSteel);
        s.position.copy(p);
        arm.add(s);
    });
    g.add(arm);

    function bushing(y) {
        const b = new THREE.Group();
        const sleeve = cyl(b, 0.42, 0.42, 0.6, M.steel, 0, 0, 0, seg);
        sleeve.rotation.x = Math.PI / 2;
        const rub = cyl(b, 0.3, 0.3, 0.7, M.pad, 0, 0, 0, seg);
        rub.rotation.x = Math.PI / 2;
        const core = cyl(b, 0.14, 0.14, 0.8, M.bright, 0, 0, 0, 12);
        core.rotation.x = Math.PI / 2;
        b.position.set(-1.9, y, 0);
        return b;
    }
    const bushA = bushing(0.95);
    const bushB = bushing(-0.95);
    g.add(bushA, bushB);

    const joint = new THREE.Group();
    const housing = cyl(joint, 0.34, 0.34, 0.6, M.steel, 0, 0, 0, seg);
    housing.rotation.x = Math.PI / 2;
    cyl(joint, 0.14, 0.1, 1.0, M.bright, 0, 0.55, 0, 16);
    cyl(joint, 0.2, 0.2, 0.18, M.bright, 0, 1.0, 0, 6);
    joint.position.set(1.7, 0, 0);
    g.add(joint);

    const parts = [
        { o: arm, v: [0, 0, 0] },
        { o: bushA, v: [-1.0, 1.0, 1.2] },
        { o: bushB, v: [-1.0, -1.0, 1.2] },
        { o: joint, v: [1.4, 0.3, 1.4] }
    ];
    return { group: g, parts: parts, size: 1.0, floor: -1.9, tick: function () {} };
}

// ---------- 6. ball joint / tie rod end ----------
export function buildJoint(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const g = new THREE.Group();

    const housing = new THREE.Group();
    housing.add(new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.0, -0.55), new THREE.Vector2(0.55, -0.5), new THREE.Vector2(0.62, -0.2),
        new THREE.Vector2(0.58, 0.25), new THREE.Vector2(0.45, 0.45), new THREE.Vector2(0.32, 0.45)
    ], seg), (function () { const m = M.steel.clone(); m.side = THREE.DoubleSide; return m; })()));
    cyl(housing, 0.1, 0.1, 0.3, M.bright, 0.62, -0.1, 0, 10).rotation.z = Math.PI / 2;   // grease nipple
    g.add(housing);

    const stud = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.38, seg, 16), M.bright);
    ball.position.y = 0.22;
    stud.add(ball);
    cyl(stud, 0.17, 0.12, 1.25, M.bright, 0, 0.95, 0, seg);
    for (let i = 0; i < 5; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.15 - i * 0.004, 0.02, 6, 16), M.steel);
        t.rotation.x = Math.PI / 2;
        t.position.y = 1.2 + i * 0.1;
        stud.add(t);
    }
    g.add(stud);

    const boot = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.5, 0.45), new THREE.Vector2(0.42, 0.6), new THREE.Vector2(0.5, 0.75),
        new THREE.Vector2(0.38, 0.9), new THREE.Vector2(0.28, 1.05), new THREE.Vector2(0.2, 1.1)
    ], seg), (function () { const m = M.pad.clone(); m.side = THREE.DoubleSide; return m; })());
    g.add(boot);

    const nut = cyl(g, 0.26, 0.26, 0.22, M.steel, 0, 1.85, 0, 6);

    const shank = new THREE.Group();
    cyl(shank, 0.22, 0.22, 1.5, M.darkSteel, 0, -1.3, 0, seg);
    for (let i = 0; i < 8; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.02, 6, 20), M.steel);
        t.rotation.x = Math.PI / 2;
        t.position.y = -0.8 - i * 0.18;
        shank.add(t);
    }
    g.add(shank);

    g.position.y = 0.1;
    const parts = [
        { o: nut, v: [0, 1.5, 0] },
        { o: stud, v: [0, 1.0, 0] },
        { o: boot, v: [0.9, 0.5, 0.4] },
        { o: housing, v: [0, 0, 0] },
        { o: shank, v: [0, -1.2, 0] }
    ];
    return { group: g, parts: parts, size: 1.15, floor: -2.4, tick: function () {} };
}

// ---------- 7. wheel bearing ----------
export function buildBearing(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 32 : 56;
    const X = mats(M);
    const g = new THREE.Group();

    const outer = ringMesh(2.0, 1.62, 0.6, M.steel, seg);
    g.add(outer);
    const inner = ringMesh(1.25, 0.72, 0.66, M.bright, seg, [{ n: 5, ringR: 0.98, r: 0.07 }]);
    g.add(inner);

    const balls = new THREE.Group();
    const bGeo = new THREE.SphereGeometry(0.22, 18, 14);
    const n = lowPower ? 10 : 14;
    [-0.16, 0.16].forEach(function (z) {
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + (z > 0 ? Math.PI / n : 0);
            const b = new THREE.Mesh(bGeo, M.bright);
            b.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, z);
            balls.add(b);
        }
    });
    g.add(balls);

    const sealF = ringMesh(1.64, 1.27, 0.06, M.pad, seg);
    sealF.position.z = 0.34;
    const sealB = ringMesh(1.64, 1.27, 0.06, M.pad, seg);
    sealB.position.z = -0.34;
    g.add(sealF, sealB);

    const parts = [
        { o: outer, v: [0, 0, -1.5] },
        { o: balls, v: [0, 0, 0] },
        { o: inner, v: [0, 0, 1.5] },
        { o: sealF, v: [0, 0, 2.7] },
        { o: sealB, v: [0, 0, -2.7] }
    ];
    return { group: g, parts: parts, size: 1.0, floor: -2.4, tick: function (dt, spin) { inner.rotation.z = spin * 0.8; balls.rotation.z = spin * 0.4; } };
}

// ---------- 8. ignition coil ----------
export function buildCoil(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const X = mats(M);
    const g = new THREE.Group();

    const body = new THREE.Group();
    cyl(body, 0.55, 0.55, 2.0, X.plastic, 0, 0.2, 0, seg);
    cyl(body, 0.57, 0.57, 0.3, M.red, 0, 0.6, 0, seg);
    for (let i = 0; i < 5; i++) {
        const f = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 8, seg), M.darkSteel);
        f.rotation.x = Math.PI / 2;
        f.position.y = -0.4 - i * 0.14;
        body.add(f);
    }
    cyl(body, 0.32, 0.4, 0.5, X.plastic, 0, 1.45, 0, seg);
    g.add(body);

    const connector = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.55), X.plastic);
    cb.position.set(0.8, 1.2, 0);
    connector.add(cb);
    for (let i = 0; i < 3; i++) {
        cyl(connector, 0.05, 0.05, 0.3, X.brass, 1.25, 1.05 + i * 0.15, 0, 10).rotation.z = Math.PI / 2;
    }
    g.add(connector);

    const boot = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.5, -1.0), new THREE.Vector2(0.45, -1.25), new THREE.Vector2(0.36, -1.6),
        new THREE.Vector2(0.3, -2.0), new THREE.Vector2(0.28, -2.2)
    ], seg), (function () { const m = M.pad.clone(); m.side = THREE.DoubleSide; return m; })());
    g.add(boot);

    const pts = [];
    for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        pts.push(new THREE.Vector3(Math.cos(t * 7 * Math.PI * 2) * 0.16, -2.2 - t * 0.55, Math.sin(t * 7 * Math.PI * 2) * 0.16));
    }
    const spring = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.025, 6, false), M.bright);
    g.add(spring);

    g.position.y = 0.3;
    const parts = [
        { o: connector, v: [1.3, 0.8, 0] },
        { o: body, v: [0, 0.4, 0] },
        { o: boot, v: [0, -0.8, 0] },
        { o: spring, v: [0, -1.5, 0] }
    ];
    return { group: g, parts: parts, size: 1.0, floor: -2.6, tick: function () {} };
}

// ---------- 9. oxygen / air-flow sensor ----------
export function buildSensor(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 18 : 32;
    const X = mats(M);
    const g = new THREE.Group();

    const tip = new THREE.Group();
    cyl(tip, 0.26, 0.26, 0.9, M.steel, 0, -1.35, 0, seg);
    for (let i = 0; i < 5; i++) {
        const s = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.025, 6, seg), M.darkSteel);
        s.rotation.x = Math.PI / 2;
        s.position.y = -1.0 - i * 0.16;
        tip.add(s);
    }
    g.add(tip);

    const shell = new THREE.Group();
    cyl(shell, 0.32, 0.32, 0.9, M.darkSteel, 0, -0.55, 0, seg);
    for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.02, 6, seg), M.steel);
        t.rotation.x = Math.PI / 2;
        t.position.y = -0.95 + i * 0.14;
        shell.add(t);
    }
    g.add(shell);

    const nut = cyl(g, 0.55, 0.55, 0.28, M.steel, 0, 0.05, 0, 6);
    const sleeve = cyl(g, 0.24, 0.24, 1.2, M.steel, 0, 0.8, 0, seg);

    const wire = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.4, 0), new THREE.Vector3(0.05, 1.9, 0), new THREE.Vector3(0.4, 2.3, 0),
        new THREE.Vector3(1.0, 2.35, 0), new THREE.Vector3(1.5, 2.0, 0)
    ]);
    wire.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06, 6, false), X.plastic));
    const plug = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), X.plastic);
    plug.position.set(1.65, 1.9, 0);
    wire.add(plug);
    g.add(wire);

    g.position.y = -0.3;
    const parts = [
        { o: wire, v: [1.2, 0.6, 0] },
        { o: sleeve, v: [0, 0.9, 0] },
        { o: nut, v: [1.4, 0.2, 0.6] },
        { o: shell, v: [0, -0.5, 0] },
        { o: tip, v: [0, -1.2, 0] }
    ];
    return { group: g, parts: parts, size: 1.0, floor: -2.3, tick: function () {} };
}

// ---------- the full list ----------
export const ALL_PARTS = Object.assign({}, PARTS, {
    fuel: buildFuelPump,
    filter: buildFilter,
    airfilter: buildAirFilter,
    clutch: buildClutch,
    headlight: buildHeadlight,
    arm: buildControlArm,
    joint: buildJoint,
    bearing: buildBearing,
    coil: buildCoil,
    sensor: buildSensor
});
