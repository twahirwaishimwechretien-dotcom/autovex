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
import { makeEnvironment, dotTexture, shadowTexture, makeMaterials, PARTS } from "./autovex-parts.js";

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
        part: "brake", eyebrow: "BRAKING",
        title: "STOP WITH CONFIDENCE.",
        text: "Brake discs, pads and calipers for your vehicle. Browse what is in stock and ask for the price on WhatsApp.",
        cta: "SHOP BRAKE PARTS",
        chips: [
            { t: "BRAKE DISC", p: 0, dx: -200, dy: -125, r: -6, dark: 0 },
            { t: "CALIPER", p: 2, dx: 30, dy: -175, r: 5, dark: 1 },
            { t: "BRAKE PADS", p: 3, dx: 150, dy: 150, r: -4, dark: 0 }
        ]
    },
    {
        part: "plug", eyebrow: "ENGINE",
        title: "IGNITE EVERY START.",
        text: "Spark plugs and engine components, checked against your vehicle brand, model and year.",
        cta: "SHOP ENGINE PARTS",
        chips: [
            { t: "TERMINAL", p: 0, dx: -150, dy: -20, r: -5, dark: 0 },
            { t: "INSULATOR", p: 1, dx: 170, dy: -50, r: 4, dark: 1 },
            { t: "ELECTRODE", p: 5, dx: 160, dy: 70, r: -3, dark: 0 }
        ]
    },
    {
        part: "radiator", eyebrow: "COOLING",
        title: "KEEP YOUR COOL.",
        text: "Radiators and cooling components that help your engine run at the right temperature. Tell us your vehicle and we will confirm the fit.",
        cta: "SHOP COOLING PARTS",
        chips: [
            { t: "COOLING CORE", p: 0, dx: -190, dy: -120, r: -5, dark: 0 },
            { t: "RADIATOR CAP", p: 5, dx: 70, dy: -150, r: 4, dark: 1 },
            { t: "COOLANT HOSE", p: 7, dx: 160, dy: 120, r: -3, dark: 0 }
        ]
    },
    {
        part: "battery", eyebrow: "ELECTRICAL",
        title: "POWER EVERY MOMENT.",
        text: "Car batteries and electrical components for reliable starting and power. Ask for the price on WhatsApp.",
        cta: "SHOP ELECTRICAL PARTS",
        chips: [
            { t: "12V BATTERY", p: 0, dx: 170, dy: 130, r: -4, dark: 0 },
            { t: "POSITIVE TERMINAL", p: 2, dx: 90, dy: -130, r: 4, dark: 1 },
            { t: "NEGATIVE TERMINAL", p: 3, dx: -130, dy: -130, r: -5, dark: 0 }
        ]
    },
    {
        part: "shock", eyebrow: "SUSPENSION",
        title: "RIDE WITH CONTROL.",
        text: "Shock absorbers and suspension components for a smoother, steadier ride. Browse what is in stock and ask for the price.",
        cta: "SHOP SUSPENSION",
        chips: [
            { t: "COIL SPRING", p: 3, dx: -180, dy: -30, r: -5, dark: 0 },
            { t: "PISTON ROD", p: 1, dx: 160, dy: -80, r: 4, dark: 1 },
            { t: "SHOCK BODY", p: 5, dx: 160, dy: 100, r: -3, dark: 0 }
        ]
    },
    {
        part: "gears", eyebrow: "PRECISION",
        title: "KEEP IT IN TIME.",
        text: "Timing and drive components that keep everything turning together. Tell us your vehicle and we will confirm the fit.",
        cta: "FIND YOUR PART",
        chips: [
            { t: "DRIVE GEAR", p: 0, dx: -130, dy: -170, r: -5, dark: 0 },
            { t: "TIMING GEAR", p: 1, dx: 110, dy: -150, r: 5, dark: 1 }
        ]
    }
];

function injectSection() {
    if (document.getElementById("av-chapters")) return document.getElementById("av-chapters");

    const target = document.getElementById("parts") ? "#parts" : "marketplace.html";

    const chips = CHAPTERS.map(function (c, ci) {
        return (c.chips || []).map(function (k) {
            return '<span class="av-chip' + (k.dark ? " is-dark" : "") + '" data-m="' + ci +
                '" data-p="' + k.p + '" data-dx="' + k.dx + '" data-dy="' + k.dy +
                '" data-r="' + k.r + '">' + k.t + "</span>";
        }).join("");
    }).join("");

    const chapters = CHAPTERS.map(function (c, i) {
        return '<article class="av-chap av-' + (i % 2 === 0 ? "left" : "right") +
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
    renderer.toneMappingExposure = 1.0;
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
    const buildOpts = { lowPower: lowPower };
    const models = CHAPTERS.map(function (c) {
        try {
            return PARTS[c.part](M, buildOpts);
        } catch (err) {
            console.error("AUTOVEX 3D part failed:", c.part, err);
            return { group: new THREE.Group(), parts: [], size: 1, tick: function () {} };
        }
    });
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
        sh.position.y = m.floor !== undefined ? m.floor : -2.9;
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
    const wArr = CHAPTERS.map(function () { return 0; });
    const eArr = CHAPTERS.map(function () { return 1; });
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
                if (!part) { chip.style.opacity = "0"; return; }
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
        section.style.height = "";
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
            try { section.style.height = Math.round(CHAPTERS.length * 135) + "vh"; start(section); } catch (err) {
                section.style.height = "";
                console.error("AUTOVEX 3D failed, showing plain chapters:", err);
                section.classList.add("av-no3d");
            }
        }, { rootMargin: "600px" });
        io.observe(section);
    }
}

// END OF FILE
