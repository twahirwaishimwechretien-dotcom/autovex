// ==========================================================
// AUTOVEX - HERO METAL BITS (Stage 2)
// A few small metal pieces (bolts, washers, shards, tiny gears)
// float over the hero, then fall toward the first 3D chapter
// as you scroll, where they snap into the brake disc.
//
// - small and sparse: the G-Wagon always stays visible
// - 2D canvas only (light on weak laptops and phones)
// - runs only while the hero / first chapter is on screen
// - off when the visitor prefers reduced motion
// ==========================================================
(function () {
    "use strict";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var hero = document.querySelector(".home-hero");
    if (!hero) return;

    var lowPower = (navigator.hardwareConcurrency || 4) <= 2;
    var TAU = Math.PI * 2;

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:40;pointer-events:none;";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1, narrow = false, bits = [];

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

    var COLORS = ["#b9bdc3", "#9ea3aa", "#A71938", "#4A3428", "#cfd2d6"];

    function make(n) {
        bits = [];
        for (var i = 0; i < n; i++) {
            bits.push({
                type: i % 4,
                col: COLORS[i % COLORS.length],
                x: Math.random(),
                y: Math.random() * 1.05,
                size: 3 + Math.random() * 6,
                depth: 0.55 + Math.random() * 0.75,
                ph: Math.random() * TAU,
                sp: 0.3 + Math.random() * 0.7,
                rot: Math.random() * TAU,
                rs: (Math.random() - 0.5) * 1.6,
                ang: Math.random() * TAU,
                rad: 40 + Math.random() * 170
            });
        }
    }

    function resize() {
        W = window.innerWidth;
        H = window.innerHeight;
        narrow = W < 800;
        dpr = lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        make(lowPower ? 14 : (narrow ? 16 : 28));
    }
    resize();
    window.addEventListener("resize", resize);

    function path(b, s) {
        ctx.beginPath();
        if (b.type === 0) {                      // bolt head (hexagon)
            for (var k = 0; k < 6; k++) {
                var a = (k / 6) * TAU;
                if (k === 0) ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s);
                else ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
            }
            ctx.closePath();
        } else if (b.type === 1) {               // washer (ring)
            ctx.arc(0, 0, s, 0, TAU);
            ctx.arc(0, 0, s * 0.45, 0, TAU, true);
        } else if (b.type === 2) {               // metal shard
            ctx.moveTo(-s, -s * 0.35);
            ctx.lineTo(s, 0);
            ctx.lineTo(-s * 0.2, s * 0.55);
            ctx.closePath();
        } else {                                  // tiny gear
            for (var t = 0; t < 8; t++) {
                var a0 = (t / 8) * TAU, a1 = a0 + TAU / 16;
                ctx.lineTo(Math.cos(a0) * s, Math.sin(a0) * s);
                ctx.lineTo(Math.cos(a1) * s, Math.sin(a1) * s);
                ctx.lineTo(Math.cos(a1) * s * 0.72, Math.sin(a1) * s * 0.72);
                ctx.lineTo(Math.cos(a0 + TAU / 8) * s * 0.72, Math.sin(a0 + TAU / 8) * s * 0.72);
            }
            ctx.closePath();
            ctx.moveTo(s * 0.25, 0);
            ctx.arc(0, 0, s * 0.25, 0, TAU, true);
        }
    }

    function draw(b, x, y, s, rot, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        path(b, s);
        ctx.fillStyle = b.col;
        ctx.fill("evenodd");
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(74,52,40,.55)";
        ctx.stroke();
        // small highlight
        ctx.beginPath();
        ctx.arc(-s * 0.3, -s * 0.3, Math.max(0.8, s * 0.16), 0, TAU);
        ctx.fillStyle = "rgba(255,255,255,.65)";
        ctx.fill();
        ctx.restore();
    }

    var last = 0, running = false;

    function frame(now) {
        var sy = window.scrollY || window.pageYOffset || 0;
        var heroH = hero.offsetHeight || H;
        var end = heroH + H * 0.75;

        if (sy > end || document.hidden) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            running = false;
            return;
        }
        if (lowPower && now - last < 33) { requestAnimationFrame(frame); return; }
        last = now;

        var t = now / 1000;
        var conv = smooth(heroH * 0.45, heroH + H * 0.15, sy);   // fall into chapter 1
        var fade = 1 - smooth(heroH + H * 0.2, end, sy);

        var tx = narrow ? W * 0.5 : W * 0.72;
        var ty = narrow ? H * 0.42 : H * 0.55;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        for (var i = 0; i < bits.length; i++) {
            var b = bits[i];
            // floating in the hero (parallax: near bits move faster than the page)
            var px = b.x * W + Math.sin(t * b.sp + b.ph) * 16;
            var py = b.y * heroH + Math.cos(t * b.sp * 0.8 + b.ph) * 12 - sy * b.depth;
            // fall into the brake disc position
            var cx = tx + Math.cos(b.ang + t * 0.25) * b.rad * (1 - conv * 0.45);
            var cy = ty + Math.sin(b.ang + t * 0.25) * b.rad * 0.7 * (1 - conv * 0.45);
            var x = px + (cx - px) * conv;
            var y = py + (cy - py) * conv;

            if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
            var s = b.size * (1 - conv * 0.25) * (narrow ? 0.8 : 1);
            var alpha = (0.55 + 0.35 * b.depth) * fade;
            draw(b, x, y, s, b.rot + t * b.rs, alpha);
        }
        requestAnimationFrame(frame);
    }

    function wake() {
        if (running) return;
        var sy = window.scrollY || 0;
        var heroH = hero.offsetHeight || H;
        if (sy > heroH + H * 0.75) return;
        running = true;
        requestAnimationFrame(frame);
    }

    window.addEventListener("scroll", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();
})();
