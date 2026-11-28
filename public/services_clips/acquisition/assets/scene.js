// acquisition: map + pin (FIND LAND) → zoom to plot, dashed survey → PERMITS stamp → BUILD → zoom back out
(() => {
  const { C, el, at, iso, D, D2, line, tint, drawable, draw, op, show, box, quad, scaleAt, move, setup, label, labShow, run, seg, eo, eio, win, mix, clamp, lerp } = L;
  const svg = document.getElementById("art"), root = document.getElementById("root");
  setup(svg);
  el("style", {}, svg).textContent = ".nss path,.nss ellipse,.nss rect,.nss circle{vector-effect:non-scaling-stroke}";
  const CX = 640, CY = 352; // zoom centre = pin tip

  // ---------- map ----------
  const map = el("g", { class: "nss" }, svg);
  const Im = iso(CX - 65.8, CY - 228, 38);
  const REG = [[0.8, 1.2], [3.5, 0.2], [6, 0.9], [8.6, 0.1], [11.8, 0.7], [13.6, 2.6], [12.7, 5.2], [14, 7.6], [12.2, 9.8], [9.1, 9.3], [6.6, 10.2], [3.4, 9.6], [1.2, 8.4], [0.2, 5.6], [1.4, 3.6]];
  el("path", { d: D(Im, REG, true), fill: mix(C.bg, C.line, 0.045), stroke: C.L, "stroke-width": 2, "stroke-linejoin": "round" }, map);
  line(map, D(Im, [[0.6, 4.6], [4, 4.2], [7.8, 6.6], [13.2, 6.2]]), { stroke: C.dim, "stroke-dasharray": "10 7" });
  line(map, D(Im, [[6.3, 0.6], [6.0, 3.6], [9.6, 4.4], [10.4, 9.4]]), { stroke: C.dim, "stroke-dasharray": "10 7" });
  line(map, `M${Im(2.6, 9.7)[0]} ${Im(2.6, 9.7)[1]} C ${Im(3.4, 6)[0]} ${Im(3.4, 6)[1]}, ${Im(2, 4)[0]} ${Im(2, 4)[1]}, ${Im(3.2, 0.4)[0]} ${Im(3.2, 0.4)[1]}`, { stroke: mix(C.bg, C.cyan, 0.35) });
  [[10.5, 2.5], [4.2, 7.4], [11.2, 8.1]].forEach(([x, y]) => { const q = Im(x, y); el("circle", { cx: q[0], cy: q[1], r: 4, fill: C.dim }, map); });

  // ---------- plot (zoomed in) ----------
  const plot = el("g", { class: "nss" }, svg);
  const Ip = iso(CX - 75.3, CY - 188.5, 58);
  const PW = 8, PD = 5;
  const plotGround = el("path", { d: D(Ip, quad(0, 0, PW, PD), true), "stroke-width": 0 }, plot);
  // dashed survey boundary, drawn as many small dashes so it can "draw itself"
  let dd = "";
  const per = [[0, 0], [PW, 0], [PW, PD], [0, PD], [0, 0]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [per[i], per[i + 1]], L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L0 / 0.36);
    for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 0.55) / n; dd += " " + D(Ip, [[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)]]); }
  }
  const survey = drawable(line(plot, dd, { stroke: C.cyan }));
  const stakes = per.slice(0, 4).map(([x, y]) => {
    const g = el("g", {}, plot);
    line(g, D(Ip, [[x, y, 0], [x, y, 0.75]]), { stroke: C.cyan });
    const tp = Ip(x, y, 0.75);
    el("path", { d: `M${tp[0]} ${tp[1]} l16 6 l-16 6 Z`, fill: C.cyan }, g);
    return g;
  });
  // build: power line from the left, shelter, pads, fence
  const poles = [[-3.6, 2.4], [-1.6, 2.4]].map(() => line(plot, ""));
  const wire = drawable(line(plot, "", { stroke: C.amber }));
  const shelter = el("g", {}, plot);
  const pads = [el("g", {}, plot), el("g", {}, plot)];
  const fence = line(plot, "");
  let shelterBox = null;

  // ---------- permit document + stamp (screen space) ----------
  const DX = 990, DY = 150;
  const doc = el("g", {}, svg);
  el("path", { d: `M${DX} ${DY} h108 l34 34 v150 h-142 Z M${DX + 108} ${DY} v34 h34`, fill: mix(C.bg, C.line, 0.07), stroke: C.L, "stroke-width": 2, "stroke-linejoin": "round" }, doc);
  [0, 1, 2, 3].forEach((i) => line(doc, D2([[DX + 20, DY + 58 + i * 24], [DX + (i === 3 ? 80 : 120), DY + 58 + i * 24]]), { stroke: C.dim, "stroke-width": 5 }));
  const sMark = el("circle", { cx: DX + 96, cy: DY + 140, r: 30, fill: "none", "stroke-width": 3 }, doc);
  const sTick = drawable(line(doc, D2([[DX + 82, DY + 141], [DX + 93, DY + 152], [DX + 112, DY + 128]]), { stroke: C.green, "stroke-width": 4 }));
  const stamp = el("g", {}, svg);
  el("path", { d: `M${DX + 70} ${DY + 102} h52 v14 h-52 Z M${DX + 84} ${DY + 102} v-22 h24 v22 M${DX + 78} ${DY + 80} a18 14 0 0 1 36 0 Z`, fill: mix(C.bg, C.cyan, 0.2), stroke: C.cyan, "stroke-width": 2, "stroke-linejoin": "round" }, stamp);

  // ---------- pin (screen space) ----------
  const pin = el("g", {}, svg);
  const pinShadow = el("ellipse", { cx: CX, cy: CY, rx: 14, ry: 6, fill: mix(C.bg, C.cyan, 0.35) }, svg);
  svg.insertBefore(pinShadow, pin);
  el("path", { d: `M${CX} ${CY} C ${CX - 6} ${CY - 18}, ${CX - 22} ${CY - 30}, ${CX - 22} ${CY - 46} A22 22 0 1 1 ${CX + 22} ${CY - 46} C ${CX + 22} ${CY - 30}, ${CX + 6} ${CY - 18}, ${CX} ${CY} Z`, fill: mix(C.bg, C.cyan, 0.25), stroke: C.cyan, "stroke-width": 2.5, "stroke-linejoin": "round" }, pin);
  el("circle", { cx: CX, cy: CY - 46, r: 8, fill: C.cyan }, pin);
  const ripple = el("ellipse", { cx: CX, cy: CY, fill: "none", stroke: C.cyan, "stroke-width": 2 }, svg);

  const labs = ["FIND LAND", "PERMITS", "BUILD"].map((s, i) => label(root, s, 70, 56, { dot: [C.cyan, C.green, C.cyan][i] }));

  function render(t) {
    // zoom: in 2.4→3.4, out 9.9→11.0
    const zin = eio(seg(t, 2.4, 3.4)), zout = eio(seg(t, 9.9, 11.0));
    const z = zin * (1 - zout); // 0 = map, 1 = plot
    scaleAt(map, CX, CY, Math.pow(6, z));
    op(map, 1 - eo(seg(z, 0.35, 0.9)));
    scaleAt(plot, CX, CY, Math.max(0.001, Math.pow(6, z - 1)));
    show(plot, eo(seg(z, 0.25, 0.85)));

    // pin drop + ripple
    const drop = eo(seg(t, 0.6, 1.25));
    const pinV = eo(seg(t, 0.6, 0.8)) * (1 - eo(seg(t, 3.2, 3.6)));
    move(pin, 0, -150 * (1 - drop));
    show(pin, pinV);
    at(pinShadow, { rx: (14 * drop).toFixed(2), ry: (6 * drop).toFixed(2) }); show(pinShadow, pinV);
    const ru = seg(t, 1.2, 2.1);
    at(ripple, { rx: (14 + 70 * eo(ru)).toFixed(2), ry: (6 + 30 * eo(ru)).toFixed(2) }); show(ripple, ru > 0 && ru < 1 ? 1 - ru : 0);
    labShow(labs[0], win(t, 0.5, 2.4));

    // survey
    at(plotGround, { fill: mix(C.bg, C.line, 0.04 + 0.03 * eo(seg(t, 3.6, 4.9))) });
    stakes.forEach((g, i) => show(g, eo(seg(t, 3.3 + i * 0.12, 3.6 + i * 0.12)) * (1 - eo(seg(t, 7.2, 7.6)))));
    draw(survey, eo(seg(t, 3.6, 4.9)));
    op(survey, 1 - 0.55 * eo(seg(t, 7.3, 8.0)));

    // permits
    const dv = win(t, 5.0, 7.1, 0.4);
    show(doc, dv);
    const sd = seg(t, 5.55, 5.95), su = seg(t, 6.05, 6.45);
    const sy = -110 * (1 - eio(sd)) - 110 * eio(su);
    move(stamp, 0, sy + 10 * Math.sin(Math.PI * seg(t, 5.95, 6.1)));
    show(stamp, win(t, 5.4, 6.3, 0.25) * dv);
    const marked = seg(t, 5.95, 6.0);
    at(sMark, { stroke: mix(C.bg, C.cyan, 0.9 * marked) }); show(sMark, marked);
    draw(sTick, eo(seg(t, 6.35, 6.75)));
    labShow(labs[1], win(t, 5.1, 7.1));

    // build
    const fh = 0.55 * eo(seg(t, 7.4, 8.1));
    if (fh > 0.002) {
      let d = D(Ip, per.map(([x, y]) => [x, y, fh])) + " " + D(Ip, per.map(([x, y]) => [x, y, fh * 0.5]));
      for (let i = 0; i < 4; i++) { const [a, b] = [per[i], per[i + 1]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k < n; k++) { const x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n); d += " " + D(Ip, [[x, y, 0], [x, y, fh]]); } }
      at(fence, { d }); show(fence, 1);
    } else show(fence, 0);
    const padH = 0.22 * eo(seg(t, 8.0, 8.6));
    [[4.6, 0.9], [4.6, 3.0]].forEach(([x, y], i) => {
      pads[i].innerHTML = "";
      if (padH > 0.004) { const b = box(pads[i], Ip, x, y, 0, 1.5, 1.3, padH); b.set(C.cyan, 0.8); }
    });
    const shH = 1.1 * eo(seg(t, 8.5, 9.1));
    shelter.innerHTML = "";
    if (shH > 0.01) { const b = box(shelter, Ip, 0.9, 1.4, 0, 1.8, 1.6, shH); b.set(C.cyan, 0.35); }
    const ph = 1.5 * eo(seg(t, 8.9, 9.3));
    [[-3.6, 2.2], [-1.6, 2.2]].forEach(([x, y], i) => { at(poles[i], { d: D(Ip, [[x, y, 0], [x, y, ph]]) + " " + D(Ip, [[x, y - 0.3, ph * 0.9], [x, y + 0.3, ph * 0.9]]) }); show(poles[i], ph > 0.01 ? 1 : 0); });
    at(wire, { d: D(Ip, [[-3.6, 2.2, 1.35], [-1.6, 2.2, 1.35], [0.9, 2.2, 0.85]]) });
    draw(wire, eo(seg(t, 9.2, 9.7)));
    labShow(labs[2], win(t, 7.4, 9.9));
  }
  run("main", window.DUR, render);
})();
