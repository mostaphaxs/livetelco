// colocation: empty compound → SHARED (3 operator zones on one shelter + power) → DEDICATED (whole site cyan) → back
(() => {
  const { C, el, at, iso, D, D2, line, tint, drawable, draw, op, show, box, quad, dish, scaleAt, dots, flow, setup, label, labShow, run, seg, eo, eio, win, mix, clamp } = L;
  const svg = document.getElementById("art"), root = document.getElementById("root");
  setup(svg);
  const I = iso(700, 205, 60);
  const FH = 0.55; // fence height
  const X1 = 12, Y1 = 8;

  // ground of the compound
  const ground = el("path", { d: D(I, quad(0, 0, X1, Y1), true), "stroke-width": 2, "stroke-linejoin": "round" }, svg);

  // zones (drawn on the ground)
  const ZC = [C.cyan, C.violet, C.green];
  const zones = [0, 1, 2].map((i) => {
    const x0 = 3.2 + i * 3;
    return el("path", { d: D(I, quad(x0, 0.35, 2.6, 6.55), true), "stroke-width": 2, "stroke-dasharray": "7 7", "stroke-linejoin": "round", fill: C.bg, stroke: ZC[i] }, svg);
  });

  // fence helpers
  function fencePath(a, b, step = 1) {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    let d = D(I, [[a[0], a[1], FH], [b[0], b[1], FH]]) + " " + D(I, [[a[0], a[1], FH * 0.5], [b[0], b[1], FH * 0.5]]);
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n;
      d += " " + D(I, [[x, y, 0], [x, y, FH]]);
    }
    return d;
  }
  const fenceBack = [line(svg, fencePath([0, 0], [X1, 0])), line(svg, fencePath([0, 0], [0, Y1]))];

  const TR = (pts) => drawable(line(svg, D(I, pts.map((q) => [q[0], q[1], FH])), { stroke: C.cyan }));
  const trA = TR([[0, 0], [X1, 0]]), trC = TR([[0, Y1], [0, 0]]);
  const tipBack = el("circle", { r: 5, fill: C.cyan, filter: "url(#glow)" }, svg);
  // facilities on the left side
  const shelter = box(svg, I, 0.5, 0.6, 0, 1.6, 2.4, 1.3);
  const power = box(svg, I, 0.5, 3.7, 0, 1.4, 1.2, 0.9);
  const bolt = line(svg, "", { "stroke-width": 2 });
  {
    const c = I(1.2, 4.9, 0.45); // front face centre of the power block
    at(bolt, { d: D2([[c[0] + 4, c[1] - 16], [c[0] - 5, c[1] + 1], [c[0] + 4, c[1] + 1], [c[0] - 4, c[1] + 17]]) });
  }
  const secp = box(svg, I, 0.6, 6.3, 0, 1.0, 1.0, 1.15);
  const secWin = line(svg, D(I, [[0.75, 7.3, 0.75], [1.45, 7.3, 0.75]]), {});

  // shared cabling: each zone → junction → shelter + power
  const J = [2.75, 4.3];
  const lanes = [7.2, 7.45, 7.7], bus = [3.0, 2.75, 2.5];
  const runs = [0, 1, 2].map((i) => {
    const xs = 4.5 + i * 3;
    return drawable(line(svg, D(I, [[xs, 6.9], [xs, lanes[i]], [bus[i], lanes[i]], [bus[i], 4.75], J]), { stroke: ZC[i] }));
  });
  const stubS = drawable(line(svg, D(I, [J, [2.4, J[1]], [2.4, 2.4], [2.1, 2.4]])));
  const stubP = drawable(line(svg, D(I, [J, [1.9, J[1]]])));
  const jdot = el("circle", { r: 5, fill: C.L }, svg);
  { const q = I(J[0], J[1]); at(jdot, { cx: q[0], cy: q[1] }); }
  const runDots = runs.map((p, i) => dots(svg, ZC[i], 3, 4));
  const stubDotsS = dots(svg, "#ffffff", 2, 3.6), stubDotsP = dots(svg, C.amber, 2, 3.6);

  // antennas
  const DSP = [[0, 4.5, 2.0], [0, 4.5, 5.0], [1, 7.5, 3.4], [2, 10.5, 2.0], [2, 10.5, 5.0]];
  const dishes = DSP.map(([z, x, y], j) => ({ z, j, d: dish(svg, I, x, y, { R: 44, hp: 46, th: -58, pw: 0.42, ph: 0.22 }) }));

  // front fence (in front of the yard)
  const fenceFront = [line(svg, fencePath([X1, 0], [X1, Y1])), line(svg, fencePath([0, Y1], [X1, Y1]))];

  // step-1 survey trace along the top rail
  const trB = TR([[X1, 0], [X1, Y1], [0, Y1]]);
  const traces = [[trA, 0, 0.3], [trB, 0.3, 0.8], [trC, 0.8, 1]];
  const tip = el("circle", { r: 5, fill: C.cyan, filter: "url(#glow)" }, svg);

  // labels
  const lSh = label(root, "SHARED", 120, 96, { dot: C.L });
  const lDe = label(root, "DEDICATED", 120, 96, { dot: C.cyan });
  const lOp = ["OPERATOR A", "OPERATOR B", "OPERATOR C"].map((s, i) => label(root, s, 1480, 104 + i * 74, { dot: ZC[i], anchor: "r", size: 40 }));

  function render(t) {
    // step 1 — survey trace
    const tp = eo(seg(t, 0.3, 1.8));
    traces.forEach(([p, a, b]) => { draw(p, seg(tp, a, b)); op(p, 1 - seg(t, 1.9, 2.6)); });
    { const [p, a, b] = traces.find(([, a, b]) => tp <= b) || traces[2]; const q = p.getPointAtLength(seg(tp, a, b) * p.getTotalLength());
      const front = p === trB, v = win(t, 0.3, 1.75, 0.2);
      at(tip, { cx: q.x, cy: q.y }); at(tipBack, { cx: q.x, cy: q.y }); show(tip, front ? v : 0); show(tipBack, front ? 0 : v); }

    // dedicated factor
    const dk = eo(seg(t, 7.0, 7.9)) * (1 - eio(seg(t, 9.9, 10.9)));
    at(ground, { fill: mix(mix(C.bg, C.line, 0.035), mix(C.bg, C.cyan, 0.1), dk), stroke: mix(C.dim, C.cyan, dk) });
    [...fenceBack, ...fenceFront].forEach((p) => tint(p, C.cyan, dk));

    // zones
    const zk = [0, 1, 2].map((i) => eo(seg(t, 2.7 + i * 0.25, 3.25 + i * 0.25)) * (1 - eio(seg(t, 6.7, 7.5))));
    zones.forEach((z, i) => { at(z, { fill: mix(C.bg, ZC[i], 0.13 * zk[i]) }); at(z, { "stroke-opacity": zk[i].toFixed(4) }); show(z, zk[i] > 0.001 ? 1 : 0); });
    lOp.forEach((l, i) => labShow(l, win(t, 2.8 + i * 0.25, 6.6)));

    // antennas: rise in their zone, then turn cyan when the site is dedicated
    dishes.forEach(({ z, j, d }) => {
      const a = 3.05 + z * 0.25 + (j % 2) * 0.12;
      const s = eo(seg(t, a, a + 0.6)) * (1 - eio(seg(t, 10.0, 10.8)));
      scaleAt(d.g, d.base[0], d.base[1], Math.max(0.001, s));
      show(d.g, Math.min(1, s * 1.6));
      const k = Math.max(zk[z], dk);
      d.update(-58, mix(ZC[z], C.cyan, dk), k);
    });

    // shared lines + traffic
    const fade = 1 - eio(seg(t, 6.6, 7.2));
    runs.forEach((p, i) => { draw(p, eo(seg(t, 4.0 + i * 0.2, 4.75 + i * 0.2))); op(p, fade); });
    draw(stubS, eo(seg(t, 4.7, 5.05))); op(stubS, fade);
    draw(stubP, eo(seg(t, 4.85, 5.2))); op(stubP, fade);
    show(jdot, eo(seg(t, 4.55, 4.75)) * fade);
    const fa = win(t, 5.1, 6.35, 0.35);
    runs.forEach((p, i) => flow(runDots[i], p, t, 1.25, fa));
    flow(stubDotsS, stubS, t, 0.9, fa);
    flow(stubDotsP, stubP, t, 0.9, fa, { reverse: true });
    labShow(lSh, win(t, 4.0, 6.5));

    // facilities: brief pulse in step 1, lit for the dedicated site
    const pulse = (a) => 0.55 * win(t, a, a + 0.25, 0.25);
    const off = 1 - eio(seg(t, 9.9, 10.9));
    const shareK = 0.45 * eo(seg(t, 4.9, 5.3)) * fade;
    shelter.set(C.cyan, Math.max(pulse(1.75), shareK, eo(seg(t, 7.9, 8.3)) * off));
    power.set(C.amber, Math.max(pulse(2.0), shareK, eo(seg(t, 8.2, 8.6)) * off));
    tint(bolt, C.amber, Math.max(pulse(2.0), shareK, eo(seg(t, 8.2, 8.6)) * off));
    const sk = Math.max(pulse(2.25), eo(seg(t, 8.5, 8.9)) * off);
    secp.set(C.cyan, sk); tint(secWin, C.cyan, sk);
    labShow(lDe, win(t, 7.3, 9.6));
  }
  run("main", window.DUR, render);
})();
