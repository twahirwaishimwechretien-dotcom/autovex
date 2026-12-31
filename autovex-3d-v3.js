// ==========================================================
// AUTOVEX - 3D PARTS STORY (Stage 1)
// A scroll-driven section right after the G-Wagon hero.
// Three chapters, each with a spare part that flies together:
//   1 Brake disc + caliper + pads   2 Spark plug   3 Timing gears
// - Only existing AUTOVEX colours (cream / brown / wine)
// - Pauses when off-screen, caps quality on weak laptops/phones
// - If WebGL is missing, plain readable chapters are shown
// ==========================================================

import * as THREE from "three";

const hero = document.querySelector(".home-hero");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowPower = (navigator.hardwareConcurrency || 4) <= 2 ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4 && window.innerWidth < 900);

function webglAvailable() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext &&
            (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
}

// ---------------------------------------------------------- markup
const CHAPTERS = [
    {
        side: "right", eyebrow: "BRAKING",
        title: "STOP WITH CONFIDENCE.",
        text: "Brake discs, pads and calipers for your vehicle. Browse what is in stock and ask for the price on WhatsApp.",
        cta: "SHOP BRAKE PARTS",
        chips: [
            { t: "BRAKE DISC", m: 0, p: 0, dx: -200, dy: -125, r: -6, dark: 0 },
            { t: "CALIPER", m: 0, p: 2, dx: 30, dy: -175, r: 5, dark: 1 },
            { t: "BRAKE PADS", m: 0, p: 3, dx: 150, dy: 150, r: -4, dark: 0 }
        ]
    },
    {
        side: "left", eyebrow: "ENGINE",
        title: "IGNITE EVERY START.",
        text: "Spark plugs and engine components, checked against your vehicle brand, model and year.",
        cta: "SHOP ENGINE PARTS",
        chips: [
            { t: "TERMINAL", m: 1, p: 0, dx: -150, dy: -20, r: -5, dark: 0 },
            { t: "INSULATOR", m: 1, p: 1, dx: 170, dy: -50, r: 4, dark: 1 },
            { t: "ELECTRODE", m: 1, p: 5, dx: 160, dy: 70, r: -3, dark: 0 }
        ]
    },
    {
        side: "right", eyebrow: "PRECISION",
        title: "KEEP IT IN TIME.",
        text: "Timing and drive components that keep everything turning together. Tell us your vehicle and we will confirm the fit.",
        cta: "FIND YOUR PART",
        chips: [
            { t: "DRIVE GEAR", m: 2, p: 0, dx: -130, dy: -170, r: -5, dark: 0 },
            { t: "TIMING GEAR", m: 2, p: 1, dx: 110, dy: -150, r: 5, dark: 1 }
        ]
    }
];

function injectSection() {
    if (document.getElementById("av-chapters")) return document.getElementById("av-chapters");

    const target = document.getElementById("parts") ? "#parts" : "marketplace.html";

    const chips = CHAPTERS.map(function (c) {
        return (c.chips || []).map(function (k) {
            return '<span class="av-chip' + (k.dark ? " is-dark" : "") + '" data-m="' + k.m +
                '" data-p="' + k.p + '" data-dx="' + k.dx + '" data-dy="' + k.dy +
                '" data-r="' + k.r + '">' + k.t + "</span>";
        }).join("");
    }).join("");

    const chapters = CHAPTERS.map(function (c, i) {
        return '<article class="av-chap av-' + (c.side === "left" ? "right" : "left") +
            (i === 0 ? " is-active" : "") + '" data-i="' + i + '">' +
            '<span class="av-num">' + (i + 1) + '.</span>' +
            '<p class="home-eyebrow">' + c.eyebrow + '</p>' +
            '<h2>' + c.title + '</h2>' +
            '<p class="av-text">' + c.text + '</p>' +
            '<a class="home-primary-btn" href="' + target + '">' + c.cta + ' <span>\u2192</span></a>' +
            '</article>';
    }).join("");

    const dots = CHAPTERS.map(function (c, i) {
        return '<button type="button" data-i="' + i + '" aria-label="Chapter ' + (i + 1) + ': ' + c.eyebrow + '"' +
            (i === 0 ? ' class="is-active"' : "") + "></button>";
    }).join("");

    const html =
        '<section class="av-chapters" id="av-chapters" aria-label="Featured spare parts">' +
        '<div class="av-stage">' +
        '<canvas class="av-canvas" aria-hidden="true"></canvas>' +
        '<div class="av-chips" aria-hidden="true">' + chips + "</div>" +
        '<div class="av-dots">' + dots + "</div>" +
        chapters +
        '<div class="av-hint" id="av-hint">SCROLL</div>' +
        "</div></section>";

    hero.insertAdjacentHTML("afterend", html);
    return document.getElementById("av-chapters");
}

// ---------------------------------------------------------- helpers
const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
const smooth = function (a, b, v) {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};

function makeEnvironment(renderer) {
    // Warm cream studio, so metal reflects AUTOVEX colours
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(
        new THREE.SphereGeometry(30, 32, 16),
        new THREE.MeshBasicMaterial({ color: 0x7a6252, side: THREE.BackSide })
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

function dotTexture() {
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

function shadowTexture() {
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
function makeMaterials() {
    return {
        steel: new THREE.MeshPhysicalMaterial({ color: 0xa3a7ad, metalness: 1, roughness: 0.26, envMapIntensity: 1.1 }),
        darkSteel: new THREE.MeshPhysicalMaterial({ color: 0x5c6066, metalness: 1, roughness: 0.38, envMapIntensity: 1.0 }),
        bright: new THREE.MeshPhysicalMaterial({ color: 0xe4e6e8, metalness: 1, roughness: 0.16, envMapIntensity: 1.3 }),
        red: new THREE.MeshPhysicalMaterial({ color: 0xa71938, metalness: 0.25, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.0 }),
        pad: new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.85, metalness: 0 }),
        ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf7eddd, metalness: 0, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.9, side: THREE.DoubleSide })
    };
}

// ---------------------------------------------------------- model 1: brakes
function buildBrakes(M) {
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
function buildPlug(M) {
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

function buildGears(M) {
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

// ---------------------------------------------------------- main scene
function start(section) {
    const stage = section.querySelector(".av-stage");
    const canvas = section.querySelector(".av-canvas");
    const chaps = section.querySelectorAll(".av-chap");
    const dotsBtn = section.querySelectorAll(".av-dots button");
    const hint = section.querySelector("#av-hint");
    const N = chaps.length;

    const renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: !lowPower, alpha: true, powerPreference: "high-performance"
    });
    renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.environment = makeEnvironment(renderer);

    const key = new THREE.DirectionalLight(0xfff1dc, 1.4);
    key.position.set(4, 6, 6);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const CAM_Z = 14;
    camera.position.set(0, 0.3, CAM_Z);

    const M = makeMaterials();
    const models = [buildBrakes(M), buildPlug(M), buildGears(M)];
    const shadowTex = shadowTexture();
    const holders = models.map(function (m) {
        const h = new THREE.Group();
        h.add(m.group);
        h.visible = false;
        scene.add(h);

        m.parts.forEach(function (p) { p.base = p.o.position.clone(); });

        const sh = new THREE.Mesh(
            new THREE.PlaneGeometry(6.5, 6.5),
            new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
        );
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = -2.9;
        h.add(sh);
        return { group: h, shadow: sh };
    });

    // floating metal bits
    const PN = lowPower ? 36 : 110;
    const pPos = new Float32Array(PN * 3);
    const pCol = new Float32Array(PN * 3);
    const pData = [];
    const cols = [new THREE.Color(0xa71938), new THREE.Color(0x5b4538), new THREE.Color(0xb9bcc0)];
    for (let i = 0; i < PN; i++) {
        const c = cols[i % 3];
        pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
        pData.push({
            th: Math.random() * Math.PI * 2, ph: (Math.random() - 0.5) * Math.PI,
            r: 2.2 + Math.random() * 2.2, sp: 0.1 + Math.random() * 0.25
        });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
        size: 0.13, map: dotTexture(), vertexColors: true, transparent: true,
        depthWrite: false, opacity: 0.8
    });
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    scene.add(points);

    // ---------- floating part labels ----------
    const chipEls = Array.prototype.slice.call(section.querySelectorAll(".av-chip"));
    const chipV = new THREE.Vector3();
    const wArr = [0, 0, 0], eArr = [1, 1, 1];
    let chipsOK = true;

    function updateChips() {
        if (!chipsOK) return;
        try {
            holders.forEach(function (hd) {
                if (hd.group.visible) hd.group.updateMatrixWorld(true);
            });
            const k = state.narrow ? 0.6 : 1;
            chipEls.forEach(function (chip) {
                const mi = Number(chip.getAttribute("data-m"));
                const hd = holders[mi];
                const part = models[mi].parts[Number(chip.getAttribute("data-p"))];
                const show = hd.group.visible
                    ? clamp(wArr[mi] * 1.6 - 0.6, 0, 1) * (1 - smooth(0.1, 0.45, eArr[mi]))
                    : 0;
                chip.style.opacity = show.toFixed(3);
                if (show <= 0.01) return;
                part.o.getWorldPosition(chipV);
                chipV.project(camera);
                const px = (chipV.x * 0.5 + 0.5) * state.w + Number(chip.getAttribute("data-dx")) * k;
                const py = (-chipV.y * 0.5 + 0.5) * state.h + Number(chip.getAttribute("data-dy")) * k;
                chip.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) +
                    "px) translate(-50%,-50%) rotate(" + chip.getAttribute("data-r") + "deg)";
            });
        } catch (err) {
            chipsOK = false;
            chipEls.forEach(function (chip) { chip.style.display = "none"; });
        }
    }

    // ---------- layout ----------
    const state = { w: 1, h: 1, narrow: false, halfW: 4, halfH: 4 };
    function layout() {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        state.w = w; state.h = h;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        state.narrow = camera.aspect < 0.95;
        state.halfH = Math.tan((camera.fov * Math.PI) / 360) * CAM_Z;
        state.halfW = state.halfH * camera.aspect;
    }
    new ResizeObserver(layout).observe(stage);
    layout();

    // ---------- scroll + pointer ----------
    const input = { c: 0, cTarget: 0, px: 0, py: 0 };
    function readScroll() {
        const r = section.getBoundingClientRect();
        const range = section.offsetHeight - window.innerHeight;
        const p = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
        input.cTarget = p * N;
    }
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    input.c = input.cTarget;

    window.addEventListener("pointermove", function (e) {
        input.px = (e.clientX / window.innerWidth - 0.5) * 2;
        input.py = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    dotsBtn.forEach(function (b) {
        b.addEventListener("click", function () {
            const i = Number(b.getAttribute("data-i"));
            const range = section.offsetHeight - window.innerHeight;
            const top = section.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({
                top: top + range * ((i + 0.5) / N),
                behavior: reduceMotion ? "auto" : "smooth"
            });
        });
    });

    // ---------- visibility ----------
    let visible = false;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(section);

    canvas.addEventListener("webglcontextlost", function (e) {
        e.preventDefault();
        section.classList.add("av-no3d");
    });

    // ---------- frame ----------
    const clock = new THREE.Clock();
    let spin = 0, lastRender = 0, activeIdx = -1, elapsed = 0;
    const minGap = lowPower ? 1000 / 30 : 0;

    function frame(now) {
        requestAnimationFrame(frame);
        if (!visible || document.hidden) { clock.getDelta(); return; }
        if (minGap && now - lastRender < minGap) return;
        lastRender = now;

        const dt = Math.min(clock.getDelta(), 0.05);
        elapsed += dt;
        input.c += (input.cTarget - input.c) * Math.min(1, dt * 6);
        if (!reduceMotion) spin += dt * 0.7;

        const c = input.c;
        let lead = 0, leadW = -1;

        models.forEach(function (m, i) {
            const hd = holders[i];
            // each part slides in from below, snaps together, then lifts and breaks apart
            const local = c - i;
            const enter = i === 0 ? 1 : smooth(-0.14, 0.14, local);
            const leave = i === N - 1 ? 0 : smooth(0.86, 1.14, local);
            const w = enter * (1 - leave);

            hd.group.visible = w > 0.01;
            wArr[i] = w;
            if (w > leadW) { leadW = w; lead = i; }
            if (!hd.group.visible) return;

            const eIn = local >= 0 ? 1 - smooth(0.0, 0.42, local) : 1;
            const eOut = leave * 0.95;
            const e = reduceMotion ? 0 : Math.max(eIn, eOut);
            eArr[i] = e;

            m.parts.forEach(function (p) {
                p.o.position.set(
                    p.base.x + p.v[0] * e,
                    p.base.y + p.v[1] * e,
                    p.base.z + p.v[2] * e
                );
            });

            const sideRight = (i % 2 === 0);
            const xSelf = (sideRight ? 1 : -1) * state.halfW * 0.46;
            const slide = (1 - enter) + leave;
            const x = state.narrow ? 0 : xSelf - xSelf * 0.35 * slide;
            const yBase = state.narrow ? state.halfH * 0.32 : 0;
            const y = yBase + (leave * 0.24 - (1 - enter) * 0.3) * state.halfH;
            const base = state.narrow ? 0.62 : 0.95;
            const sc = base * m.size * (0.62 + 0.38 * w);

            hd.group.position.set(x, y, 0);
            hd.group.scale.setScalar(sc);
            hd.group.rotation.y = -0.65 + local * Math.PI * 1.5 + input.px * 0.18;
            hd.group.rotation.x = 0.16 + input.py * 0.08;
            hd.shadow.material.opacity = w * 0.9;
            hd.shadow.rotation.set(-Math.PI / 2, 0, 0);

            m.tick(dt, spin);
            if (m.spark) {
                const pulse = 0.5 + 0.5 * Math.sin(elapsed * 22) * Math.sin(elapsed * 7.3);
                m.spark.material.opacity = (1 - e) * (0.35 + 0.65 * pulse) * w;
                m.spark.scale.setScalar(0.35 + 0.45 * pulse);
            }
        });

        // bits drift around the lead model
        const lh = holders[lead].group;
        const burst = reduceMotion ? 0 : eArr[lead];
        for (let i = 0; i < PN; i++) {
            const p = pData[i];
            const th = p.th + elapsed * p.sp * (reduceMotion ? 0 : 1);
            const r = (p.r * (state.narrow ? 0.6 : 1)) * (0.7 + 1.3 * burst);
            pPos[i * 3] = lh.position.x + Math.cos(th) * Math.cos(p.ph) * r;
            pPos[i * 3 + 1] = lh.position.y + Math.sin(p.ph) * r * 0.8;
            pPos[i * 3 + 2] = Math.sin(th) * Math.cos(p.ph) * r * 0.6;
        }
        updateChips();
        pGeo.attributes.position.needsUpdate = true;
        pMat.opacity = 0.8 * clamp(leadW * 1.5, 0, 1);

        // text + dots
        const idx = clamp(Math.floor(c + 0.0001), 0, N - 1);
        const textIdx = clamp(Math.round(c - 0.5), 0, N - 1);
        if (textIdx !== activeIdx) {
            activeIdx = textIdx;
            chaps.forEach(function (el, i) { el.classList.toggle("is-active", i === textIdx); });
            dotsBtn.forEach(function (el, i) { el.classList.toggle("is-active", i === textIdx); });
        }
        if (hint) hint.style.opacity = c < 0.15 ? "1" : "0";

        renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
}

// ---------------------------------------------------------- GSAP extras (optional)
function startGsapExtras() {
    if (!window.gsap || reduceMotion || !window.ScrollTrigger) return;
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll(
        ".home-section-heading, .home-category-card, .home-about-content, .home-cta"
    ).forEach(function (el) {
        gsap.from(el, {
            y: 40, opacity: 0, duration: 0.8, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
    });
}

// ---------------------------------------------------------- boot
if (hero) {
    const section = injectSection();
    startGsapExtras();

    if (!webglAvailable()) {
        section.classList.add("av-no3d");
    } else {
        const io = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            io.disconnect();
            try { start(section); } catch (err) {
                console.error("AUTOVEX 3D failed, showing plain chapters:", err);
                section.classList.add("av-no3d");
            }
        }, { rootMargin: "600px" });
        io.observe(section);
    }
}

// END OF FILE
