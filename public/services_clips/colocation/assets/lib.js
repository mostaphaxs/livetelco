// Shared line-art helpers for the LiveTelco service clips.
// Everything is drawn from a pure render(t) function, so any frame can be seeked and the loop is exact.
(function () {
  const C = {
    bg: "#0b1220", line: "#c9d2de", cyan: "#07b6ff", amber: "#e8962e",
    green: "#2fd39a", red: "#ff5d5d", violet: "#8b7cf6",
  };
  const NS = "http://www.w3.org/2000/svg";
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (p) => { p = clamp(p); return 1 - Math.pow(1 - p, 3); };
  const eio = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  // rises over [a, a+r], falls over [b, b+r]
  const win = (t, a, b, r = 0.45) => eo(seg(t, a, a + r)) * (1 - eio(seg(t, b, b + r)));
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (c1, c2, p) => {
    const a = hx(c1), b = hx(c2);
    return "#" + a.map((v, i) => Math.round(lerp(v, b[i], clamp(p))).toString(16).padStart(2, "0")).join("");
  };
  C.L = mix(C.bg, C.line, 0.7); // the line colour at 70 % over the background, as a solid colour
  C.dim = mix(C.bg, C.line, 0.28);

  function el(tag, a, p) {
    const e = document.createElementNS(NS, tag);
    if (a) for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function at(e, a) { for (const k in a) e.setAttribute(k, a[k]); return e; }
  const f = (v) => (+v).toFixed(2);

  function iso(cx, cy, S) {
    const g = (x, y, z = 0) => [cx + (x - y) * 0.8660254 * S, cy + (x + y) * 0.5 * S - z * S];
    g.S = S; return g;
  }
  const P = (I, p) => I(p[0], p[1], p[2] || 0);
  const D = (I, arr, close) => arr.map((p, i) => { const q = P(I, p); return (i ? "L" : "M") + f(q[0]) + " " + f(q[1]); }).join(" ") + (close ? " Z" : "");
  const D2 = (arr, close) => arr.map((q, i) => (i ? "L" : "M") + f(q[0]) + " " + f(q[1])).join(" ") + (close ? " Z" : "");

  function line(p, d, o) {
    return el("path", Object.assign({ d, fill: "none", stroke: C.L, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, o || {}), p);
  }
  const tint = (e, col, k, attr = "stroke") => e.setAttribute(attr, mix(C.L, col, k));
  function drawable(e) { e.setAttribute("pathLength", "1"); return e; }
  function draw(e, p) {
    if (p <= 0.0005) { e.setAttribute("visibility", "hidden"); return; }
    e.setAttribute("visibility", "visible");
    if (p >= 0.9995) { e.removeAttribute("stroke-dasharray"); e.removeAttribute("stroke-dashoffset"); return; }
    at(e, { "stroke-dasharray": "1 1", "stroke-dashoffset": (1 - p).toFixed(5) });
  }
  const op = (e, v) => e.setAttribute("opacity", clamp(v).toFixed(4));
  const show = (e, v) => { op(e, v); e.setAttribute("visibility", v <= 0.001 ? "hidden" : "visible"); };

  // isometric cuboid with opaque flat faces (dark tints) so it hides what is behind it
  function box(p, I, x, y, z, w, d, h) {
    const g = el("g", {}, p);
    const fl = [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]];
    const fr = [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]];
    const tp = [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]];
    const sh = [0.1, 0.05, 0.16];
    const faces = [fl, fr, tp].map((q) => el("path", { d: D(I, q, true), "stroke-width": 2, "stroke-linejoin": "round" }, g));
    const b = {
      g, faces, top: (u, v) => I(x + w * u, y + d * v, z + h),
      set(col, k, extra = 0.1) {
        const s = mix(C.L, col, k);
        faces.forEach((fc, i) => at(fc, { stroke: s, fill: mix(mix(C.bg, C.line, sh[i]), mix(C.bg, col, sh[i] + extra), k) }));
      },
    };
    b.set(C.line, 0);
    return b;
  }

  // flat iso slab outline on the ground (for zones, pads)
  function quad(x, y, w, d, z = 0) { return [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]; }

  // antenna: mount (pedestal + mast) and reflector, aimed by a screen angle in degrees
  function dish(p, I, x, y, o = {}) {
    const R = o.R || 34, hp = o.hp || 40, ph = o.ph || 0.3, pw = o.pw || 0.6;
    const g = el("g", {}, p);
    const gm = el("g", {}, g), gr = el("g", {}, g);
    const ped = box(gm, I, x - pw / 2, y - pw / 2, 0, pw, pw, ph);
    const [bx, by] = I(x, y, ph);
    const mast = line(gm, D2([[bx, by], [bx, by - hp]]));
    const yoke = line(gr, "");
    const bowl = el("path", { "stroke-width": 2, "stroke-linejoin": "round" }, gr);
    const rim = el("ellipse", { "stroke-width": 2 }, gr);
    const struts = line(gr, "");
    const feed = el("circle", { r: 3.2 }, gr);
    const d = {
      g, gm, gr, ped, base: [bx, by], R,
      pivot: [bx, by - hp],
      feedAt: [0, 0],
      update(th, col = C.line, k = 0) {
        const a = (th * Math.PI) / 180, n = [Math.cos(a), Math.sin(a)], q = [-n[1], n[0]];
        const Pv = [bx, by - hp];
        const Rc = [Pv[0] + n[0] * R * 0.25, Pv[1] + n[1] * R * 0.25];
        const A = [Rc[0] + q[0] * R, Rc[1] + q[1] * R], B = [Rc[0] - q[0] * R, Rc[1] - q[1] * R];
        const Q = [Rc[0] - n[0] * R * 0.95, Rc[1] - n[1] * R * 0.95];
        const back = [Rc[0] - n[0] * R * 0.475, Rc[1] - n[1] * R * 0.475];
        const F = [Rc[0] + n[0] * R * 0.85, Rc[1] + n[1] * R * 0.85];
        d.feedAt = F;
        const s = mix(C.L, col, k);
        at(yoke, { d: D2([Pv, back]), stroke: s });
        at(bowl, { d: `M${f(A[0])} ${f(A[1])} Q${f(Q[0])} ${f(Q[1])} ${f(B[0])} ${f(B[1])} Z`, stroke: s, fill: mix(mix(C.bg, C.line, 0.1), mix(C.bg, col, 0.16), k) });
        at(rim, { cx: f(Rc[0]), cy: f(Rc[1]), rx: f(R), ry: f(R * 0.3), transform: `rotate(${f(th + 90)} ${f(Rc[0])} ${f(Rc[1])})`, stroke: s, fill: mix(mix(C.bg, C.line, 0.05), mix(C.bg, col, 0.24), k) });
        const A2 = [Rc[0] + q[0] * R * 0.8, Rc[1] + q[1] * R * 0.8], B2 = [Rc[0] - q[0] * R * 0.8, Rc[1] - q[1] * R * 0.8];
        at(struts, { d: D2([A2, F, B2]), stroke: s });
        at(feed, { cx: f(F[0]), cy: f(F[1]), fill: s });
        at(mast, { stroke: s });
        ped.set(col, k);
      },
    };
    d.update(o.th == null ? -60 : o.th);
    return d;
  }

  // scale a group around a point
  function scaleAt(g, x, y, s, dx = 0, dy = 0) {
    g.setAttribute("transform", `translate(${f(x + dx)} ${f(y + dy)}) scale(${s.toFixed(4)}) translate(${f(-x)} ${f(-y)})`);
  }
  const move = (g, dx, dy) => g.setAttribute("transform", `translate(${f(dx)} ${f(dy)})`);

  // glowing dots that travel along a path; n dots, one lap per `period` seconds
  function dots(p, col, n, r = 4) {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(el("circle", { r, fill: col, filter: "url(#glow)", visibility: "hidden" }, p));
    return arr;
  }
  function flow(arr, path, t, period, alpha, opt = {}) {
    const L = path.getTotalLength(), n = arr.length;
    arr.forEach((c, i) => {
      let u = ((t / period + i / n) % 1 + 1) % 1;
      if (opt.reverse) u = 1 - u;
      if (opt.maxU != null && u > opt.maxU) { show(c, 0); return; }
      const edge = Math.min(1, u / 0.08, (1 - u) / 0.08);
      const pt = path.getPointAtLength(u * L);
      at(c, { cx: f(pt.x), cy: f(pt.y) });
      show(c, alpha * edge);
      if (opt.col) c.setAttribute("fill", opt.col);
    });
  }
  // one dot moving along a path from u0 to u1
  function dotAt(c, path, u, alpha) {
    const pt = path.getPointAtLength(clamp(u) * path.getTotalLength());
    at(c, { cx: f(pt.x), cy: f(pt.y) });
    show(c, alpha);
  }

  // marker for a person (no face): ring + dot
  function person(p, col) {
    const g = el("g", {}, p);
    const halo = el("ellipse", { rx: 16, ry: 9, fill: "none", stroke: col, "stroke-width": 2, opacity: 0.5 }, g);
    const body = el("path", { d: "M-7 0 L0 -26 L7 0 Z", fill: mix(C.bg, col, 0.25), stroke: col, "stroke-width": 2, "stroke-linejoin": "round" }, g);
    const head = el("circle", { cx: 0, cy: -33, r: 6.5, fill: col }, g);
    return { g, halo, body, head };
  }

  function setup(svg) {
    const defs = el("defs", {}, svg);
    const flt = el("filter", { id: "glow", x: "-200%", y: "-200%", width: "500%", height: "500%" }, defs);
    el("feGaussianBlur", { stdDeviation: 3.2, result: "b" }, flt);
    const m = el("feMerge", {}, flt);
    el("feMergeNode", { in: "b" }, m); el("feMergeNode", { in: "SourceGraphic" }, m);
    const f2 = el("filter", { id: "soft", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    el("feGaussianBlur", { stdDeviation: 6, result: "b" }, f2);
    const m2 = el("feMerge", {}, f2);
    el("feMergeNode", { in: "b" }, m2); el("feMergeNode", { in: "SourceGraphic" }, m2);
    return defs;
  }

  // HTML label: small coloured square + uppercase text
  function label(stage, text, x, y, o = {}) {
    const d = document.createElement("div");
    d.className = "lab" + (o.anchor ? " " + o.anchor : "");
    d.style.left = x + "px"; d.style.top = y + "px";
    if (o.size) d.style.fontSize = o.size + "px";
    d.innerHTML = (o.dot ? `<i style="background:${o.dot}"></i>` : "") + `<span>${text}</span>`;
    stage.appendChild(d);
    return d;
  }
  function labShow(d, v) {
    d.style.opacity = clamp(v).toFixed(4);
    const base = d.classList.contains("c") ? "translateX(-50%) " : d.classList.contains("r") ? "translateX(-100%) " : "";
    d.style.transform = base + `translateY(${((1 - eo(v)) * 12).toFixed(2)}px)`;
    d.style.visibility = v <= 0.001 ? "hidden" : "visible";
  }

  // register a seek-safe timeline that calls render(t)
  function run(id, DUR, render) {
    render(0);
    const proxy = { t: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.to(proxy, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(proxy.t) }, 0);
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    window.__render = render;
  }

  window.L = { C, el, at, f, iso, D, D2, P, line, tint, drawable, draw, op, show, box, quad, dish, scaleAt, move, dots, flow, dotAt, person, setup, label, labShow, run, clamp, lerp, seg, eo, eio, win, mix };
})();
