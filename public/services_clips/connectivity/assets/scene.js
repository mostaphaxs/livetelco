// connectivity: GRID POWER → grid drops, BACKUP (generator + battery) keeps the shelter lit → REDUNDANT FIBRE (one route cut) → grid back
(() => {
  const { C, el, at, iso, D, D2, line, tint, drawable, draw, op, show, box, quad, move, dots, flow, dotAt, setup, label, labShow, run, seg, eo, eio, win, mix, clamp, lerp } = L;
  const svg = document.getElementById("art"), root = document.getElementById("root");
  setup(svg);
  const I = iso(384, 50, 54);

  // fibre routes (on the ground, under the buildings)
  const rA = line(svg, D(I, [[7.6, 4.0], [9.4, 4.0], [9.4, -2.0], [10.4, -2.0]]), { "stroke-width": 2 });
  const rB1 = line(svg, D(I, [[7.6, 5.0], [9.6, 5.0]]), { "stroke-width": 2 });
  const rB2 = line(svg, D(I, [[9.9, 5.0], [10.6, 5.0], [10.6, 6.2], [11.4, 6.2]]), { "stroke-width": 2 });
  const rBgap = line(svg, D(I, [[9.6, 5.0], [9.9, 5.0]]), { "stroke-width": 2 });
  const pathA = el("path", { d: rA.getAttribute("d"), fill: "none" }, svg);
  const pathB = el("path", { d: D(I, [[7.6, 5.0], [10.6, 5.0], [10.6, 6.2], [11.4, 6.2]]), fill: "none" }, svg);
  const dA = dots(svg, C.cyan, 3, 4), dA2 = dots(svg, C.cyan, 3, 4), dB = dots(svg, C.cyan, 3, 4);
  const cut = el("g", {}, svg);
  { const q = I(9.75, 5.0); line(cut, `M${q[0] - 9} ${q[1] - 9} L${q[0] + 9} ${q[1] + 9} M${q[0] + 9} ${q[1] - 9} L${q[0] - 9} ${q[1] + 9}`, { stroke: C.red, "stroke-width": 3 }); }
  const cutRing = el("ellipse", { fill: "none", stroke: C.red, "stroke-width": 2 }, svg);
  const cutAt = I(9.75, 5.0);

  // POPs
  const popA = box(svg, I, 10.4, -2.5, 0, 1.0, 1.0, 0.9);
  const shelter = box(svg, I, 5.2, 3.6, 0, 2.4, 1.8, 1.5);
  const led = el("circle", { r: 5, fill: C.green, filter: "url(#glow)" }, svg);
  { const q = I(6.9, 5.4, 1.15); at(led, { cx: q[0], cy: q[1] }); }
  const door = line(svg, D(I, [[5.6, 5.4, 0], [5.6, 5.4, 1.05], [6.3, 5.4, 1.05], [6.3, 5.4, 0]]));
  const popB = box(svg, I, 11.4, 5.7, 0, 1.0, 1.0, 0.9);

  // backup: generator + battery in front of the shelter
  const cabG = line(svg, D(I, [[5.75, 6.5], [5.75, 5.4]]));
  const cabB = line(svg, D(I, [[7.0, 6.5], [7.0, 5.4]]));
  const gen = box(svg, I, 5.3, 6.5, 0, 0.9, 0.9, 0.75);
  const stack = line(svg, D(I, [[5.55, 6.75, 0.75], [5.55, 6.75, 1.2]]), { "stroke-width": 3 });
  const bat = box(svg, I, 6.6, 6.5, 0, 0.8, 0.9, 0.55);
  const batMarks = line(svg, (() => { const p = I(6.85, 7.4, 0.3), m = I(7.2, 7.4, 0.3); return `M${p[0] - 6} ${p[1]} h12 M${p[0]} ${p[1] - 6} v12 M${m[0] - 6} ${m[1]} h12`; })());
  const dG = dots(svg, C.amber, 1, 3.5), dBt = dots(svg, C.amber, 1, 3.5);

  // grid pylon + line
  const PB = I(1.0, 6.4);
  const pylon = el("g", {}, svg);
  {
    const H = 196, bw = 26, tw = 7;
    const xAt = (h, s) => PB[0] + s * lerp(bw, tw, h / H);
    let d = `M${xAt(0, -1)} ${PB[1]} L${xAt(H, -1)} ${PB[1] - H} M${xAt(0, 1)} ${PB[1]} L${xAt(H, 1)} ${PB[1] - H}`;
    const lv = [0, 40, 78, 112, 142, 168];
    for (let i = 0; i < lv.length - 1; i++) d += ` M${xAt(lv[i], -1)} ${PB[1] - lv[i]} L${xAt(lv[i + 1], 1)} ${PB[1] - lv[i + 1]} M${xAt(lv[i], 1)} ${PB[1] - lv[i]} L${xAt(lv[i + 1], -1)} ${PB[1] - lv[i + 1]} M${xAt(lv[i + 1], -1)} ${PB[1] - lv[i + 1]} L${xAt(lv[i + 1], 1)} ${PB[1] - lv[i + 1]}`;
    d += ` M${PB[0] - 44} ${PB[1] - 150} L${PB[0] + 44} ${PB[1] - 150} M${PB[0] - 30} ${PB[1] - 178} L${PB[0] + 30} ${PB[1] - 178}`;
    d += ` M${PB[0] + 44} ${PB[1] - 150} l0 12 M${PB[0] - 44} ${PB[1] - 150} l0 12 M${PB[0] + 30} ${PB[1] - 178} l0 12 M${PB[0] - 30} ${PB[1] - 178} l0 12`;
    line(pylon, d);
  }
  const A0 = [PB[0] + 44, PB[1] - 138], A1 = I(5.2, 4.5, 1.25);
  const wireD = `M${A0[0]} ${A0[1]} Q ${(A0[0] + A1[0]) / 2} ${Math.max(A0[1], A1[1]) + 46} ${A1[0]} ${A1[1]}`;
  const wire = line(svg, wireD, { "stroke-width": 2 });
  const dW = dots(svg, C.amber, 4, 4);

  const labs = [label(root, "GRID POWER", 70, 548, { dot: C.amber }), label(root, "BACKUP", 70, 548, { dot: C.amber }), label(root, "REDUNDANT FIBRE", 70, 548, { dot: C.cyan })];
  const qa = I(11.4, -2.5, 0.9), qb = I(12.4, 5.7, 0.9);
  const lPA = label(root, "POP A", qa[0] + 26, qa[1] - 30, { dot: C.cyan, size: 32 });
  const lPB = label(root, "POP B", qb[0] + 26, qb[1] - 10, { dot: C.cyan, size: 32 });

  // deterministic flicker when the grid drops (3.0 → 3.45) and returns (9.6 → 9.85)
  function grid(t) {
    if (t < 3.0 || t >= 9.85) return 1;
    if (t < 3.45) { const k = Math.floor((t - 3.0) / 0.075); return [0.25, 1, 0.1, 0.7, 0, 0.35][k] ?? 0; }
    if (t < 9.6) return 0;
    const k = Math.floor((t - 9.6) / 0.0625); return [0.5, 0, 0.8, 1][k] ?? 1;
  }

  function render(t) {
    const g = grid(t);
    at(wire, { stroke: mix(C.dim, C.amber, 0.25 + 0.6 * g) });
    flow(dW, wire, t, 1.5, g);
    labShow(labs[0], win(t, 0.4, 2.8));

    // backup on while the grid is off
    const bk = eo(seg(t, 3.0, 3.2)) * (1 - eio(seg(t, 9.85, 10.4)));
    gen.set(C.amber, bk); bat.set(C.amber, bk);
    tint(stack, C.amber, bk); tint(batMarks, C.amber, bk);
    tint(cabG, C.amber, bk); tint(cabB, C.amber, bk);
    flow(dG, cabG, t, 0.75, bk, { reverse: true });
    flow(dBt, cabB, t, 0.75, bk, { reverse: true });
    labShow(labs[1], win(t, 3.3, 5.5));

    // shelter never goes dark
    shelter.set(C.cyan, 0.42); tint(door, C.cyan, 0.42);
    op(led, 0.85 + 0.15 * Math.cos(t * Math.PI));

    // fibre
    const fk = eo(seg(t, 5.6, 6.1)) * (1 - eio(seg(t, 10.0, 10.7)));
    const cutK = seg(t, 7.3, 7.35) * (1 - eio(seg(t, 9.3, 9.9)));
    const bCol = mix(C.cyan, C.red, cutK);
    tint(rA, C.cyan, fk);
    [rB1, rB2].forEach((r) => at(r, { stroke: mix(C.L, bCol, fk) }));
    at(rBgap, { stroke: mix(C.L, C.cyan, fk) }); show(rBgap, 1 - cutK);
    at(rB2, { opacity: (1 - 0.6 * cutK).toFixed(3) });
    show(cut, cutK);
    const ru = seg(t, 7.3, 8.1);
    at(cutRing, { cx: cutAt[0], cy: cutAt[1], rx: (8 + 40 * eo(ru)).toFixed(2), ry: (5 + 23 * eo(ru)).toFixed(2) }); show(cutRing, ru > 0 && ru < 1 ? 1 - ru : 0);
    popA.set(C.cyan, fk); popB.set(C.cyan, fk * (1 - 0.6 * cutK));
    const traf = win(t, 6.0, 9.6, 0.4);
    flow(dA, pathA, t, 1.2, traf);
    flow(dA2, pathA, t + 0.2, 1.2, traf * eo(seg(t, 7.5, 7.9)));
    // B: dots stop at the cut (they never pass it once it is cut)
    const cutU = 0.47;
    flow(dB, pathB, t, 1.2, traf * (1 - cutK), {});
    if (cutK > 0) dB.forEach((c) => c.setAttribute("visibility", "hidden"));
    labShow(labs[2], win(t, 5.7, 9.2));
    labShow(lPA, win(t, 5.8, 9.4)); labShow(lPB, win(t, 5.95, 9.4));
  }
  run("main", window.DUR, render);
})();
