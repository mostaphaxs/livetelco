// technical: INSTALL (mount, then reflector lowered onto the pad) → ALIGN (tracks a satellite) → MAINTAIN (checklist) → back
(() => {
  const { C, el, at, iso, D, D2, line, tint, drawable, draw, op, show, box, quad, dish, move, dots, flow, person, setup, label, labShow, run, seg, eo, eio, win, mix, clamp, lerp } = L;
  const svg = document.getElementById("art"), root = document.getElementById("root");
  setup(svg);
  const I = iso(560, 450, 68);
  const REST = -128;

  // ground hint + pad
  const ground = line(svg, D(I, quad(-3.0, -3.0, 6.0, 6.0), true), { stroke: C.dim, "stroke-dasharray": "3 9" });
  const pad = box(svg, I, -1.5, -1.5, 0, 3, 3, 0.25);

  // ghost of the planned antenna (dashed)
  const ghost = dish(svg, I, 0, 0, { R: 90, hp: 98, th: REST, pw: 1.0, ph: 0.75 });
  ghost.g.setAttribute("stroke-dasharray", "5 7");
  ghost.g.setAttribute("fill-opacity", "0");
  // ped.box sits at z=0, lift it onto the pad
  const lift = I(0, 0, 0.25)[1] - I(0, 0, 0)[1];
  ghost.g.setAttribute("transform", `translate(0 ${lift})`);

  const realWrap = el("g", { transform: `translate(0 ${lift})` }, svg);
  const ant = dish(realWrap, I, 0, 0, { R: 90, hp: 98, th: REST, pw: 1.0, ph: 0.75 });
  const piv = [ant.pivot[0], ant.pivot[1] + lift];

  // hoist cable + hook
  const cable = line(svg, "", { "stroke-width": 2 });
  const hook = line(svg, "", { "stroke-width": 2.5 });

  // adjust indicator around the pivot
  const adj = el("g", {}, svg);
  const R0 = 38;
  line(adj, `M${piv[0] + R0} ${piv[1]} A${R0} ${R0} 0 0 1 ${piv[0] - R0 * 0.5} ${piv[1] + R0 * 0.866}`, { stroke: C.cyan });
  line(adj, D2([[piv[0] - R0 * 0.5 - 9, piv[1] + R0 * 0.866 - 2], [piv[0] - R0 * 0.5, piv[1] + R0 * 0.866], [piv[0] - R0 * 0.5 + 2, piv[1] + R0 * 0.866 - 10]]), { stroke: C.cyan });

  // technician
  const tech = person(svg, C.line);

  // satellite + link
  const link = line(svg, "", { stroke: C.cyan, "stroke-dasharray": "2 8" });
  const linkPath = el("path", { fill: "none" }, svg);
  const linkDots = dots(svg, C.cyan, 3, 4);
  const sat = el("g", {}, svg);
  const sBody = el("rect", { x: -12, y: -9, width: 24, height: 18, rx: 2, "stroke-width": 2 }, sat);
  const sPan = [-1, 1].map((s) => el("rect", { x: s < 0 ? -50 : 18, y: -7, width: 32, height: 14, "stroke-width": 2 }, sat));
  const sArms = line(sat, "M-18 0 L-12 0 M12 0 L18 0 M0 9 L0 15");
  const sGrid = line(sat, "M-34 -7 L-34 7 M34 -7 L34 7");
  const satPos = (u) => { const x = lerp(-90, 1380, u); return [x, 70 + 150 * Math.pow((x - 640) / 740, 2)]; };
  const T_IN = 3.3, T_OUT = 9.7;

  // checklist card
  const CK = [1000, 196];
  const card = el("g", {}, svg);
  const cRect = el("rect", { x: CK[0], y: CK[1], width: 176, height: 196, rx: 10, "stroke-width": 2 }, card);
  const cClip = el("rect", { x: CK[0] + 58, y: CK[1] - 9, width: 60, height: 18, rx: 4, "stroke-width": 2 }, card);
  const rows = [0, 1, 2].map((i) => {
    const y = CK[1] + 48 + i * 52;
    const bx = el("rect", { x: CK[0] + 22, y: y - 14, width: 28, height: 28, rx: 5, "stroke-width": 2 }, card);
    const bar = line(card, D2([[CK[0] + 66, y], [CK[0] + 150, y]]), { "stroke-width": 6 });
    const tk = drawable(line(card, D2([[CK[0] + 28, y], [CK[0] + 34, y + 7], [CK[0] + 45, y - 7]]), { stroke: C.green, "stroke-width": 3 }));
    return { bx, bar, tk };
  });

  const labs = ["INSTALL", "ALIGN", "MAINTAIN"].map((s, i) => label(root, s, 70, 56, { dot: [C.cyan, C.cyan, C.green][i] }));

  function render(t) {
    // INSTALL
    const mDrop = 1 - eo(seg(t, 0.45, 1.55)), rDrop = 1 - eo(seg(t, 1.95, 3.0));
    const H = 420;
    move(ant.gm, 0, -H * mDrop);
    move(ant.gr, 0, -H * rDrop);
    const vis = eo(seg(t, 0.3, 0.5)) * (1 - eio(seg(t, 10.0, 10.6)));
    show(ant.gm, vis * (t < 0.3 ? 0 : 1)); show(ant.gr, vis * (t < 1.8 ? 0 : 1));
    // cable: follows the part being lowered, then retracts
    let cy = -20;
    if (t >= 0.3 && t < 1.95) cy = t < 1.55 ? piv[1] - 4 - H * mDrop : lerp(piv[1] - 4, -20, eio(seg(t, 1.55, 1.9)));
    else if (t >= 1.95 && t < 3.4) cy = t < 3.0 ? ant.feedAt[1] + lift - 6 - H * rDrop : lerp(ant.feedAt[1] + lift - 6, -20, eio(seg(t, 3.0, 3.35)));
    at(cable, { d: D2([[piv[0], -20], [piv[0], cy]]) });
    at(hook, { d: `M${piv[0]} ${cy} l0 6 a5 5 0 1 1 -6 5` });
    const cv = t > 0.3 && t < 3.4 ? 1 : 0;
    show(cable, cv); show(hook, cv);
    const ghostV = 0.55 * (1 - eo(seg(t, 2.6, 3.0))) + 0.55 * eo(seg(t, 10.0, 10.6));
    show(ghost.g, Math.min(0.55, ghostV));
    labShow(labs[0], win(t, 0.4, 3.2));

    // ALIGN: satellite crosses, dish slews and locks
    const u = seg(t, T_IN, T_OUT);
    const sp = satPos(u);
    at(sat, { transform: `translate(${sp[0].toFixed(2)} ${sp[1].toFixed(2)})` });
    show(sat, t > T_IN && t < T_OUT ? 1 : 0);
    const target = (Math.atan2(sp[1] - piv[1], sp[0] - piv[0]) * 180) / Math.PI;
    const ret = eio(seg(t, 9.3, 10.0));
    const tRel = (Math.atan2(satPos(seg(9.3, T_IN, T_OUT))[1] - piv[1], satPos(seg(9.3, T_IN, T_OUT))[0] - piv[0]) * 180) / Math.PI;
    let th = lerp(REST, target, eio(seg(t, 4.3, 5.0)));
    if (t >= 9.3) th = lerp(tRel, REST, ret);
    const lock = eo(seg(t, 4.95, 5.2)) * (1 - eio(seg(t, 9.3, 10.0)));
    const flash = 0.8 * (win(t, 1.5, 1.6, 0.1) + win(t, 2.95, 3.05, 0.1));
    ant.update(th, C.cyan, Math.max(lock, flash));
    const sk = lock;
    [sBody, ...sPan].forEach((r) => at(r, { stroke: mix(C.L, C.cyan, sk), fill: mix(C.bg, C.cyan, 0.15 * sk) }));
    tint(sArms, C.cyan, sk); tint(sGrid, C.cyan, sk);
    const F = [ant.feedAt[0], ant.feedAt[1] + lift];
    const linkV = eo(seg(t, 5.0, 5.4)) * (1 - eio(seg(t, 8.9, 9.2)));
    at(link, { d: D2([F, sp]) }); at(linkPath, { d: D2([F, sp]) });
    show(link, linkV);
    flow(linkDots, linkPath, t, 1.1, linkV, { reverse: true });
    // technician walks in, adjusts, stays for maintenance, walks out
    const tin = eio(seg(t, 3.2, 3.9)), tout = eio(seg(t, 8.9, 9.6));
    const tx = lerp(lerp(3.6, 1.55, tin), 3.6, tout);
    const tp = I(tx, 0.9, 0);
    tech.g.setAttribute("transform", `translate(${tp[0].toFixed(2)} ${tp[1].toFixed(2)}) scale(1.35)`);
    show(tech.g, Math.min(tin, 1 - tout) * 1.2);
    show(adj, win(t, 3.9, 4.75, 0.25));
    const rot = eio(seg(t, 3.9, 4.9)) * 120;
    adj.setAttribute("transform", `rotate(${rot.toFixed(2)} ${piv[0]} ${piv[1]})`);
    labShow(labs[1], win(t, 3.3, 6.4));

    // MAINTAIN
    const cv2 = win(t, 6.5, 8.95, 0.4);
    show(card, cv2);
    at(cRect, { stroke: C.L, fill: mix(C.bg, C.line, 0.06) }); at(cClip, { stroke: C.L, fill: C.bg });
    rows.forEach((r, i) => {
      const k = eo(seg(t, 7.0 + i * 0.45, 7.25 + i * 0.45));
      draw(r.tk, k);
      at(r.bx, { stroke: mix(C.L, C.green, k), fill: mix(C.bg, C.green, 0.15 * k) });
      at(r.bar, { stroke: mix(C.dim, C.green, k * 0.7) });
    });
    labShow(labs[2], win(t, 6.6, 8.9));
  }
  run("main", window.DUR, render);
})();
