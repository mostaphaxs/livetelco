// security: CCTV sweep → vehicle access control → fence alert to NOC → guard responds → settle
(() => {
  const { C, el, at, iso, D, D2, line, tint, drawable, draw, op, show, box, quad, dish, scaleAt, move, dots, flow, dotAt, person, setup, label, labShow, run, seg, eo, eio, win, mix, clamp, lerp } = L;
  const svg = document.getElementById("art"), root = document.getElementById("root");
  setup(svg);
  const I = iso(566, 122, 54);
  const FH = 0.65, X1 = 10, Y1 = 6, G0 = 2.0, G1 = 3.6, GX = 2.8; // gate on the y = Y1 edge

  // road outside the gate
  const road = line(svg, D(I, [[2.15, 10.6], [2.15, Y1 + 0.1]]) + " " + D(I, [[3.45, 10.6], [3.45, Y1 + 0.1]]), { stroke: C.dim });
  const ground = el("path", { d: D(I, quad(0, 0, X1, Y1), true), fill: mix(C.bg, C.line, 0.035), stroke: C.dim, "stroke-width": 2 }, svg);

  // CCTV cones on the ground (drawn under everything else)
  const CAMS = [[0.25, 0.25, 45, 0], [X1 - 0.25, 0.25, 135, 2], [X1 - 0.25, Y1 - 0.25, 225, 4]];
  const cones = CAMS.map(() => el("path", { "stroke-width": 2, "stroke-linejoin": "round" }, svg));

  function fencePath(a, b) {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
    let d = D(I, [[a[0], a[1], FH], [b[0], b[1], FH]]) + " " + D(I, [[a[0], a[1], FH * 0.5], [b[0], b[1], FH * 0.5]]);
    for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; d += " " + D(I, [[x, y, 0], [x, y, FH]]); }
    return d;
  }
  const fenceBack = [line(svg, fencePath([0, 0], [X1, 0])), line(svg, fencePath([0, 0], [0, Y1]))];
  const TR = (pts) => drawable(line(svg, D(I, pts.map((q) => [q[0], q[1], FH])), { stroke: C.cyan }));
  const trA = TR([[0, 0], [X1, 0]]), trC = TR([[0, Y1], [0, 0]]);
  const tipBack = el("circle", { r: 5, fill: C.cyan, filter: "url(#glow)" }, svg);

  // alert segment of the far fence
  const AX = 6.6;
  const hot = line(svg, fencePath([AX - 0.8, 0], [AX + 0.8, 0]), { "stroke-width": 2.5 });

  // inside
  const shelter = box(svg, I, 0.6, 0.6, 0, 1.6, 1.6, 1.1);
  const d1 = dish(svg, I, 5.4, 1.7, { R: 34, hp: 36, th: -60, pw: 0.4, ph: 0.2 });
  const d2 = dish(svg, I, 8.2, 3.0, { R: 34, hp: 36, th: -60, pw: 0.4, ph: 0.2 });
  const camHeads = CAMS.map(([x, y]) => { const p = line(svg, D(I, [[x, y, 0], [x, y, 1.35]])); return { pole: p, head: line(svg, "", { "stroke-width": 7 }) }; });
  const layerIn = el("g", {}, svg); // vehicle when inside
  const ghouse = box(svg, I, 4.1, 4.5, 0, 1.1, 1.0, 1.0);
  const gwin = line(svg, D(I, [[4.25, 5.5, 0.62], [5.05, 5.5, 0.62]]));
  const trail = drawable(line(svg, D(I, [[4.6, 5.65], [4.6, 5.55], [AX, 5.55], [AX, 0.55]]), { stroke: C.cyan }));
  const trailPts = el("path", { d: D(I, [[4.6, 5.65], [4.6, 5.55], [AX, 5.55], [AX, 0.55]]), fill: "none" }, svg);
  const guard = person(svg, C.cyan); guard.inner = guard.g; 

  // front fence with the gate opening
  const fenceFront = [line(svg, fencePath([X1, 0], [X1, Y1])), line(svg, fencePath([G1, Y1], [X1, Y1])), line(svg, fencePath([0, Y1], [G0, Y1]))];
  const gate = line(svg, "", { "stroke-width": 2 });
  const gatePosts = line(svg, D(I, [[G0, Y1, 0], [G0, Y1, FH * 1.5]]) + " " + D(I, [[G1, Y1, 0], [G1, Y1, FH * 1.5]]), { "stroke-width": 3 });
  const trB = TR([[X1, 0], [X1, Y1], [0, Y1]]);
  const tip = el("circle", { r: 5, fill: C.cyan, filter: "url(#glow)" }, svg);
  const traces = [[trA, 0, 0.3125], [trB, 0.3125, 0.8125], [trC, 0.8125, 1]];
  const layerOut = el("g", {}, svg); // vehicle when outside

  // vehicle
  const car = el("g", {}, layerOut);
  const carBody = box(car, I, GX - 0.45, 0, 0, 0.9, 1.6, 0.42);
  const carCab = box(car, I, GX - 0.4, 0.15, 0.42, 0.8, 0.85, 0.32);
  const carY0 = 9.6, carY1 = Y1 + 0.75, carY2 = 3.2;

  // access reader + badge icon
  const reader = line(svg, D(I, [[3.95, Y1 + 0.55, 0], [3.95, Y1 + 0.55, 0.9]]), { "stroke-width": 3 });
  const rp = I(3.95, Y1 + 0.55, 0.9);
  const badge = el("g", {}, svg);
  const bRect = el("rect", { x: rp[0] - 22, y: rp[1] - 82, width: 44, height: 56, rx: 7, "stroke-width": 2 }, badge);
  const bKeys = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) bKeys.push(el("circle", { cx: rp[0] - 11 + c * 11, cy: rp[1] - 68 + r * 11, r: 2.6 }, badge));
  const bTick = drawable(line(badge, D2([[rp[0] - 10, rp[1] - 53], [rp[0] - 3, rp[1] - 46], [rp[0] + 11, rp[1] - 61]]), { stroke: C.green, "stroke-width": 3 }));
  const bStem = line(badge, D2([[rp[0], rp[1] - 26], [rp[0], rp[1] - 4]]), { "stroke-dasharray": "2 5" });

  // alert: ripples at the fence, line to the NOC screen
  const ap = I(AX, 0, FH * 0.5);
  const rip = [0, 1].map(() => el("ellipse", { cx: ap[0], cy: ap[1], fill: "none", "stroke-width": 2 }, svg));
  const NOC = [1080, 92];
  const link = drawable(line(svg, D2([[ap[0], ap[1] - 22], [ap[0], 150], [NOC[0] - 16, 150]]), { stroke: C.red }));
  const pulse = el("circle", { r: 5.5, fill: C.red, filter: "url(#glow)" }, svg);
  const mon = el("g", {}, svg);
  const mScr = el("rect", { x: NOC[0], y: NOC[1], width: 128, height: 82, rx: 6, "stroke-width": 2 }, mon);
  const mStand = line(mon, D2([[NOC[0] + 64, NOC[1] + 82], [NOC[0] + 64, NOC[1] + 100]]) + " " + D2([[NOC[0] + 40, NOC[1] + 100], [NOC[0] + 88, NOC[1] + 100]]));
  const mWave = line(mon, D2([[NOC[0] + 14, NOC[1] + 50], [NOC[0] + 38, NOC[1] + 50], [NOC[0] + 48, NOC[1] + 26], [NOC[0] + 60, NOC[1] + 64], [NOC[0] + 72, NOC[1] + 40], [NOC[0] + 82, NOC[1] + 50], [NOC[0] + 114, NOC[1] + 50]]));
  const mDot = el("circle", { cx: NOC[0] + 112, cy: NOC[1] + 16, r: 5 }, mon);

  const labs = ["CCTV 24/7", "ACCESS CONTROL", "NOC ALERT", "GUARD 24/7"].map((s, i) => label(root, s, 70, 56, { dot: [C.cyan, C.green, C.red, C.cyan][i] }));

  function sector(x, y, phi, half, r) {
    const pts = [[x, y]];
    for (let i = 0; i <= 12; i++) { const a = ((phi - half + (2 * half * i) / 12) * Math.PI) / 180; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    return D(I, pts, true);
  }

  function render(t) {
    // step 1: perimeter trace + cameras brighten
    const tp = eo(seg(t, 0.3, 1.8));
    traces.forEach(([p, a, b]) => { draw(p, seg(tp, a, b)); op(p, 1 - seg(t, 1.9, 2.6)); });
    { const [p, a, b] = traces.find(([, , b]) => tp <= b) || traces[2]; const q = p.getPointAtLength(seg(tp, a, b) * p.getTotalLength());
      const v = win(t, 0.3, 1.75, 0.2); at(tip, { cx: q.x, cy: q.y }); at(tipBack, { cx: q.x, cy: q.y }); show(tip, p === trB ? v : 0); show(tipBack, p === trB ? 0 : v); }
    const camK = 0.45 + 0.55 * win(t, 0.9, 2.6, 0.5);
    CAMS.forEach(([x, y, phi0, ph], i) => {
      const phi = phi0 + 26 * Math.sin((2 * Math.PI * t) / 6 + ph);
      at(cones[i], { d: sector(x, y, phi, 20, 3.6), fill: mix(C.bg, C.cyan, 0.05 + 0.07 * camK), stroke: mix(C.bg, C.cyan, 0.25 + 0.5 * camK) });
      const a = (phi * Math.PI) / 180, top = I(x, y, 1.35), dx = (Math.cos(a) - Math.sin(a)) * 0.866, dy = (Math.cos(a) + Math.sin(a)) * 0.5, n = Math.hypot(dx, dy);
      at(camHeads[i].head, { d: D2([[top[0], top[1]], [top[0] + (dx / n) * 15, top[1] + (dy / n) * 15]]), stroke: mix(C.L, C.cyan, camK) });
      tint(camHeads[i].pole, C.cyan, camK * 0.6);
    });
    labShow(labs[0], win(t, 0.5, 2.6));

    // step 2: vehicle, badge, gate
    const drive1 = eo(seg(t, 2.8, 3.8)), drive2 = eio(seg(t, 4.85, 5.75));
    const cy = lerp(lerp(carY0, carY1, drive1), carY2, drive2);
    const cp = I(0, cy), c0 = I(0, 0);
    move(car, cp[0] - c0[0], cp[1] - c0[1]);
    const inside = cy < Y1 - 0.2;
    if (inside && car.parentNode !== layerIn) layerIn.appendChild(car);
    if (!inside && car.parentNode !== layerOut) layerOut.appendChild(car);
    const carV = eo(seg(t, 2.8, 3.2)) * (1 - eio(seg(t, 10.4, 11.0)));
    show(car, carV);
    const ok = eo(seg(t, 4.05, 4.3));
    const bV = win(t, 3.6, 5.6, 0.35);
    show(badge, bV);
    const bc = mix(C.L, C.green, ok);
    at(bRect, { stroke: bc, fill: mix(C.bg, C.green, 0.12 * ok) });
    bKeys.forEach((k, i) => at(k, { fill: bc, opacity: 1 - ok * 0.85 }));
    draw(bTick, ok);
    tint(reader, C.green, ok * (1 - seg(t, 5.6, 6.0)));
    const open = eio(seg(t, 4.3, 4.9)) * (1 - eio(seg(t, 5.75, 6.3)));
    const gx = -open * (G1 - G0 - 0.1);
    let gd = D(I, [[G0 + gx, Y1, 0.08], [G1 + gx, Y1, 0.08]]) + " " + D(I, [[G0 + gx, Y1, FH], [G1 + gx, Y1, FH]]);
    for (let i = 0; i <= 6; i++) { const x = G0 + gx + ((G1 - G0) * i) / 6; gd += " " + D(I, [[x, Y1, 0.08], [x, Y1, FH]]); }
    at(gate, { d: gd });
    tint(gate, C.green, ok * (1 - seg(t, 5.6, 6.3)));
    labShow(labs[1], win(t, 3.0, 5.9));

    // step 3: something touches the far fence → red pulse to the NOC screen
    const hit = seg(t, 6.2, 6.25);
    const resolved = eo(seg(t, 9.55, 9.9));
    const calm = 1 - eio(seg(t, 10.5, 11.3));
    const alertCol = mix(C.red, C.green, resolved);
    const alertK = hit * calm;
    tint(hot, alertCol, alertK);
    rip.forEach((r, i) => {
      const a = 6.2 + i * 0.35, b = 9.6 + i * 0.25;
      const u1 = seg(t, a, a + 0.9), u2 = seg(t, b, b + 0.9);
      const u = t < 9.5 ? u1 : u2, col = t < 9.5 ? C.red : C.green;
      at(r, { rx: (8 + 50 * eo(u)).toFixed(2), ry: (4.5 + 28 * eo(u)).toFixed(2), stroke: col });
      show(r, u > 0 && u < 1 ? 1 - u : 0);
    });
    draw(link, eo(seg(t, 6.45, 6.95)));
    at(link, { stroke: alertCol });
    op(link, calm);
    const pu = seg(t, 6.6, 7.35);
    dotAt(pulse, link, eio(pu), pu > 0 && pu < 1 ? 1 : 0);
    const monA = seg(t, 7.3, 7.35);
    const blink = t > 7.3 && t < 9.55 ? 0.65 + 0.35 * Math.cos((t - 7.3) * Math.PI * 2.4) : 1;
    const mk = monA * calm;
    const mc = mix(C.L, alertCol, mk);
    at(mScr, { stroke: mc, fill: mix(C.bg, alertCol, 0.12 * mk * blink) });
    at(mWave, { stroke: mc }); at(mStand, { stroke: C.L });
    at(mDot, { fill: mix(C.dim, alertCol, mk), opacity: mk > 0 ? blink : 1 });
    labShow(labs[2], win(t, 6.2, 8.2));

    // step 4: guard walks from the guard house to the alert point
    const walk = eio(seg(t, 8.3, 9.55));
    const gV = eo(seg(t, 8.1, 8.4)) * (1 - eio(seg(t, 10.5, 11.1)));
    const L0 = trailPts.getTotalLength(), gp = trailPts.getPointAtLength(walk * L0);
    move(guard.g, gp.x, gp.y);
    show(guard.g, gV);
    const gcol = mix(C.cyan, C.green, resolved);
    at(guard.body, { stroke: gcol, fill: mix(C.bg, gcol, 0.25) }); at(guard.head, { fill: gcol }); at(guard.halo, { stroke: gcol });
    draw(trail, walk); op(trail, 0.6 * gV);
    ghouse.set(C.cyan, 0.6 * win(t, 8.0, 8.6, 0.25));
    tint(gwin, C.cyan, 0.6 * win(t, 8.0, 8.6, 0.25));
    labShow(labs[3], win(t, 8.4, 10.5));
  }
  run("main", window.DUR, render);
})();
