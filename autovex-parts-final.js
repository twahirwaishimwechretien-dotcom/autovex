// ==========================================================
// AUTOVEX - 3D PARTS, FINAL BATCH + the complete list
// compressor, thermostat, injector, oilpump, axle (CV axle),
// mount (engine mount), gasket (gasket set), steerpump
// ALL_PARTS = every part model on the site (used by cards + viewer).
// ==========================================================

import * as THREE from "three";
import { ALL_PARTS as PREVIOUS } from "./autovex-more-parts.js";

// ---------- helpers ----------
function plasticMat() {
    return new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.55, metalness: 0.1 });
}

function cyl(parent, rt, rb, h, mat, x, y, z, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 32), mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
}

// cylinder whose axis points at the camera (Z)
function cylZ(parent, rt, rb, h, mat, x, y, z, seg) {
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

function twoSided(mat) {
    const m = mat.clone();
    m.side = THREE.DoubleSide;
    return m;
}

function lobePoints(R, amp, n, steps) {
    const pts = [];
    for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = R * (1 + amp * Math.cos(n * a));
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
}

// ---------- 1. A/C compressor ----------
export function buildCompressor(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 44;
    const g = new THREE.Group();

    const body = new THREE.Group();
    cylZ(body, 1.05, 1.05, 1.5, M.steel, 0, 0, -0.2, seg);
    cylZ(body, 0.85, 0.85, 0.5, M.darkSteel, 0, 0, 0.75, seg);
    [-1, 1].forEach(function (sx) {
        const ear = ringMesh(0.38, 0.14, 0.3, M.steel, 20);
        ear.position.set(sx * 1.25, -0.35, -0.5);
        body.add(ear);
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), M.steel);
        web.position.set(sx * 1.05, -0.35, -0.5);
        body.add(web);
    });
    // refrigerant ports on top
    [-0.35, 0.35].forEach(function (x, i) {
        cyl(body, 0.17, 0.17, 0.5, i ? M.red : M.bright, x, 1.2, -0.2, 20);
        cyl(body, 0.22, 0.22, 0.1, M.steel, x, 1.5, -0.2, 20);
    });
    g.add(body);

    const plate = ringMesh(0.98, 0.3, 0.12, M.bright, seg, [{ n: 3, ringR: 0.66, r: 0.1 }]);
    plate.position.z = 1.2;
    g.add(plate);

    const pulley = new THREE.Group();
    pulley.add(ringMesh(1.5, 0.95, 0.45, M.darkSteel, seg));
    for (let i = 0; i < 5; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.025, 6, seg), M.steel);
        t.position.z = -0.17 + i * 0.085;
        pulley.add(t);
    }
    const nut = cylZ(pulley, 0.2, 0.2, 0.2, M.bright, 0, 0, 0.3, 6);
    pulley.position.z = 1.6;
    g.add(pulley);

    const parts = [
        { o: pulley, v: [0, 0, 1.8] },
        { o: plate, v: [0, 0, 0.9] },
        { o: body, v: [0, 0, -0.9] }
    ];
    return { group: g, parts: parts, size: 0.95, floor: -2.1, tick: function (dt, spin) { pulley.rotation.z = spin * 1.2; } };
}

// ---------- 2. thermostat ----------
export function buildThermostat(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 28 : 52;
    const g = new THREE.Group();

    const flange = new THREE.Group();
    flange.add(ringMesh(1.55, 1.15, 0.28, M.steel, seg, [{ n: 3, ringR: 1.35, r: 0.07 }]));
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const ear = ringMesh(0.32, 0.12, 0.28, M.steel, 16);
        ear.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0);
        flange.add(ear);
    }
    flange.position.z = -0.3;
    g.add(flange);

    const valve = new THREE.Group();
    valve.add(ringMesh(1.18, 0.0, 0.1, M.bright, seg, [{ n: 6, ringR: 0.7, r: 0.12 }]));
    cylZ(valve, 0.2, 0.2, 0.4, M.brass || M.steel, 0, 0, 0.2, 20);
    g.add(valve);

    const springPts = [];
    for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        const a = t * 6 * Math.PI * 2;
        springPts.push(new THREE.Vector3(Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.1 - t * 1.0));
    }
    const spring = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 90, 0.045, 6, false), M.darkSteel);
    g.add(spring);

    const wax = new THREE.Group();
    cylZ(wax, 0.32, 0.32, 0.75, new THREE.MeshPhysicalMaterial({ color: 0xb58a48, metalness: 0.85, roughness: 0.25 }), 0, 0, -1.3, 24);
    cylZ(wax, 0.12, 0.12, 0.5, M.bright, 0, 0, -0.75, 16);
    g.add(wax);

    const parts = [
        { o: valve, v: [0, 0, 1.6] },
        { o: flange, v: [0, 0, 0.6] },
        { o: spring, v: [0, 0, -0.5] },
        { o: wax, v: [0, 0, -1.7] }
    ];
    return { group: g, parts: parts, size: 1.15, floor: -2.1, tick: function () {} };
}

// ---------- 3. fuel injector ----------
export function buildInjector(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const g = new THREE.Group();
    const plastic = plasticMat();

    const body = new THREE.Group();
    cyl(body, 0.33, 0.33, 2.0, M.steel, 0, 0, 0, seg);
    cyl(body, 0.36, 0.36, 0.22, M.red, 0, 0.35, 0, seg);
    for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, seg), M.darkSteel);
        r.rotation.x = Math.PI / 2;
        r.position.y = -0.2 - i * 0.14;
        body.add(r);
    }
    g.add(body);

    const connector = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.5), plastic);
    cb.position.set(0.55, 0.95, 0);
    connector.add(cb);
    [-0.1, 0.1].forEach(function (z) {
        const pin = cyl(connector, 0.04, 0.04, 0.3, M.bright, 0.95, 0.95, z, 8);
        pin.rotation.z = Math.PI / 2;
    });
    g.add(connector);

    const inlet = new THREE.Group();
    cyl(inlet, 0.27, 0.27, 0.55, plastic, 0, 1.3, 0, seg);
    cyl(inlet, 0.2, 0.2, 0.2, M.steel, 0, 1.68, 0, seg);
    g.add(inlet);

    const rings = new THREE.Group();
    [-0.9, -1.15].forEach(function (y) {
        const o = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 10, seg), M.pad);
        o.rotation.x = Math.PI / 2;
        o.position.y = y;
        rings.add(o);
    });
    g.add(rings);

    const nozzle = new THREE.Group();
    cyl(nozzle, 0.3, 0.2, 0.5, M.bright, 0, -1.3, 0, seg);
    cyl(nozzle, 0.2, 0.12, 0.3, M.darkSteel, 0, -1.7, 0, seg);
    g.add(nozzle);

    g.position.y = 0.1;
    const parts = [
        { o: inlet, v: [0, 1.2, 0] },
        { o: connector, v: [1.1, 0.9, 0] },
        { o: body, v: [0, 0, 0] },
        { o: rings, v: [0, -0.7, 0] },
        { o: nozzle, v: [0, -1.5, 0] }
    ];
    return { group: g, parts: parts, size: 1.1, floor: -2.4, tick: function () {} };
}

// ---------- 4. oil pump (gerotor) ----------
export function buildOilPump(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 40 : 72;
    const g = new THREE.Group();

    const housing = new THREE.Group();
    housing.add(ringMesh(1.95, 1.62, 0.6, M.steel, seg, [{ n: 3, ringR: 1.8, r: 0.06 }]));
    [[2.0, 0.9], [-2.0, 0.9], [0, -2.0]].forEach(function (p) {
        const ear = ringMesh(0.36, 0.14, 0.45, M.steel, 20);
        ear.position.set(p[0] * 0.85, p[1] * 0.9 - (p[0] === 0 ? 0 : 0.4), 0);
        housing.add(ear);
    });
    housing.position.z = -0.1;
    g.add(housing);

    const outerShape = new THREE.Shape();
    outerShape.absarc(0, 0, 1.58, 0, Math.PI * 2, false);
    const lobeHole = new THREE.Path();
    lobePoints(1.2, 0.09, 7, 56).forEach(function (p, i) {
        if (i === 0) lobeHole.moveTo(p[0], p[1]); else lobeHole.lineTo(p[0], p[1]);
    });
    lobeHole.closePath();
    outerShape.holes.push(lobeHole);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, { depth: 0.5, bevelEnabled: false, curveSegments: seg });
    outerGeo.translate(0, 0, -0.25);
    const outerRotor = new THREE.Mesh(outerGeo, M.darkSteel);
    g.add(outerRotor);

    const innerShape = new THREE.Shape();
    lobePoints(0.78, 0.14, 6, 48).forEach(function (p, i) {
        if (i === 0) innerShape.moveTo(p[0], p[1]); else innerShape.lineTo(p[0], p[1]);
    });
    innerShape.closePath();
    const shaftHole = new THREE.Path();
    shaftHole.absarc(0, 0, 0.22, 0, Math.PI * 2, true);
    innerShape.holes.push(shaftHole);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.5, bevelEnabled: false, curveSegments: 12 });
    innerGeo.translate(0, 0, -0.25);
    const innerRotor = new THREE.Mesh(innerGeo, M.bright);
    g.add(innerRotor);

    const cover = ringMesh(1.95, 0.0, 0.14, M.steel, seg, [
        { n: 6, ringR: 1.78, r: 0.07 }, { n: 1, ringR: 0.0, r: 0.26 }, { n: 2, ringR: 0.85, r: 0.2 }
    ]);
    cover.position.z = 0.55;
    g.add(cover);

    const parts = [
        { o: cover, v: [0, 0, 2.0] },
        { o: innerRotor, v: [0, 0, 0.9] },
        { o: outerRotor, v: [0, 0, -0.4] },
        { o: housing, v: [0, 0, -1.7] }
    ];
    return {
        group: g, parts: parts, size: 1.0, floor: -2.4,
        tick: function (dt, spin) { innerRotor.rotation.z = spin * 0.9; outerRotor.rotation.z = spin * 0.9 * 6 / 7; }
    };
}

// ---------- 5. CV axle ----------
export function buildAxle(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 20 : 36;
    const g = new THREE.Group();

    function bootGeo(len, r0, r1) {
        const pts = [];
        const folds = 7;
        for (let i = 0; i <= folds * 2; i++) {
            const t = i / (folds * 2);
            const r = (r0 + (r1 - r0) * t) * (i % 2 ? 0.82 : 1.0);
            pts.push(new THREE.Vector2(r, t * len));
        }
        const geo = new THREE.LatheGeometry(pts, seg);
        geo.rotateZ(-Math.PI / 2);
        return geo;
    }

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 4.0, seg), M.bright);
    shaft.rotation.z = Math.PI / 2;
    g.add(shaft);

    function joint(x, big) {
        const j = new THREE.Group();
        const r = big ? 0.78 : 0.6;
        const bell = new THREE.Mesh(new THREE.LatheGeometry([
            new THREE.Vector2(0.0, -0.7), new THREE.Vector2(r * 0.8, -0.65), new THREE.Vector2(r, -0.3),
            new THREE.Vector2(r, 0.2), new THREE.Vector2(r * 0.7, 0.5), new THREE.Vector2(0.28, 0.6)
        ], seg), twoSided(M.steel));
        bell.rotation.z = -Math.PI / 2;
        j.add(bell);
        const spl = cyl(j, 0.26, 0.26, 0.6, M.darkSteel, big ? -0.95 : 0.95, 0, 0, 16);
        spl.rotation.z = Math.PI / 2;
        j.position.x = x;
        return j;
    }
    const jointL = joint(-1.75, true);
    const jointR = joint(1.75, false);
    g.add(jointL, jointR);

    const bootL = new THREE.Mesh(bootGeo(1.3, 0.62, 0.3), twoSided(M.pad));
    bootL.position.x = -1.0;
    const bootR = new THREE.Mesh(bootGeo(1.0, 0.3, 0.5), twoSided(M.pad));
    bootR.position.x = 0.65;
    g.add(bootL, bootR);

    [-1.0, 0.0, 0.65, 1.65].forEach(function (x) {
        const c = new THREE.Mesh(new THREE.TorusGeometry(x === -1.0 ? 0.64 : (x === 0.0 ? 0.34 : 0.52), 0.03, 6, seg), M.bright);
        c.rotation.y = Math.PI / 2;
        c.position.x = x;
        g.add(c);
    });

    const parts = [
        { o: jointL, v: [-1.4, 0, 0] },
        { o: bootL, v: [-0.6, 1.1, 0] },
        { o: shaft, v: [0, 0, 1.4] },
        { o: bootR, v: [0.6, 1.1, 0] },
        { o: jointR, v: [1.4, 0, 0] }
    ];
    return { group: g, parts: parts, size: 0.8, floor: -1.4, tick: function (dt, spin) { shaft.rotation.x = spin * 2; } };
}

// ---------- 6. engine mount ----------
export function buildMount(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 44;
    const g = new THREE.Group();

    const stud = new THREE.Group();
    cyl(stud, 0.16, 0.16, 0.9, M.bright, 0, 1.75, 0, 16);
    cyl(stud, 0.28, 0.28, 0.2, M.bright, 0, 1.3, 0, 6);
    g.add(stud);

    const topPlate = new THREE.Group();
    cyl(topPlate, 1.15, 1.15, 0.22, M.steel, 0, 1.0, 0, seg);
    cyl(topPlate, 0.5, 0.5, 0.25, M.darkSteel, 0, 1.2, 0, seg);
    g.add(topPlate);

    const rubber = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.55, 0.9), new THREE.Vector2(0.95, 0.75), new THREE.Vector2(1.08, 0.35),
        new THREE.Vector2(1.0, -0.1), new THREE.Vector2(1.1, -0.5), new THREE.Vector2(1.0, -0.8), new THREE.Vector2(0.6, -0.9)
    ], seg), twoSided(M.pad));
    g.add(rubber);

    const bracket = new THREE.Group();
    cyl(bracket, 1.25, 1.25, 0.2, M.darkSteel, 0, -1.0, 0, seg);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.9), M.darkSteel);
    arm.position.set(1.3, -1.0, 0);
    bracket.add(arm);
    [0.9, 1.9].forEach(function (x) {
        cyl(bracket, 0.17, 0.17, 0.26, M.bright, x, -1.0, 0, 16);
    });
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.8), M.darkSteel);
    rib.position.set(0.95, -0.72, 0);
    bracket.add(rib);
    g.add(bracket);

    g.position.y = -0.1;
    const parts = [
        { o: stud, v: [0, 1.4, 0] },
        { o: topPlate, v: [0, 0.8, 0] },
        { o: rubber, v: [0, 0, 0] },
        { o: bracket, v: [0, -1.0, 0] }
    ];
    return { group: g, parts: parts, size: 1.05, floor: -2.0, tick: function () {} };
}

// ---------- 7. gasket set ----------
export function buildGasket(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 48;
    const g = new THREE.Group();

    function rectShape(w, h, r) {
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
        return s;
    }
    function hole(s, x, y, r) {
        const p = new THREE.Path();
        p.absarc(x, y, r, 0, Math.PI * 2, true);
        s.holes.push(p);
    }
    function sheet(s, depth, mat) {
        const geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: seg });
        geo.translate(0, 0, -depth / 2);
        return new THREE.Mesh(geo, mat);
    }

    // head gasket: four cylinder bores, bolt holes, oil and coolant holes
    const hs = rectShape(4.2, 2.2, 0.3);
    [-1.5, -0.5, 0.5, 1.5].forEach(function (x) { hole(hs, x, 0, 0.42); });
    [-1.9, -1.0, 0, 1.0, 1.9].forEach(function (x) { hole(hs, x, 0.85, 0.08); hole(hs, x, -0.85, 0.08); });
    [-1.0, 0, 1.0].forEach(function (x) { hole(hs, x, 0.5, 0.06); });
    const head = sheet(hs, 0.08, M.steel);
    g.add(head);
    [-1.5, -0.5, 0.5, 1.5].forEach(function (x) {
        const bead = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 6, seg), M.bright);
        bead.position.set(x, 0, 0.05);
        head.add(bead);
    });

    // intake manifold gasket
    const ms = rectShape(3.6, 1.2, 0.2);
    [-1.2, -0.4, 0.4, 1.2].forEach(function (x) { hole(ms, x, 0, 0.26); });
    [-1.6, 1.6].forEach(function (x) { hole(ms, x, 0.4, 0.07); hole(ms, x, -0.4, 0.07); });
    const manifold = sheet(ms, 0.06, M.darkSteel);
    manifold.position.z = 0.7;
    g.add(manifold);

    // rubber valve cover gasket (outline)
    const rs = rectShape(4.0, 1.9, 0.3);
    const inner = new THREE.Path();
    inner.moveTo(-1.8, -0.75); inner.lineTo(1.8, -0.75); inner.lineTo(1.8, 0.75); inner.lineTo(-1.8, 0.75); inner.closePath();
    rs.holes.push(inner);
    const cover = sheet(rs, 0.1, M.pad);
    cover.position.z = -0.7;
    g.add(cover);

    // small seals
    const seals = new THREE.Group();
    [[-1.4, -1.55], [0, -1.55], [1.4, -1.55]].forEach(function (p, i) {
        const o = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, seg), i === 1 ? M.red : M.pad);
        o.position.set(p[0], p[1], 0);
        seals.add(o);
    });
    g.add(seals);

    g.position.y = 0.3;
    const parts = [
        { o: manifold, v: [0, 0, 1.5] },
        { o: head, v: [0, 0, 0] },
        { o: cover, v: [0, 0, -1.5] },
        { o: seals, v: [0, -0.6, 1.0] }
    ];
    return { group: g, parts: parts, size: 0.95, floor: -2.0, tick: function () {} };
}

// ---------- 8. power steering pump ----------
export function buildSteerPump(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 44;
    const g = new THREE.Group();

    const body = new THREE.Group();
    cylZ(body, 0.95, 0.95, 1.6, M.steel, 0, -0.35, -0.2, seg);
    cylZ(body, 0.7, 0.7, 0.4, M.darkSteel, 0, -0.35, 0.75, seg);
    [-1, 1].forEach(function (sx) {
        const ear = ringMesh(0.34, 0.13, 0.28, M.steel, 20);
        ear.position.set(sx * 1.25, -0.9, -0.55);
        body.add(ear);
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.28), M.steel);
        web.position.set(sx * 1.05, -0.8, -0.55);
        body.add(web);
    });
    cyl(body, 0.2, 0.2, 0.7, M.bright, 0.55, 0.45, -0.3, 16).rotation.z = Math.PI / 2;
    g.add(body);

    const reservoir = new THREE.Group();
    cyl(reservoir, 0.85, 0.85, 1.5, M.darkSteel, 0, 1.45, -0.2, seg);
    for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 6, seg), M.steel);
        r.rotation.x = Math.PI / 2;
        r.position.set(0, 1.0 + i * 0.4, -0.2);
        reservoir.add(r);
    }
    g.add(reservoir);

    const cap = new THREE.Group();
    cyl(cap, 0.7, 0.7, 0.2, M.red, 0, 2.3, -0.2, seg);
    cyl(cap, 0.3, 0.3, 0.16, M.bright, 0, 2.48, -0.2, 6);
    g.add(cap);

    const pulley = new THREE.Group();
    pulley.add(ringMesh(1.35, 0.75, 0.4, M.darkSteel, seg));
    for (let i = 0; i < 5; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.022, 6, seg), M.steel);
        t.position.z = -0.15 + i * 0.075;
        pulley.add(t);
    }
    pulley.position.set(0, -0.35, 1.45);
    g.add(pulley);

    g.position.y = -0.3;
    const parts = [
        { o: cap, v: [0, 1.1, 0] },
        { o: reservoir, v: [0, 0.6, 0] },
        { o: body, v: [0, -0.2, -0.6] },
        { o: pulley, v: [0, 0, 1.8] }
    ];
    return { group: g, parts: parts, size: 0.9, floor: -2.3, tick: function (dt, spin) { pulley.rotation.z = spin * 1.1; } };
}

// ---------- the complete list ----------
export const ALL_PARTS = Object.assign({}, PREVIOUS, {
    compressor: buildCompressor,
    thermostat: buildThermostat,
    injector: buildInjector,
    oilpump: buildOilPump,
    axle: buildAxle,
    mount: buildMount,
    gasket: buildGasket,
    steerpump: buildSteerPump
});
