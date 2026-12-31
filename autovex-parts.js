// ==========================================================
// AUTOVEX - 3D PARTS LIBRARY
// One place for every 3D part. The scroll story, the marketplace
// viewer and the showcase all use these same models.
// Each builder returns { group, parts[], size, floor?, tick() }.
// parts[] = pieces that fly apart / snap together ("exploded view").
// ==========================================================

import * as THREE from "three";

export function makeEnvironment(renderer) {
    // Warm cream studio, so metal reflects AUTOVEX colours
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(
        new THREE.SphereGeometry(30, 32, 16),
        new THREE.MeshBasicMaterial({ color: 0xa08a74, side: THREE.BackSide })
    ));
    function panel(w, h, color, k, pos) {
        const m = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })
        );
        m.position.set(pos[0], pos[1], pos[2]);
        m.lookAt(0, 0, 0);
        env.add(m);
    }
    panel(14, 3, 0xffffff, 7, [0, 14, 6]);
    panel(2.5, 12, 0xfff4e0, 6, [-14, 2, 4]);
    panel(2.5, 10, 0xffffff, 5, [14, 0, -4]);
    panel(10, 3, 0xa71938, 2.0, [0, -8, 10]);
    panel(16, 10, 0x402d23, 0.5, [0, -6, -10]);
    panel(14, 6, 0x402d23, 0.35, [0, 3, -16]);
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(env, 0.03).texture;
    pm.dispose();
    return tex;
}

export function dotTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

export function shadowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(64,45,35,0.42)");   // #402d23
    grad.addColorStop(1, "rgba(64,45,35,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------- materials
export function makeMaterials() {
    return {
        steel: new THREE.MeshPhysicalMaterial({ color: 0xb9bdc3, metalness: 1, roughness: 0.28, envMapIntensity: 1.1 }),
        darkSteel: new THREE.MeshPhysicalMaterial({ color: 0x80858c, metalness: 1, roughness: 0.36, envMapIntensity: 1.0 }),
        bright: new THREE.MeshPhysicalMaterial({ color: 0xe4e6e8, metalness: 1, roughness: 0.16, envMapIntensity: 1.3 }),
        red: new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.25, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.0 }),
        pad: new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.85, metalness: 0 }),
        ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf7eddd, metalness: 0, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.9, side: THREE.DoubleSide })
    };
}

// ---------------------------------------------------------- model 1: brakes
export function buildBrakes(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const g = new THREE.Group();
    const seg = lowPower ? 40 : 72;

    // disc
    const disc = new THREE.Group();
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 2.0, 0, Math.PI * 2, false);
    const bore = new THREE.Path();
    bore.absarc(0, 0, 0.95, 0, Math.PI * 2, true);
    shape.holes.push(bore);
    [[1.35, 16, 0], [1.7, 22, Math.PI / 22]].forEach(function (r) {
        for (let i = 0; i < r[1]; i++) {
            const a = r[2] + (i / r[1]) * Math.PI * 2;
            const h = new THREE.Path();
            h.absarc(Math.cos(a) * r[0], Math.sin(a) * r[0], 0.07, 0, Math.PI * 2, true);
            shape.holes.push(h);
        }
    });
    const dg = new THREE.ExtrudeGeometry(shape, {
        depth: 0.28, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03,
        bevelSegments: 2, curveSegments: seg
    });
    dg.translate(0, 0, -0.14);
    disc.add(new THREE.Mesh(dg, M.steel));
    g.add(disc);

    // hat
    const hatGeo = new THREE.LatheGeometry([
        new THREE.Vector2(1.02, 0.14), new THREE.Vector2(0.92, 0), new THREE.Vector2(0.8, -0.16),
        new THREE.Vector2(0.78, -0.44), new THREE.Vector2(0.7, -0.48), new THREE.Vector2(0, -0.48)
    ], seg);
    hatGeo.rotateX(Math.PI / 2);
    const hatMat = M.darkSteel.clone();
    hatMat.side = THREE.DoubleSide;
    const hat = new THREE.Group();
    hat.add(new THREE.Mesh(hatGeo, hatMat));
    const boltGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.14, 6);
    boltGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const b = new THREE.Mesh(boltGeo, M.bright);
        b.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, -0.5);
        hat.add(b);
    }
    g.add(hat);

    // caliper
    const cs = new THREE.Shape();
    const a0 = -0.42, a1 = 0.42, rIn = 1.3, rOut = 2.28;
    cs.absarc(0, 0, rOut, a0, a1, false);
    cs.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
    cs.absarc(0, 0, rIn, a1, a0, true);
    cs.closePath();
    const cg = new THREE.ExtrudeGeometry(cs, {
        depth: 0.72, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06,
        bevelSegments: 3, curveSegments: lowPower ? 24 : 40
    });
    cg.translate(0, 0, -0.36);
    const caliper = new THREE.Group();
    caliper.add(new THREE.Mesh(cg, M.red));
    const cb = new THREE.CylinderGeometry(0.09, 0.09, 0.1, 6);
    cb.rotateX(Math.PI / 2);
    [-0.28, 0.28].forEach(function (ang) {
        const m = new THREE.Mesh(cb, M.bright);
        m.position.set(Math.cos(ang) * 1.78, Math.sin(ang) * 1.78, 0.45);
        caliper.add(m);
    });
    g.add(caliper);

    // pads
    const padShape = new THREE.Shape();
    padShape.absarc(0, 0, 2.05, -0.36, 0.36, false);
    padShape.lineTo(Math.cos(0.36) * 1.4, Math.sin(0.36) * 1.4);
    padShape.absarc(0, 0, 1.4, 0.36, -0.36, true);
    padShape.closePath();
    const pg = new THREE.ExtrudeGeometry(padShape, { depth: 0.12, bevelEnabled: false, curveSegments: 20 });
    const padA = new THREE.Mesh(pg, M.pad);
    const padB = new THREE.Mesh(pg, M.pad);
    padA.position.z = 0.17;
    padB.position.z = -0.29;
    g.add(padA, padB);

    // exploded-view offsets
    const parts = [
        { o: disc, v: [0, 0, 0] },
        { o: hat, v: [0, 0, -1.9] },
        { o: caliper, v: [1.9, 0.5, 0.9] },
        { o: padA, v: [0.8, 0, 1.5] },
        { o: padB, v: [0.8, 0, -1.5] }
    ];

    return {
        group: g, parts: parts, size: 1,
        tick: function (dt, spin) { disc.rotation.z = hat.rotation.z = spin * 1.2; }
    };
}

// ---------------------------------------------------------- model 2: spark plug
export function buildPlug(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const g = new THREE.Group();
    const seg = lowPower ? 20 : 40;

    const terminal = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 20), M.bright);
    stem.position.y = 2.4;
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 24), M.steel);
    knob.position.y = 2.1;
    terminal.add(stem, knob);
    g.add(terminal);

    const insulator = new THREE.Mesh(new THREE.LatheGeometry([
        new THREE.Vector2(0.0, 2.05), new THREE.Vector2(0.25, 2.05), new THREE.Vector2(0.25, 1.85),
        new THREE.Vector2(0.38, 1.8), new THREE.Vector2(0.38, 1.5), new THREE.Vector2(0.45, 1.45),
        new THREE.Vector2(0.45, 1.35), new THREE.Vector2(0.38, 1.3), new THREE.Vector2(0.38, 1.1),
        new THREE.Vector2(0.45, 1.05), new THREE.Vector2(0.45, 0.95), new THREE.Vector2(0.38, 0.9),
        new THREE.Vector2(0.38, 0.45), new THREE.Vector2(0.3, 0.35), new THREE.Vector2(0.0, 0.35)
    ], seg), M.ceramic);
    g.add(insulator);

    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.5, 6), M.steel);
    nut.position.y = 0.15;
    g.add(nut);

    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 10, seg), M.darkSteel);
    gasket.rotation.x = Math.PI / 2;
    gasket.position.y = -0.12;
    g.add(gasket);

    const shell = new THREE.Group();
    shell.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.95, seg), M.darkSteel));
    shell.children[0].position.y = -0.6;
    const ringGeo = new THREE.TorusGeometry(0.41, 0.028, 8, seg);
    ringGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
        const r = new THREE.Mesh(ringGeo, M.steel);
        r.position.y = -0.22 - i * 0.105;
        shell.add(r);
    }
    g.add(shell);

    const electrodes = new THREE.Group();
    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 14), M.bright);
    center.position.y = -0.95;
    const sideV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), M.bright);
    sideV.position.set(0.4, -1.15, 0);
    const sideH = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.08), M.bright);
    sideH.position.set(0.18, -1.32, 0);
    electrodes.add(center, sideV, sideH);
    g.add(electrodes);

    // spark glow (wine #a71938 / #e34a62)
    const spark = new THREE.Sprite(new THREE.SpriteMaterial({
        map: dotTexture(), color: 0xe34a62, transparent: true,
        depthWrite: false, blending: THREE.AdditiveBlending
    }));
    spark.position.set(0, -1.26, 0.05);
    spark.scale.setScalar(0.6);
    g.add(spark);

    g.position.y = 0;
    const wrap = new THREE.Group();
    wrap.add(g);
    g.position.y = -0.55;     // centre it
    wrap.scale.setScalar(1.1);

    const parts = [
        { o: terminal, v: [0, 1.5, 0] },
        { o: insulator, v: [0, 0.8, 0] },
        { o: nut, v: [0, 0.1, 0] },
        { o: gasket, v: [0, -0.35, 0] },
        { o: shell, v: [0, -0.9, 0] },
        { o: electrodes, v: [0, -1.5, 0] }
    ];

    return {
        group: wrap, parts: parts, size: 1, spark: spark,
        tick: function () {}
    };
}

// ---------------------------------------------------------- model 3: gears
function makeGear(teeth, rRoot, rTip, thick, holeR, lightN, lightR, lightRing, mat) {
    const s = new THREE.Shape();
    const step = (Math.PI * 2) / teeth;
    let first = true;
    for (let i = 0; i < teeth; i++) {
        const a = i * step;
        const pts = [
            [a, rRoot], [a + step * 0.18, rRoot], [a + step * 0.32, rTip],
            [a + step * 0.58, rTip], [a + step * 0.72, rRoot]
        ];
        pts.forEach(function (p) {
            const x = Math.cos(p[0]) * p[1], y = Math.sin(p[0]) * p[1];
            if (first) { s.moveTo(x, y); first = false; } else { s.lineTo(x, y); }
        });
    }
    s.closePath();
    const h = new THREE.Path();
    h.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    s.holes.push(h);
    for (let i = 0; i < lightN; i++) {
        const a = (i / lightN) * Math.PI * 2;
        const lh = new THREE.Path();
        lh.absarc(Math.cos(a) * lightRing, Math.sin(a) * lightRing, lightR, 0, Math.PI * 2, true);
        s.holes.push(lh);
    }
    const geo = new THREE.ExtrudeGeometry(s, {
        depth: thick, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03,
        bevelSegments: 1, curveSegments: 12
    });
    geo.translate(0, 0, -thick / 2);
    return new THREE.Mesh(geo, mat);
}

export function buildGears(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const g = new THREE.Group();
    const big = makeGear(24, 1.55, 1.82, 0.4, 0.35, 6, 0.26, 0.95, M.steel);
    const small = makeGear(12, 0.72, 0.98, 0.4, 0.2, 0, 0, 0, M.darkSteel);
    const centerDist = 2.52;
    big.position.x = -centerDist / 2;
    small.position.x = centerDist / 2;

    const capGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 6);
    capGeo.rotateX(Math.PI / 2);
    const capA = new THREE.Mesh(capGeo, M.red);
    capA.position.set(-centerDist / 2, 0, 0.3);
    const capB = new THREE.Mesh(capGeo, M.red);
    capB.position.set(centerDist / 2, 0, 0.3);

    // timing belt (flat ring segment between gears, decorative)
    const belt = new THREE.Mesh(
        new THREE.TorusGeometry(1.95, 0.05, 6, 64, Math.PI),
        M.pad
    );
    belt.position.set(-centerDist / 2, 0, 0);
    belt.visible = false;

    g.add(big, small, capA, capB);

    const parts = [
        { o: big, v: [-0.8, 0, -1.2] },
        { o: small, v: [1.6, 0.4, 1.3] },
        { o: capA, v: [-0.8, 0, 2.4] },
        { o: capB, v: [1.6, 0.4, 3.0] }
    ];

    return {
        group: g, parts: parts, size: 0.95,
        tick: function (dt, spin) {
            big.rotation.z = spin * 0.8;
            small.rotation.z = Math.PI / 12 - spin * 0.8 * 2;
            capA.rotation.z = big.rotation.z;
            capB.rotation.z = small.rotation.z;
        }
    };
}


// ---------------------------------------------------------- model 4: radiator
function finTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#6a6f76";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#2c2f33";
    g.lineWidth = 3;
    for (let x = 0; x <= 256; x += 8) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 1;
    for (let x = 4; x <= 256; x += 8) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 4);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function roundedTankGeometry(w, h, r, depth) {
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

export function buildRadiator(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 16 : 28;
    const g = new THREE.Group();

    const plastic = new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.55, metalness: 0.1 });
    const finMat = new THREE.MeshStandardMaterial({
        map: finTexture(), metalness: 0.85, roughness: 0.45, envMapIntensity: 0.8
    });

    const core = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 0.36), finMat);
    g.add(core);

    const tankGeo = roundedTankGeometry(0.46, 2.9, 0.14, 0.5);
    const tankL = new THREE.Mesh(tankGeo, plastic);
    tankL.position.x = -1.83;
    const tankR = new THREE.Mesh(tankGeo, plastic);
    tankR.position.x = 1.83;
    g.add(tankL, tankR);

    const railGeo = new THREE.BoxGeometry(3.4, 0.14, 0.44);
    const railTop = new THREE.Mesh(railGeo, M.steel);
    railTop.position.y = 1.32;
    const railBottom = new THREE.Mesh(railGeo, M.steel);
    railBottom.position.y = -1.32;
    g.add(railTop, railBottom);

    // pressure cap
    const cap = new THREE.Group();
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, seg), M.steel);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, seg), M.red);
    lid.position.y = 0.14;
    cap.add(neck, lid);
    cap.position.set(-1.83, 1.55, 0);
    g.add(cap);

    // hoses with clamps
    function hose(x, y) {
        const h = new THREE.Group();
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.8, seg), plastic);
        tube.rotation.z = Math.PI / 2;
        const clampGeo = new THREE.TorusGeometry(0.19, 0.03, 8, seg);
        clampGeo.rotateY(Math.PI / 2);
        const clamp = new THREE.Mesh(clampGeo, M.bright);
        clamp.position.x = x > 0 ? -0.22 : 0.22;
        h.add(tube, clamp);
        h.position.set(x, y, 0);
        return h;
    }
    const hoseIn = hose(2.45, 0.85);
    const hoseOut = hose(-2.45, -0.85);
    g.add(hoseIn, hoseOut);

    const parts = [
        { o: core, v: [0, 0, 1.6] },
        { o: tankL, v: [-1.7, 0, 0] },
        { o: tankR, v: [1.7, 0, 0] },
        { o: railTop, v: [0, 1.5, 0] },
        { o: railBottom, v: [0, -1.5, 0] },
        { o: cap, v: [0, 2.0, 0.5] },
        { o: hoseIn, v: [2.0, 0.8, 0] },
        { o: hoseOut, v: [-2.0, -0.8, 0] }
    ];

    return { group: g, parts: parts, size: 1.0, floor: -2.1, tick: function () {} };
}

// ---------------------------------------------------------- model 5: battery
function batteryLabel() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#A71938";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#F1E3CB";
    g.textAlign = "center";
    g.font = "bold 84px Arial, Helvetica, sans-serif";
    g.fillText("AUTOVEX", 256, 128);
    g.font = "bold 30px Arial, Helvetica, sans-serif";
    g.fillText("12V  BATTERY", 256, 182);
    g.font = "bold 18px Arial, Helvetica, sans-serif";
    g.fillText("EVERY PART. EVERY DRIVE.", 256, 224);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

export function buildBattery(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 14 : 24;
    const g = new THREE.Group();

    const plastic = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.6, metalness: 0.05 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x2c201a, roughness: 0.55, metalness: 0.05 });

    const bodyG = new THREE.Group();
    bodyG.add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.7, 1.5), plastic));
    const label = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 1.1),
        new THREE.MeshStandardMaterial({ map: batteryLabel(), roughness: 0.6, metalness: 0 })
    );
    label.position.set(0, -0.05, 0.76);
    bodyG.add(label);
    bodyG.position.y = -0.15;
    g.add(bodyG);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.22, 1.6), lidMat);
    lid.position.y = 0.81;
    g.add(lid);

    function terminal(x, collarMat) {
        const t = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.34, seg), M.steel);
        post.position.y = 1.07;
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, seg), collarMat);
        collar.position.y = 0.98;
        t.add(post, collar);
        t.position.set(x, 0, 0.42);
        return t;
    }
    const termPos = terminal(1.1, M.red);
    const termNeg = terminal(-1.1, M.pad);
    g.add(termPos, termNeg);

    const caps = new THREE.Group();
    const capGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.08, seg);
    [-1.0, 0, 1.0].forEach(function (x) {
        [-0.3, 0.3].forEach(function (z) {
            const c = new THREE.Mesh(capGeo, M.darkSteel);
            c.position.set(x, 0.96, z);
            caps.add(c);
        });
    });
    g.add(caps);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 10, seg, Math.PI), M.darkSteel);
    handle.position.set(0, 0.92, -0.45);
    g.add(handle);

    const parts = [
        { o: bodyG, v: [0, -1.1, 0] },
        { o: lid, v: [0, 0.5, 0] },
        { o: termPos, v: [1.5, 1.3, 0] },
        { o: termNeg, v: [-1.5, 1.3, 0] },
        { o: caps, v: [0, 1.5, 0.5] },
        { o: handle, v: [0, 1.9, 0] }
    ];

    return { group: g, parts: parts, size: 1.2, floor: -1.5, tick: function () {} };
}

// ---------------------------------------------------------- model 6: shock absorber
export function buildShock(M, opts) {
    const lowPower = !!(opts && opts.lowPower);
    const seg = lowPower ? 16 : 32;
    const g = new THREE.Group();

    // top mount
    const topMount = new THREE.Group();
    const rubber = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, seg), M.pad);
    rubber.position.y = 2.1;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, seg), M.steel);
    plate.position.y = 1.9;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 6), M.bright);
    nut.position.y = 2.4;
    topMount.add(rubber, plate, nut);
    g.add(topMount);

    // piston rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.8, seg), M.bright);
    rod.position.y = 0.9;
    g.add(rod);

    // upper spring seat
    const seatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, seg), M.darkSteel);
    seatTop.position.y = 0.9;
    g.add(seatTop);

    // coil spring
    const turns = 8, R = 0.58, yStart = -1.5, H = 2.35;
    const pts = [];
    const steps = turns * (lowPower ? 10 : 18);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = t * turns * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * R, yStart + t * H, Math.sin(a) * R));
    }
    const spring = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, 0.075, lowPower ? 6 : 8, false),
        M.red
    );
    g.add(spring);

    // lower spring seat
    const seatBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, seg), M.darkSteel);
    seatBottom.position.y = -1.6;
    g.add(seatBottom);

    // damper body
    const bodyG = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.0, seg), M.darkSteel);
    tube.position.y = -1.0;
    const bodyCap = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.14, seg), M.steel);
    bodyCap.position.y = 0.03;
    bodyG.add(tube, bodyCap);
    g.add(bodyG);

    // bottom eye
    const eye = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, seg), M.steel);
    stem.position.y = -2.2;
    const ringGeo = new THREE.TorusGeometry(0.26, 0.08, 10, seg);
    const ring = new THREE.Mesh(ringGeo, M.bright);
    ring.position.y = -2.58;
    eye.add(stem, ring);
    g.add(eye);

    const parts = [
        { o: topMount, v: [0, 1.6, 0] },
        { o: rod, v: [0, 1.0, 0] },
        { o: seatTop, v: [0, 0.55, 0] },
        { o: spring, v: [1.9, 0, 0.9] },
        { o: seatBottom, v: [0, -0.55, 0] },
        { o: bodyG, v: [0, -1.1, 0] },
        { o: eye, v: [0, -1.6, 0] }
    ];

    return { group: g, parts: parts, size: 0.82, floor: -3.1, tick: function () {} };
}

export const PARTS = {
    brake: buildBrakes,
    plug: buildPlug,
    radiator: buildRadiator,
    battery: buildBattery,
    shock: buildShock,
    gears: buildGears
};
