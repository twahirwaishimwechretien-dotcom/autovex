// ==========================================================
// AUTOVEX - 3D PARTS REGISTRY (complete list)
// Newest batch: swaylink, steeringrack, mirror, starter, alternator
// ALL_PARTS = every 3D part model on the site (cards + viewer use this).
// To add a part later: write one builder here and add it to ALL_PARTS.
// ==========================================================

import * as THREE from "three";
import { ALL_PARTS as PREVIOUS } from "./autovex-parts-final.js";

function plasticMat() {
    return new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.55, metalness: 0.1 });
}
function twoSided(mat) { const m = mat.clone(); m.side = THREE.DoubleSide; return m; }
function cyl(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 32), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
}
function cylX(parent, rt, rb, h, mat, x, y, z, seg) {      // axis along X
    const m = cyl(parent, rt, rb, h, mat, x, y, z, seg);
    m.rotation.z = Math.PI / 2;
    return m;
}
function cylZ(parent, rt, rb, h, mat, x, y, z, seg) {      // axis toward the camera
    const m = cyl(parent, rt, rb, h, mat, x, y, z, seg);
    m.rotation.x = Math.PI / 2;
    return m;
}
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
function gearMesh(n, rOut, rIn, depth, mat, holeR) {
    const s = new THREE.Shape();
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, st = (Math.PI * 2) / n;
        [[0, rIn], [0.2, rOut], [0.55, rOut], [0.75, rIn]].forEach(function (p, k) {
            const x = Math.cos(a + st * p[0]) * p[1], y = Math.sin(a + st * p[0]) * p[1];
            if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
        });
    }
    s.closePath();
    const h = new THREE.Path();
    h.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    s.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 8 });
    geo.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geo, mat);
}
function bootGeo(len, r0, r1, seg) {
    const pts = [];
    const folds = 7;
    for (let i = 0; i <= folds * 2; i++) {
        const t = i / (folds * 2);
        pts.push(new THREE.Vector2((r0 + (r1 - r0) * t) * (i % 2 ? 0.8 : 1.0), t * len));
    }
    const geo = new THREE.LatheGeometry(pts, seg);
    geo.rotateZ(-Math.PI / 2);
    return geo;
}

// ---------- sway bar link ----------
export function buildSwayLink(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 18 : 32;
    const g = new THREE.Group();

    const shaft = cyl(g, 0.12, 0.12, 2.7, M.bright, 0, 0, 0, seg);

    function end(y) {
        const e = new THREE.Group();
        const housing = cylZ(e, 0.38, 0.38, 0.5, M.steel, 0, 0, 0, seg);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), M.bright);
        e.add(ball);
        cylZ(e, 0.12, 0.12, 1.0, M.bright, 0, 0, 0.55, 16);
        const nut = cylZ(e, 0.2, 0.2, 0.2, M.steel, 0, 0, 1.0, 6);
        e.position.y = y;
        return e;
    }
    const endTop = end(1.55);
    const endBottom = end(-1.55);
    g.add(endTop, endBottom);

    const bootT = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.3, 0), new THREE.Vector2(0.4, 0.15), new THREE.Vector2(0.3, 0.3), new THREE.Vector2(0.2, 0.45)
    ], seg), twoSided(M.pad));
    bootT.rotation.z = Math.PI;
    bootT.position.set(0, 1.25, 0);
    const bootB = bootT.clone();
    bootB.rotation.z = 0;
    bootB.position.set(0, -1.25, 0);
    g.add(bootT, bootB);

    [0.8, -0.8].forEach(function (y) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), M.steel);
        t.rotation.x = Math.PI / 2;
        t.position.y = y;
        g.add(t);
    });

    const parts = [
        { o: endTop, v: [0, 1.0, 0.8] },
        { o: bootT, v: [0.9, 0.7, 0] },
        { o: shaft, v: [0, 0, -1.0] },
        { o: bootB, v: [0.9, -0.7, 0] },
        { o: endBottom, v: [0, -1.0, 0.8] }
    ];
    return { group: g, parts: parts, size: 1.15, floor: -2.4, tick: function () {} };
}

// ---------- steering rack ----------
export function buildSteeringRack(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 18 : 32;
    const g = new THREE.Group();

    const housing = new THREE.Group();
    cylX(housing, 0.45, 0.45, 3.2, M.darkSteel, 0, 0, 0, seg);
    for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 6, seg), M.steel);
        r.rotation.y = Math.PI / 2;
        r.position.x = -1.1 + i * 1.1;
        housing.add(r);
    }
    g.add(housing);

    const pinion = new THREE.Group();
    cyl(pinion, 0.4, 0.4, 0.9, M.steel, 0.4, 0.75, 0, seg);
    cyl(pinion, 0.2, 0.2, 0.9, M.bright, 0.4, 1.5, 0, 16);
    for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16), M.darkSteel);
        t.rotation.x = Math.PI / 2;
        t.position.set(0.4, 1.2 + i * 0.1, 0);
        pinion.add(t);
    }
    g.add(pinion);

    const bootL = new THREE.Mesh(bootGeo(1.2, 0.55, 0.22, seg), twoSided(M.pad));
    bootL.position.x = -2.9;
    const bootR = new THREE.Mesh(bootGeo(1.2, 0.22, 0.55, seg), twoSided(M.pad));
    bootR.position.x = 1.7;
    g.add(bootL, bootR);

    function tieRod(side) {
        const t = new THREE.Group();
        cylX(t, 0.12, 0.12, 1.3, M.bright, side * 3.35, 0, 0, 14);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), M.bright);
        ball.position.x = side * 4.0;
        t.add(ball);
        cyl(t, 0.1, 0.1, 0.7, M.steel, side * 4.0, 0.4, 0, 12);
        return t;
    }
    const rodL = tieRod(-1);
    const rodR = tieRod(1);
    g.add(rodL, rodR);

    g.scale.setScalar(0.7);
    const wrap = new THREE.Group();
    wrap.add(g);
    const parts = [
        { o: pinion, v: [0, 1.4, 0] },
        { o: housing, v: [0, 0, -0.8] },
        { o: bootL, v: [-0.9, 0.9, 0.5] },
        { o: bootR, v: [0.9, 0.9, 0.5] },
        { o: rodL, v: [-1.3, 0, 0] },
        { o: rodR, v: [1.3, 0, 0] }
    ];
    return { group: wrap, parts: parts, size: 1.0, floor: -1.7, tick: function () {} };
}

// ---------- side mirror ----------
export function buildMirror(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 44;
    const g = new THREE.Group();
    const plastic = plasticMat();

    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, seg, 24, 0, Math.PI * 2, 0, Math.PI / 2), twoSided(M.red));
    shell.rotation.x = -Math.PI / 2;
    shell.scale.set(1.9, 1.25, 0.95);
    shell.position.z = -0.15;
    g.add(shell);

    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xd8dde2, metalness: 1, roughness: 0.04, envMapIntensity: 1.6 });
    const glass = new THREE.Mesh(new THREE.CircleGeometry(1, seg), glassMat);
    glass.scale.set(1.72, 1.1, 1);
    glass.position.z = 0.08;
    g.add(glass);

    const frame = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, seg), plastic);
    frame.scale.set(1.75, 1.13, 1);
    frame.position.z = 0.08;
    g.add(frame);

    const signal = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1dc, emissiveIntensity: 2 }));
    signal.position.set(0.9, 0.78, 0.0);
    signal.rotation.z = -0.28;
    g.add(signal);

    const arm = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 20), plastic);
    stalk.position.set(0.4, -1.25, -0.5);
    arm.add(stalk);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.9), M.darkSteel);
    base.position.set(0.4, -1.75, -0.5);
    arm.add(base);
    g.add(arm);

    const parts = [
        { o: glass, v: [0, 0, 1.3] },
        { o: frame, v: [0, 0, 1.0] },
        { o: signal, v: [0.6, 0.9, 1.0] },
        { o: shell, v: [0, 0, -0.9] },
        { o: arm, v: [0, -1.0, -0.5] }
    ];
    g.position.y = 0.4;
    return { group: g, parts: parts, size: 0.95, floor: -2.1, tick: function () {} };
}

// ---------- starter motor ----------
export function buildStarter(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const g = new THREE.Group();
    const plastic = plasticMat();

    const motor = new THREE.Group();
    cylX(motor, 0.9, 0.9, 2.3, M.darkSteel, -0.4, 0, 0, seg);
    for (let i = 0; i < 4; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.03, 6, seg), M.steel);
        r.rotation.y = Math.PI / 2;
        r.position.x = -1.1 + i * 0.55;
        motor.add(r);
    }
    g.add(motor);

    const endCap = new THREE.Group();
    cylX(endCap, 0.92, 0.92, 0.32, M.steel, -1.7, 0, 0, seg);
    cylX(endCap, 0.3, 0.3, 0.3, M.bright, -1.95, 0, 0, 16);
    g.add(endCap);

    const solenoid = new THREE.Group();
    cylX(solenoid, 0.42, 0.42, 1.7, M.steel, -0.1, 1.2, 0, seg);
    cylX(solenoid, 0.44, 0.44, 0.3, M.red, 0.45, 1.2, 0, seg);
    [-0.3, 0.1].forEach(function (x) {
        cyl(solenoid, 0.1, 0.1, 0.35, M.bright, x, 1.72, 0, 12);
    });
    cylX(solenoid, 0.12, 0.12, 0.6, M.bright, 1.0, 1.2, 0, 12);
    g.add(solenoid);

    const nose = new THREE.Group();
    cylX(nose, 0.72, 0.82, 0.9, M.steel, 1.2, -0.05, 0, seg);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 1.8), M.steel);
    ear.position.set(1.0, -0.8, 0);
    nose.add(ear);
    g.add(nose);

    const pinion = new THREE.Group();
    cylX(pinion, 0.18, 0.18, 0.9, M.bright, 2.1, -0.05, 0, 16);
    const gear = gearMesh(10, 0.4, 0.3, 0.45, M.bright, 0.1);
    gear.rotation.y = Math.PI / 2;
    gear.position.set(2.5, -0.05, 0);
    pinion.add(gear);
    g.add(pinion);

    g.position.x = -0.4;
    const parts = [
        { o: pinion, v: [1.6, 0, 0] },
        { o: nose, v: [0.9, -0.3, 0] },
        { o: solenoid, v: [0, 1.4, 0.6] },
        { o: motor, v: [-0.7, 0, 0] },
        { o: endCap, v: [-1.8, 0, 0] }
    ];
    return { group: g, parts: parts, size: 0.95, floor: -1.9, tick: function (dt, spin) { gear.rotation.x = spin * 1.5; } };
}

// ---------- alternator ----------
export function buildAlternator(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 28 : 52;
    const g = new THREE.Group();
    const plastic = plasticMat();
    const copper = new THREE.MeshPhysicalMaterial({ color: 0xb06a3a, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.1 });

    const front = new THREE.Group();
    front.add(ringMesh(1.7, 0.3, 0.5, M.steel, seg, [{ n: 8, ringR: 1.2, r: 0.16 }]));
    [-1, 1].forEach(function (sx) {
        const ear = ringMesh(0.4, 0.15, 0.3, M.steel, 20);
        ear.position.set(sx * 1.75, -0.25, 0);
        front.add(ear);
    });
    front.position.z = 0.55;
    g.add(front);

    const stator = new THREE.Group();
    stator.add(ringMesh(1.55, 1.1, 0.5, M.darkSteel, seg));
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.62), copper);
        c.position.set(Math.cos(a) * 1.33, Math.sin(a) * 1.33, 0);
        c.rotation.z = a;
        stator.add(c);
    }
    g.add(stator);

    const rear = new THREE.Group();
    rear.add(ringMesh(1.7, 0.0, 0.5, M.steel, seg, [
        { n: 10, ringR: 1.15, r: 0.15 }, { n: 6, ringR: 0.55, r: 0.12 }
    ]));
    const reg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.5), plastic);
    reg.position.set(0, 1.0, -0.45);
    rear.add(reg);
    cyl(rear, 0.12, 0.12, 0.4, M.red, 0.35, 1.0, -0.8, 14).rotation.x = Math.PI / 2;
    rear.position.z = -0.55;
    g.add(rear);

    const pulley = new THREE.Group();
    pulley.add(ringMesh(1.05, 0.0, 0.5, M.darkSteel, seg));
    for (let i = 0; i < 5; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.022, 6, seg), M.steel);
        t.position.z = -0.17 + i * 0.085;
        pulley.add(t);
    }
    cylZ(pulley, 0.22, 0.22, 0.25, M.bright, 0, 0, 0.3, 6);
    pulley.position.z = 1.3;
    g.add(pulley);

    const parts = [
        { o: pulley, v: [0, 0, 1.9] },
        { o: front, v: [0, 0, 0.9] },
        { o: stator, v: [0, 0, -0.2] },
        { o: rear, v: [0, 0, -1.6] }
    ];
    return { group: g, parts: parts, size: 0.95, floor: -2.1, tick: function (dt, spin) { pulley.rotation.z = spin * 1.2; } };
}


// ---------- mass air flow sensor ----------
export function buildMafSensor(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 40;
    const g = new THREE.Group();
    const plastic = plasticMat();

    const tube = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.2, seg, 1, true), twoSided(plastic));
    wall.rotation.z = Math.PI / 2;
    tube.add(wall);
    [-1.1, 1.1].forEach(function (x) {
        const fl = ringMesh(1.22, 0.96, 0.16, M.steel, seg);
        fl.rotation.y = Math.PI / 2;
        fl.position.x = x;
        tube.add(fl);
    });
    [-1, 1].forEach(function (s) {
        const ear = ringMesh(0.3, 0.11, 0.18, M.steel, 18);
        ear.rotation.y = Math.PI / 2;
        ear.position.set(0, s * 1.25, 0);
        tube.add(ear);
    });
    g.add(tube);

    const screen = ringMesh(0.98, 0.0, 0.1, plastic, seg, [
        { n: 1, ringR: 0, r: 0.14 }, { n: 8, ringR: 0.45, r: 0.13 }, { n: 14, ringR: 0.78, r: 0.11 }
    ]);
    screen.rotation.y = Math.PI / 2;
    screen.position.x = -0.95;
    g.add(screen);

    const probe = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.7), plastic);
    housing.position.y = 1.2;
    probe.add(housing);
    [-0.15, 0.15].forEach(function (z) {
        cyl(probe, 0.035, 0.035, 1.0, M.bright, 0, 0.5, z, 10);
    });
    const element = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 16), M.red);
    element.position.set(0, 0.02, 0);
    probe.add(element);
    g.add(probe);

    const connector = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.6), plastic);
    cb.position.y = 1.75;
    connector.add(cb);
    [-0.27, -0.09, 0.09, 0.27].forEach(function (x) {
        cyl(connector, 0.04, 0.04, 0.3, new THREE.MeshPhysicalMaterial({ color: 0xb58a48, metalness: 0.85, roughness: 0.25 }), x, 1.95, 0, 8);
    });
    g.add(connector);

    const parts = [
        { o: screen, v: [-1.6, 0, 0] },
        { o: tube, v: [0, 0, 0] },
        { o: probe, v: [0, 0.9, 0] },
        { o: connector, v: [0, 1.7, 0] }
    ];
    g.position.y = -0.3;
    return { group: g, parts: parts, size: 0.95, floor: -2.0, tick: function () {} };
}

// ---------- tie rod end ----------
export function buildTieRod(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const g = new THREE.Group();

    const housing = new THREE.Group();
    housing.add(new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.0, -0.5), new THREE.Vector2(0.5, -0.45), new THREE.Vector2(0.58, -0.1),
        new THREE.Vector2(0.52, 0.3), new THREE.Vector2(0.4, 0.45), new THREE.Vector2(0.3, 0.45)
    ], seg), twoSided(M.steel)));
    const neck = cylX(housing, 0.3, 0.3, 0.6, M.steel, -0.65, 0, 0, seg);
    g.add(housing);

    const stud = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, seg, 14), M.bright);
    ball.position.y = 0.22;
    stud.add(ball);
    cyl(stud, 0.15, 0.1, 1.1, M.bright, 0, 0.85, 0, seg);
    cyl(stud, 0.2, 0.2, 0.2, M.steel, 0, 1.55, 0, 6);
    g.add(stud);

    const boot = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.46, 0.4), new THREE.Vector2(0.38, 0.55), new THREE.Vector2(0.44, 0.7),
        new THREE.Vector2(0.3, 0.85), new THREE.Vector2(0.18, 0.95)
    ], seg), twoSided(M.pad));
    g.add(boot);

    const shank = new THREE.Group();
    cylX(shank, 0.22, 0.22, 2.4, M.darkSteel, -2.1, 0, 0, seg);
    for (let i = 0; i < 10; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.02, 6, 20), M.steel);
        t.rotation.y = Math.PI / 2;
        t.position.x = -1.1 - i * 0.2;
        shank.add(t);
    }
    cylX(shank, 0.36, 0.36, 0.5, M.steel, -2.3, 0, 0, 6);      // wrench flats
    g.add(shank);

    const jamNut = cylX(g, 0.34, 0.34, 0.26, M.bright, -1.25, 0, 0, 6);

    g.position.set(1.0, 0, 0);
    const parts = [
        { o: stud, v: [0, 1.3, 0] },
        { o: boot, v: [0.8, 0.7, 0.5] },
        { o: housing, v: [0.4, -0.3, 0] },
        { o: jamNut, v: [-0.3, 0.9, 0] },
        { o: shank, v: [-1.2, 0, 0] }
    ];
    return { group: g, parts: parts, size: 0.9, floor: -1.9, tick: function () {} };
}

export const ALL_PARTS = Object.assign({}, PREVIOUS, {
    swaylink: buildSwayLink,
    steeringrack: buildSteeringRack,
    mirror: buildMirror,
    starter: buildStarter,
    alternator: buildAlternator,
    maf: buildMafSensor,
    tierod: buildTieRod
});
