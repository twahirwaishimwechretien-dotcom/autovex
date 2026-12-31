// ==========================================================
// AUTOVEX - EXTRA 3D PART: electric fuel pump
// Same format as autovex-parts.js: { group, parts[], size, floor, tick }
// (ported from models/fuel-pump.html so it can also live on the product cards)
// ==========================================================

import * as THREE from "three";

export function buildFuelPump(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 24 : 48;

    const black = new THREE.MeshStandardMaterial({ color: 0x202326, metalness: 0.25, roughness: 0.35 });
    const brass = new THREE.MeshPhysicalMaterial({ color: 0xb58a48, metalness: 0.85, roughness: 0.23, envMapIntensity: 1.1 });
    const filterMat = new THREE.MeshStandardMaterial({ color: 0xe1d9c8, metalness: 0.2, roughness: 0.75, wireframe: true });

    function cyl(parent, rt, rb, h, mat, x, y, z, s) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s || seg), mat);
        m.position.set(x, y, z);
        parent.add(m);
        return m;
    }

    const g = new THREE.Group();

    // main pump body + brass rings + small studs
    const body = new THREE.Group();
    cyl(body, 0.57, 0.57, 1.85, M.steel, 0, 0.05, 0);
    cyl(body, 0.59, 0.59, 0.065, brass, 0, 0.63, 0);
    cyl(body, 0.59, 0.59, 0.065, brass, 0, -0.55, 0);
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        cyl(body, 0.035, 0.035, 0.045, brass, Math.cos(a) * 0.59, 1.07, Math.sin(a) * 0.59, 12);
    }
    g.add(body);

    // upper end caps
    const topCap = new THREE.Group();
    cyl(topCap, 0.6, 0.6, 0.16, M.darkSteel, 0, 1.05, 0);
    cyl(topCap, 0.55, 0.55, 0.12, M.steel, 0, 1.19, 0);
    g.add(topCap);

    // outlet neck
    const outlet = new THREE.Group();
    cyl(outlet, 0.19, 0.19, 0.34, black, 0.16, 1.42, 0);
    cyl(outlet, 0.14, 0.14, 0.12, M.steel, 0.16, 1.65, 0);
    g.add(outlet);

    // electrical connector
    const connector = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.29, 0.36), black);
    housing.position.set(-0.45, 1.27, 0);
    connector.add(housing);
    for (let i = 0; i < 2; i++) {
        cyl(connector, 0.055, 0.055, 0.22, brass, -0.54 + i * 0.18, 1.48, 0, 16);
    }
    g.add(connector);

    // bottom intake
    const bottom = new THREE.Group();
    cyl(bottom, 0.57, 0.57, 0.16, M.darkSteel, 0, -0.9, 0);
    cyl(bottom, 0.24, 0.24, 0.22, M.darkSteel, 0, -1.07, 0);
    cyl(bottom, 0.39, 0.45, 0.22, M.steel, 0, -1.28, 0);
    g.add(bottom);

    // filter basket
    const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.43, 0.48, seg, 10, true), filterMat);
    filter.position.y = -1.59;
    g.add(filter);

    const base = cyl(g, 0.42, 0.42, 0.08, M.steel, 0, -1.85, 0);

    const wrap = new THREE.Group();
    g.scale.setScalar(1.22);
    g.position.y = -0.1;
    wrap.add(g);

    const parts = [
        { o: body, v: [0, 0, 0] },
        { o: topCap, v: [0, 0.7, 0] },
        { o: outlet, v: [0.7, 1.2, 0] },
        { o: connector, v: [-1.0, 0.9, 0] },
        { o: bottom, v: [0, -0.6, 0] },
        { o: filter, v: [0, -1.2, 0] },
        { o: base, v: [0, -1.8, 0] }
    ];

    return { group: wrap, parts: parts, size: 0.9, floor: -2.5, tick: function () {} };
}
