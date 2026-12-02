/* 3D editing for the studio view.
   1. Works out where small things sit (lamps, plants, pictures, curtains, chairs at desks...).
      A saved spot lives on the item: it.on = surface uid, 'counter:N', 'floor', 'wall', 'lean' or 'hang';
      it.ox / it.oy = offset on the surface (cm, in the surface's own frame), it.lrot = turn on the surface,
      it.z = height in cm, it.x / it.y / it.rot = where it ends up in the room. Items without it.on get a suggested spot.
   2. Lets people drag pieces in the 3D view: 10 cm grid on the floor, 5 cm grid on tables and shelves,
      never into another piece or out of the room. Every move goes to S.items, so the floor plan matches. */
const E3 = {
  HARD: new Set(['dtable', 'conf', 'desk', 'coffee', 'side', 'dresser', 'night', 'shelf', 'bshelf', 'kidstore', 'tvbench', 'cabinet', 'shoe', 'cart', 'bench']),
  SOFT: new Set(['sofa', 'sofabed', 'armchair', 'bed', 'kidbed', 'guestbed', 'crib']),
  ORDER: ['win', 'wall', 'lean', 'hang', 'chair', 'tablehost', 'fold', 'floor', 'top', 'seat', 'toy', 'bedhost'],
  PREF: {
    lamp: ['night', 'desk', 'side', 'dresser', 'tvbench', 'cabinet', 'shelf', 'coffee', 'bench', 'dtable', 'conf', 'counter', 'kidstore', 'shoe', 'cart', 'bshelf'],
    plant: ['dresser', 'tvbench', 'shelf', 'cabinet', 'side', 'coffee', 'night', 'desk', 'counter', 'dtable', 'kidstore', 'shoe', 'bshelf'],
    deco: ['coffee', 'dtable', 'dresser', 'tvbench', 'side', 'cabinet', 'shelf', 'night', 'counter', 'desk', 'conf', 'shoe'],
    kitchen: ['counter', 'dtable', 'cart', 'conf', 'coffee', 'shelf', 'cabinet', 'bshelf'],
    box: ['shelf', 'bshelf', 'kidstore', 'cabinet', 'dresser', 'shoe', 'tvbench', 'night', 'desk'],
    soft: ['sofa', 'sofabed', 'armchair', 'bed', 'guestbed', 'kidbed'],
    toy: ['kidbed', 'crib', 'bed', 'kidstore', 'shelf']
  },
  group(shape) { return /lamp|glow|bulb/.test(shape) ? 'lamp' : /plant|flowers|pstand/.test(shape) ? 'plant' : /mug|glass|plate|bowl|pan|jar|board/.test(shape) ? 'kitchen' : /box|basket|linen/.test(shape) ? 'box' : 'deco'; },
  /* geometry helpers, cm */
  toW(s, lx, ly) { const a = s.rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [s.x + lx * c - ly * n, s.y + lx * n + ly * c]; },
  toL(s, x, y) { const a = s.rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), dx = x - s.x, dy = y - s.y; return [dx * c + dy * n, -dx * n + dy * c]; },
  rect(cx, cy, w, d, rot) { const t = Math.round(rot / 90) % 2 !== 0; return { x0: cx - (t ? d : w) / 2, y0: cy - (t ? w : d) / 2, x1: cx + (t ? d : w) / 2, y1: cy + (t ? w : d) / 2 }; },
  fw(I, n) { return I.w * n + 3 * (n - 1); },
  copies(it, I) { return I.kind === 'win' ? 1 : clamp(Math.round(it.qty || 1), 1, I.kind === 'seat' ? 4 : 6); },
  /* every place a small thing can stand: tops of tables, desks, dressers, shelves, counters, plus sofa seats and beds */
  surfaces(F, big) {
    const L = [];
    big.forEach(it => {
      const p = P(it), c = p.cat, soft = E3.SOFT.has(c); if (!E3.HARD.has(c) && !soft) return; if (/loft/.test((p.t || '').toLowerCase()) && c !== 'crib' && p.h > 120) return;
      const s = size(p, S.hosting), n = isTable(p) ? 1 : clamp(Math.round(it.qty || 1), 1, 8), W = s.w * n + 4 * (n - 1), top = Math.round(V3.top(p) * 100); if (top <= 0) return;
      let r = { x0: -W / 2 + 1, x1: W / 2 - 1, y0: -s.d / 2 + 1, y1: s.d / 2 - 1 }; const used = [];
      if (s.rd) { const k = W / 2 * .7; r = { x0: -k, x1: k, y0: -k, y1: k }; }
      if (c === 'sofa' || c === 'sofabed') { const sd = s.d > 135 && s.w > 190 ? 92 : Math.min(s.d, 110); r = { x0: -W / 2 + 18, x1: W / 2 - 18, y0: -s.d / 2 + 20, y1: -s.d / 2 + sd - 4 }; }
      if (c === 'armchair') r = { x0: -W / 2 + 12, x1: W / 2 - 12, y0: -s.d / 2 + 18, y1: s.d / 2 - 6 };
      if (c === 'bed' || c === 'kidbed' || c === 'guestbed') r = { x0: -W / 2 + 6, x1: W / 2 - 6, y0: -s.d / 2 + 62, y1: s.d / 2 - 8 };
      if (c === 'crib') r = { x0: -W / 2 + 6, x1: W / 2 - 6, y0: -s.d / 2 + 6, y1: s.d / 2 - 6 };
      if (c === 'tvbench') { const tw = Math.min(125, W * .85); used.push({ x0: -tw / 2, x1: tw / 2, y0: -s.d * .2 - 9, y1: -s.d * .2 + 9 }); }
      L.push({ key: it.uid, uid: it.uid, cat: c, soft, room: it.room, x: it.x, y: it.y, rot: it.rot || 0, top, rect: r, used });
    });
    (F.fixtures || []).forEach((x, i) => {
      if (x.type !== 'counter') return; const rm = roomAt(F, x.x + x.w / 2, x.y + x.h / 2), used = [];
      if (x.w > 170) { used.push({ x0: x.w * .18 - 27, x1: x.w * .18 + 27, y0: -22, y1: 22 }, { x0: -x.w / 2 + 8, x1: -x.w / 2 + 72, y0: -30, y1: 30 }); }
      L.push({ key: 'counter:' + i, uid: null, cat: 'counter', soft: false, room: rm ? rm.id : null, x: x.x + x.w / 2, y: x.y + x.h / 2, rot: 0, top: 88, rect: { x0: -x.w / 2 + 2, x1: x.w / 2 - 2, y0: -x.h / 2 + 2, y1: x.h / 2 - 2 }, used });
    });
    return L;
  },
  /* the room's walls, with what is in front of each */
  walls(F, r) {
    const front = c => c > F.h - 14;
    return [{ wall: 'top', hz: 1, c: r.y, a: r.x, b: r.x + r.w, rot: 0 }, { wall: 'bottom', hz: 1, c: r.y + r.h, a: r.x, b: r.x + r.w, rot: 180 }, { wall: 'left', hz: 0, c: r.x, a: r.y, b: r.y + r.h, rot: 270 }, { wall: 'right', hz: 0, c: r.x + r.w, a: r.y, b: r.y + r.h, rot: 90 }].filter(e => !(e.wall === 'bottom' && front(e.c + 5)));
  },
  holes(F, e) { return (F.openings || []).filter(o => e.hz ? o.y1 === o.y2 && Math.abs(o.y1 - e.c) < 16 && Math.min(o.x1, o.x2) < e.b && Math.max(o.x1, o.x2) > e.a : o.x1 === o.x2 && Math.abs(o.x1 - e.c) < 16 && Math.min(o.y1, o.y2) < e.b && Math.max(o.y1, o.y2) > e.a).map(o => ({ a: Math.min(e.hz ? o.x1 : o.y1, e.hz ? o.x2 : o.y2), b: Math.max(e.hz ? o.x1 : o.y1, e.hz ? o.x2 : o.y2), type: o.type })); },
  wallPt(e, u) { return e.hz ? [u, e.c] : [e.c, u]; },
  doors(F, r) {
    const z = [];
    E3.walls({ ...F, h: 1e9 }, r).forEach(e => E3.holes(F, e).forEach(o => { if (o.type === 'window') return; const k = o.type === 'open' ? 60 : 80, A = Math.max(o.a, e.a), B = Math.min(o.b, e.b); z.push(e.wall === 'top' ? { x0: A, x1: B, y0: r.y, y1: r.y + k } : e.wall === 'bottom' ? { x0: A, x1: B, y0: r.y + r.h - k, y1: r.y + r.h } : e.wall === 'left' ? { x0: r.x, x1: r.x + k, y0: A, y1: B } : { x0: r.x + r.w - k, x1: r.x + r.w, y0: A, y1: B }); }));
    return z;
  },
  /* all spots for one floor; also tells tables how many chairs and beds which duvet colour */
  prep(F) {
    const its = S.items.filter(i => i.floor === F.id && !i.later && BYID[i.pid]), big = its.filter(i => drawn(P(i))), small = its.filter(i => !drawn(P(i)));
    const host = {}, spots = [], sf = E3.surfaces(F, big), floorUsed = [], wallUsed = [], done = new Set(), C = { F, big, sf, floorUsed, wallUsed, winUsed: new Set(), chaired: new Set(), spots, host };
    const rooms = [...new Set(its.map(i => i.room))];
    rooms.forEach(rid => {
      const inRoom = small.filter(i => i.room === rid), tables = big.filter(i => i.room === rid && isTable(P(i))), beds = big.filter(i => i.room === rid && /^(bed|kidbed|guestbed|crib)$/.test(P(i).cat));
      if (tables.length) { const ch = inRoom.filter(i => V3.info(P(i)).kind === 'tablehost' || (S.hosting && P(i).cat === 'fchair')); let left = ch.reduce((a, i) => a + (i.qty || 1), 0); const main = ch.find(i => P(i).cat !== 'fchair') || ch[0]; tables.forEach(t => { const n = Math.min(seats(P(t), S.hosting), left); left -= n; host[t.uid] = { ...host[t.uid], chairs: n, chairHx: main ? P(main).hx : null }; }); ch.forEach(i => done.add(i.uid)); }
      if (beds.length) { const bd = inRoom.filter(i => V3.info(P(i)).kind === 'bedhost'), duv = bd.find(i => P(i).cat !== 'mattress' && /duvet|cover|bedspread|quilt|sheet|set/i.test(P(i).t)); beds.forEach(b => { host[b.uid] = { ...host[b.uid], bedHx: duv ? P(duv).hx : null }; }); bd.forEach(i => done.add(i.uid)); }
    });
    const add = sp => { if (!sp) return; spots.push(sp); const n = sp.n || 1, fw = sp.w * n + 3 * (n - 1);
      if (sp.skey) { const s = sf.find(q => q.key === sp.skey); if (s && !sp.floorLevel) s.used.push({ ...E3.rect(sp.lx, sp.ly, fw, sp.d, sp.lrot || 0), uid: sp.it.uid }); if (sp.floorLevel) floorUsed.push({ ...E3.rect(sp.x, sp.y, fw, sp.d, sp.rot), uid: sp.it.uid }); }
      else if (sp.place === 'wall' || sp.place === 'lean' || sp.place === 'win') { wallUsed.push({ uid: sp.it.uid, room: sp.it.room, rot: sp.rot, x: sp.x, y: sp.y, a0: (sp.rot % 180 ? sp.y : sp.x) - fw / 2, a1: (sp.rot % 180 ? sp.y : sp.x) + fw / 2, z0: sp.z, z1: sp.z + sp.h }); if (sp.place === 'lean') floorUsed.push({ ...E3.rect(sp.x, sp.y, fw, 12, sp.rot), uid: sp.it.uid }); }
      else if (sp.place === 'floor') floorUsed.push({ ...E3.rect(sp.x, sp.y, fw, sp.d, sp.rot), uid: sp.it.uid });
    };
    const list = small.filter(i => !done.has(i.uid)), auto = [];
    list.filter(i => i.on).forEach(i => { const sp = E3.resolve(i, C); if (sp) add(sp); else auto.push(i); });
    list.filter(i => !i.on).forEach(i => auto.push(i));
    const ord = i => { const k = V3.info(P(i)).kind; return E3.ORDER.indexOf(k) * 1e6 - V3.info(P(i)).w * V3.info(P(i)).d; };
    auto.sort((a, b) => ord(a) - ord(b)).forEach(i => (E3.auto(i, C) || []).forEach(add));
    return { host, spots, sf, walls: wallUsed, floorUsed };
  },
  base(it, I) { return { it, kind: I.kind, shape: I.shape, n: E3.copies(it, I), w: I.w, d: I.d, h: I.h }; },
  resolve(it, C) {
    const I = V3.info(P(it)), sp = E3.base(it, I);
    if (['floor', 'wall', 'lean', 'hang'].includes(it.on)) { if (!roomOf(C.F, it.room) || it.x == null) return null; Object.assign(sp, { place: it.on, x: it.x, y: it.y, z: it.z || 0, rot: it.rot || 0 }); if (it.on === 'lean') sp.tilt = -.07; return sp; }
    const s = C.sf.find(q => q.key === it.on); if (!s) return null;
    const lrot = it.lrot || 0, fl = it.z === 0, fw = E3.fw(I, sp.n), t = Math.round(lrot / 90) % 2 !== 0, hw = (t ? sp.d : fw) / 2, hd = (t ? fw : sp.d) / 2;
    let lx = +it.ox || 0, ly = +it.oy || 0; if (!fl) { lx = clamp(lx, Math.min(0, s.rect.x0 + hw), Math.max(0, s.rect.x1 - hw)); ly = clamp(ly, Math.min(0, s.rect.y0 + hd), Math.max(0, s.rect.y1 - hd)); }
    const [x, y] = E3.toW(s, lx, ly); it.x = Math.round(x); it.y = Math.round(y); it.rot = ((s.rot + lrot) % 360 + 360) % 360;
    if (sp.kind === 'seat' && s.soft && !fl) sp.tilt = -.3;
    return Object.assign(sp, { place: fl ? 'floor' : 'top', skey: s.key, surf: s.uid, floorLevel: fl, lx, ly, lrot, x, y, z: fl ? 0 : s.top, rot: it.rot });
  },
  /* free slot on a surface, closest to a preferred point */
  slot(s, fw, fd, pref) {
    const r = s.rect, xs = [], ys = [], hw = fw / 2, hd = fd / 2; if (r.x1 - r.x0 < fw || r.y1 - r.y0 < fd) return null;
    for (let x = r.x0 + hw; x <= r.x1 - hw + .01; x += 5) xs.push(x); for (let y = r.y0 + hd; y <= r.y1 - hd + .01; y += 5) ys.push(y);
    const [px, py] = pref(r, hw, hd), pts = []; xs.forEach(x => ys.forEach(y => pts.push([x, y, Math.hypot(x - px, y - py)]))); pts.sort((a, b) => a[2] - b[2]);
    for (const [x, y] of pts) { const q = E3.rect(x, y, fw, fd, 0); if (!s.used.some(u => hits(q, u, -2))) return [Math.round(x), Math.round(y)]; }
    return null;
  },
  okFloor(C, r, q, uid) {
    if (q.x0 < r.x + 2 || q.y0 < r.y + 2 || q.x1 > r.x + r.w - 2 || q.y1 > r.y + r.h - 2) return false;
    if (C.big.some(o => P(o).cat !== 'rug' && hits(q, isTable(P(o)) ? foot(o, { seats: true }) : foot(o), -3))) return false;
    if ((C.F.fixtures || []).some(x => hits(q, box(x), -2))) return false;
    if (C.floorUsed.some(u => u.uid !== uid && hits(q, u, -3))) return false;
    return !E3.doors(C.F, r).some(z => hits(q, z, 0));
  },
  floorSpot(C, it, I, n, mode) {
    const r = roomOf(C.F, it.room); if (!r) return null; const fw = E3.fw(I, n), fd = I.d, W = E3.walls({ ...C.F, h: 1e9 }, r), cand = [];
    const along = (e, u, inset) => { const k = inset + fd / 2 + 3, [x, y] = E3.wallPt(e, u); return e.wall === 'top' ? [x, y + k] : e.wall === 'bottom' ? [x, y - k] : e.wall === 'left' ? [x + k, y] : [x - k, y]; };
    if (mode === 'centre') { cand.push([r.x + r.w / 2, r.y + r.h / 2, r.w >= r.h ? 0 : 90]); for (let gx = .2; gx < .9; gx += .1) for (let gy = .2; gy < .9; gy += .1) cand.push([r.x + r.w * gx, r.y + r.h * gy, r.w >= r.h ? 0 : 90]); }
    const ws = W.slice().sort((a, b) => (b.b - b.a) - (a.b - a.a));
    if (mode === 'corner') ws.forEach(e => [e.a + fw / 2 + 4, e.b - fw / 2 - 4].forEach(u => cand.push([...along(e, u, 0), e.rot])));
    ws.forEach(e => { const us = []; for (let u = e.a + fw / 2 + 4; u <= e.b - fw / 2 - 4; u += 10) us.push(u); us.sort((p, q) => Math.min(p - e.a, e.b - p) - Math.min(q - e.a, e.b - q)); us.forEach(u => cand.push([...along(e, u, 0), e.rot])); });
    for (let gx = .15; gx < .9; gx += .1) for (let gy = .15; gy < .9; gy += .1) cand.push([r.x + r.w * gx, r.y + r.h * gy, 0]);
    for (const [x, y, rot] of cand) { const q = E3.rect(x, y, fw, fd, rot); if (E3.okFloor(C, r, q, it.uid)) return { place: 'floor', x: Math.round(x), y: Math.round(y), z: 0, rot }; }
    for (const [x, y, rot] of cand) { const q = E3.rect(x, y, fw, fd, rot); if (q.x0 >= r.x && q.y0 >= r.y && q.x1 <= r.x + r.w && q.y1 <= r.y + r.h && !C.big.some(o => P(o).cat !== 'rug' && hits(q, foot(o), 0)) && !(C.F.fixtures || []).some(f => hits(q, box(f), 0))) return { place: 'floor', x: Math.round(x), y: Math.round(y), z: 0, rot }; }
    return { place: 'floor', x: r.x + r.w / 2, y: r.y + r.h / 2, z: 0, rot: 0, crowded: 1 };
  },
  wallSpot(C, it, I, n, lean) {
    const F = C.F, r = roomOf(F, it.room); if (!r) return null; const fw = E3.fw(I, n), H = I.h, WH = V3.WH * 100, out = [];
    const inRoom = C.big.filter(o => o.room === it.room && P(o).cat !== 'rug');
    for (const e of E3.walls(F, r)) {
      const holes = E3.holes(F, e), near = inRoom.map(o => { const b = foot(o), dist = e.wall === 'top' ? b.y0 - e.c : e.wall === 'bottom' ? e.c - b.y1 : e.wall === 'left' ? b.x0 - e.c : e.c - b.x1; return dist < 22 ? { a: e.hz ? b.x0 : b.y0, b: e.hz ? b.x1 : b.y1, top: P(o).cat === 'bed' || P(o).cat === 'kidbed' ? Math.min(100, P(o).h || 90) : clamp(P(o).h || 60, 1, 220), cat: P(o).cat, close: dist < 8 } : null; }).filter(Boolean);
      const anchors = lean ? [] : near.filter(q => ['sofa', 'sofabed', 'bed', 'kidbed', 'guestbed', 'dresser', 'tvbench', 'desk', 'cabinet', 'side', 'night', 'coffee'].includes(q.cat) && q.top <= 110).sort((a, b) => (b.b - b.a) - (a.b - a.a));
      const us = anchors.map(q => [(q.a + q.b) / 2, q.top]); us.push([(e.a + e.b) / 2, 0]); for (let k = 10; k < (e.b - e.a) / 2; k += 10) us.push([(e.a + e.b) / 2 - k, 0], [(e.a + e.b) / 2 + k, 0]);
      for (const [u0, base] of us) {
        const u = Math.round(u0 / 5) * 5, a0 = u - fw / 2, a1 = u + fw / 2; if (a0 < e.a + 5 || a1 > e.b - 5) continue;
        let z = lean ? 1 : base ? base + 14 : 100 - H / 2; z = lean ? 1 : clamp(z, Math.min(30, WH - H - 4), Math.max(5, WH - H - 4)); if (!lean && z < 5) z = 5;
        if (holes.some(o => a1 > o.a - 8 && a0 < o.b + 8 && (o.type !== 'window' || z < 80))) continue;
        if (near.some(q => a1 > q.a - 2 && a0 < q.b + 2 && (lean || q.top > z + H * .35))) continue;
        if (C.wallUsed.some(w => w.room === it.room && w.rot === e.rot && a1 > w.a0 - 8 && a0 < w.a1 + 8 && z + H > w.z0 - 6 && z < w.z1 + 6)) continue;
        const [x, y] = E3.wallPt(e, u); if (lean && !E3.okFloor(C, r, E3.rect(...(e.wall === 'top' ? [x, y + 7] : e.wall === 'bottom' ? [x, y - 7] : e.wall === 'left' ? [x + 7, y] : [x - 7, y]), fw, 12, e.rot), it.uid)) continue;
        out.push({ place: lean ? 'lean' : 'wall', x, y, z: Math.round(z), rot: e.rot, tilt: lean ? -.07 : 0, score: (base ? 0 : 1) + (e.wall === 'top' ? 0 : .5) }); break;
      }
    }
    out.sort((a, b) => a.score - b.score); return out[0] || null;
  },
  auto(it, C) {
    const F = C.F, I = V3.info(P(it)), n = E3.copies(it, I), base = E3.base(it, I), r = roomOf(F, it.room); if (!r) return null;
    const mk = o => o && Object.assign({}, base, o);
    const onSurf = (prefs, softOnly) => {
      const fw = E3.fw(I, n), list = C.sf.filter(s => s.room === it.room && prefs.includes(s.cat) && (softOnly ? s.soft : true) && (s.soft || s.top <= (I.shape === 'box' || I.shape === 'basket' ? 200 : 140))).sort((a, b) => (spots(a) > 0) - (spots(b) > 0) || prefs.indexOf(a.cat) - prefs.indexOf(b.cat));
      for (const s of list) {
        const g = E3.group(I.shape), pref = (R, hw, hd) => s.soft ? [R.x0 + hw + (spots(s) * 8), R.y0 + hd] : g === 'lamp' ? (s.cat === 'night' ? [0, R.y0 + hd] : [R.x1 - hw - 2, R.y0 + hd + 2]) : g === 'plant' ? [R.x0 + hw + 3, R.y0 + hd + 2] : g === 'kitchen' ? [R.x0 + hw + 10, R.y0 + hd + 2] : g === 'box' ? [R.x0 + hw, 0] : [0, 0];
        const q = E3.slot(s, fw, I.d, pref); if (!q) continue;
        const [x, y] = E3.toW(s, q[0], q[1]); return mk({ place: 'top', skey: s.key, surf: s.uid, lx: q[0], ly: q[1], lrot: 0, x, y, z: s.top, rot: s.rot, tilt: s.soft && I.kind === 'seat' && I.shape === 'cushion' ? -.3 : 0 });
      }
      return null;
    };
    const spots = s => C.spots.filter(p => p.skey === s.key).length;
    const floor = mode => mk(E3.floorSpot(C, it, I, n, mode));
    switch (I.kind) {
      case 'win': {
        const wins = []; E3.walls(F, r).forEach(e => E3.holes(F, e).forEach(o => { if (o.type === 'window' || o.type === 'slider') wins.push({ e, o }); }));
        const free = wins.filter(x => !C.winUsed.has(x.o.a + ',' + x.o.b + ',' + x.e.c)).slice(0, clamp(it.qty || 1, 1, 6));
        if (!free.length) return [mk(E3.wallSpot(C, it, { ...I, w: 120, h: 110 }, 1)) || floor('wall')].map(s => s && Object.assign(s, { w: 120, h: 110, n: 1 }));
        return free.map(({ e, o }) => { C.winUsed.add(o.a + ',' + o.b + ',' + e.c); const u = (Math.max(o.a, e.a) + Math.min(o.b, e.b)) / 2, L = Math.min(o.b, e.b) - Math.max(o.a, e.a), [x, y] = E3.wallPt(e, u); return mk({ place: 'win', x, y, z: 0, rot: e.rot, n: 1, w: L + (I.shape === 'blind' ? 0 : 12), h: I.shape === 'blind' ? V3.WH * 100 - 4 : V3.WH * 100 - 6, fixed: 1 }); });
      }
      case 'wall': return [mk(E3.wallSpot(C, it, I, n)) || floor('wall')];
      case 'lean': return [mk(E3.wallSpot(C, it, I, 1, true)) || floor('corner')].map(s => Object.assign(s, { n: 1 }));
      case 'hang': { const t = C.big.find(o => o.room === it.room && isTable(P(o))) || C.big.find(o => o.room === it.room && ['coffee', 'desk', 'bed'].includes(P(o).cat)); return [mk({ place: 'hang', x: t ? t.x : r.x + r.w / 2, y: t ? t.y : r.y + r.h / 2, z: t && isTable(P(t)) ? 150 : 175, rot: 0, n: 1 })]; }
      case 'chair': {
        const out = []; for (let k = 0; k < n; k++) {
          const s = C.sf.find(q => q.room === it.room && q.cat === 'desk' && !C.chaired.has(q.key)) || C.sf.find(q => q.room === it.room && isTable({ cat: q.cat }) && !C.chaired.has(q.key) && !((C.host[q.uid] || {}).chairs > 0));
          if (s) { C.chaired.add(s.key); const ly = s.rect.y1 + 1 + I.d / 2 - 12, [x, y] = E3.toW(s, 0, ly); out.push(mk({ place: 'floor', skey: s.key, surf: s.uid, floorLevel: true, lx: 0, ly, lrot: 180, x, y, z: 0, rot: (s.rot + 180) % 360, n: 1 })); }
          else out.push(Object.assign(floor('wall'), { n: 1 }));
        }
        return out;
      }
      case 'tablehost': return [floor('wall')];
      case 'fold': return [mk(E3.floorSpot(C, it, { ...I, d: 10 }, n, 'wall'))];
      case 'floor': return [floor(r.type === 'balcony' || /mat|oset|dset|deskset/.test(I.shape) ? 'centre' : /plant|pstand|lantern|glow/.test(I.shape) ? 'corner' : 'wall')];
      case 'seat': return [onSurf(E3.PREF.soft, true) || onSurf(E3.PREF.deco) || floor('wall')];
      case 'toy': return [onSurf(E3.PREF.toy) || floor('wall')];
      case 'bedhost': return [I.shape === 'linen' ? onSurf(E3.PREF.box) || floor('wall') : floor('wall')];
      default: return [onSurf(E3.PREF[E3.group(I.shape)] || E3.PREF.deco) || floor(I.shape === 'plant' ? 'corner' : 'wall')];
    }
  },

  /* ---------- dragging ---------- */
  bind() {
    const el = V3.R.domElement; E3.dr = null;
    el.addEventListener('pointerdown', E3.down, { capture: true }); el.addEventListener('pointermove', E3.move); el.addEventListener('pointerup', E3.up); el.addEventListener('pointercancel', E3.up);
    const tip = document.createElement('div'); tip.className = 'e3tip'; tip.style.cssText = 'position:absolute;left:12px;top:10px;max-width:min(420px,calc(100% - 24px));background:rgba(255,255,255,.92);border-radius:10px;padding:7px 11px;font-size:12px;line-height:1.35;color:#333;box-shadow:0 1px 6px rgba(0,0,0,.12);pointer-events:none';
    tip.textContent = 'Drag any piece to move it. Lamps, plants and frames can go on tables, shelves and walls. Press R or Turn to rotate the selected piece.'; V3.host.appendChild(tip);
    const ui = document.createElement('div'); ui.className = 'e3ui'; ui.style.cssText = 'position:absolute;left:0;top:0;display:none;transform:translate(-50%,-100%);gap:4px;align-items:center;background:#fff;border-radius:99px;padding:4px;box-shadow:0 2px 10px rgba(0,0,0,.2);font-size:12px;white-space:nowrap;z-index:2';
    V3.host.appendChild(ui); Object.assign(E3, { ui, tip, uiKey: '' });
  },
  unbind() { E3.dr = null; E3.ui && E3.ui.remove(); E3.tip && E3.tip.remove(); E3.ui = E3.tip = null; },
  btn(label, fn, title) { return `<button type="button" title="${esc(title || label)}" onclick="${fn}" style="border:0;border-radius:99px;background:#F0EEEA;padding:6px 12px;font-weight:700;font-size:12px;cursor:pointer">${esc(label)}</button>`; },
  frame() {
    const ui = E3.ui; if (!ui) return; const it = S.sel && S.items.find(i => i.uid === S.sel), line = V3.selLine;
    if (!it || !line || !line.parent || (E3.dr && E3.dr.moved)) { ui.style.display = 'none'; return; }
    const I = drawn(P(it)) ? null : V3.info(P(it)), sp = !I ? null : (V3.cx.spots || []).find(s => s.it === it), key = it.uid + '|' + !!it.on + '|' + (sp && sp.kind);
    if (E3.uiKey !== key) { E3.uiKey = key; ui.innerHTML = (sp && (sp.place === 'win' || sp.place === 'wall' || sp.place === 'lean') ? '' : E3.btn('Turn', 'E3.turn()', 'Turn 90 degrees (R)')) + (I && it.on ? E3.btn('Suggested spot', 'E3.reset()', 'Put it back where LifeStage suggested') : '') + E3.btn('Done', 'S.sel=null;drawStudio()', 'Clear the selection'); }
    const v = line.parent.localToWorld(V3.selTop.clone()).project(V3.cam); if (v.z > 1) { ui.style.display = 'none'; return; }
    const W = V3.R.domElement.clientWidth, H = V3.R.domElement.clientHeight; ui.style.display = 'flex'; ui.style.left = clamp((v.x + 1) / 2 * W, 90, W - 90) + 'px'; ui.style.top = clamp((1 - v.y) / 2 * H - 12, 60, H - 10) + 'px';
  },
  ray(e) { const { THREE } = T3, b = V3.R.domElement.getBoundingClientRect(); E3.rc = E3.rc || new THREE.Raycaster(); E3.rc.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), V3.cam); return E3.rc; },
  pick(e) { const rc = E3.ray(e); for (const h of rc.intersectObjects(V3.grp.children, true)) { let o = h.object; if (o.userData.ghost) continue; while (o && !o.userData.uid) o = o.parent; if (o) return { o, uid: o.userData.uid, pt: h.point, fixed: !!o.userData.fixed }; } return null; },
  cm(v) { const F = V3.F; return [v.x * 100 + F.w / 2, v.z * 100 + F.h / 2]; },
  X: v => (v - V3.F.w / 2) / 100, Z: v => (v - V3.F.h / 2) / 100,
  atY(e, y) { const r = E3.ray(e).ray; if (Math.abs(r.direction.y) < 1e-6) return null; const t = (y - r.origin.y) / r.direction.y; if (t < 0) return null; return { t, p: r.at(t, new T3.THREE.Vector3()) }; },
  others(it) { return S.items.filter(o => o !== it && o.floor === it.floor && drawn(P(o)) && !o.later && P(o).cat !== 'rug'); },
  fitsBig(it, x, y, rot) {
    const k = [it.x, it.y, it.rot]; it.x = x; it.y = y; it.rot = rot; const F = floorOf(it.floor), b = foot(it), r = roomOf(F, it.room);
    let ok = !!r && b.x0 >= r.x - 1 && b.y0 >= r.y - 1 && b.x1 <= r.x + r.w + 1 && b.y1 <= r.y + r.h + 1;
    if (ok && P(it).cat !== 'rug') ok = !E3.others(it).some(o => hits(b, foot(o), 1)) && !(F.fixtures || []).some(q => hits(b, box(q), 1));
    [it.x, it.y, it.rot] = k; return ok;
  },
  magnet(it, x, y) { const r = roomOf(floorOf(it.floor), it.room); if (!r) return [x, y]; const k = [it.x, it.y]; it.x = x; it.y = y; const b = foot(it); [it.x, it.y] = k; if (Math.abs(b.x0 - r.x - 2) < 9) x += r.x + 2 - b.x0; else if (Math.abs(r.x + r.w - 2 - b.x1) < 9) x += r.x + r.w - 2 - b.x1; if (Math.abs(b.y0 - r.y - 2) < 9) y += r.y + 2 - b.y0; else if (Math.abs(r.y + r.h - 2 - b.y1) < 9) y += r.y + r.h - 2 - b.y1; return [Math.round(x), Math.round(y)]; },
  down(e) {
    if (e.button !== 0 || !V3.grp) return; E3.dn = [e.clientX, e.clientY]; const h = E3.pick(e); if (!h || h.fixed) return;
    const it = S.items.find(i => i.uid === h.uid); if (!it || it.floor !== V3.F.id) return;
    V3.ctl.enabled = false; V3.fly = null; try { V3.R.domElement.setPointerCapture(e.pointerId); } catch (x) { }
    E3.dr = { it, h, moved: false, before: stateNow(), keep: { x: it.x, y: it.y, rot: it.rot } };
  },
  move(e) {
    const D = E3.dr; if (!D) return; if (!D.moved) { if (Math.hypot(e.clientX - E3.dn[0], e.clientY - E3.dn[1]) < 5) return; D.moved = true; E3.begin(D, e); if (!D.mode) return; }
    if (D.mode) E3[D.mode](D, e);
  },
  begin(D, e) {
    const it = D.it; if (S.sel !== it.uid) { S.sel = it.uid; V3.build(); drawSide(); } D.g = (V3.groups[it.uid] || [])[0]; if (!D.g) return;
    if (drawn(P(it))) { D.mode = 'dragBig'; D.py = D.h.pt.y; const q = E3.atY(e, D.py); const [gx, gy] = q ? E3.cm(q.p) : [it.x, it.y]; D.off = [it.x - gx, it.y - gy]; D.ok0 = E3.fitsBig(it, it.x, it.y, it.rot); return; }
    const sp = V3.cx.spots.find(s => s.it === it); if (!sp || sp.fixed) return; D.sp = sp; D.I = V3.info(P(it)); D.fw = E3.fw(D.I, sp.n || 1);
    V3.grp.attach(D.g); D.rot = sp.rot || 0; D.lrot = sp.lrot || 0;
    D.mode = sp.place === 'wall' || sp.place === 'lean' ? 'dragWall' : sp.place === 'hang' ? 'dragHang' : 'dragSmall';
    D.r = roomOf(V3.F, it.room); D.cand = null;
  },
  dragBig(D, e) {
    const it = D.it, q = E3.atY(e, D.py); if (!q) return; const [gx, gy] = E3.cm(q.p); let x = Math.round((gx + D.off[0]) / 10) * 10, y = Math.round((gy + D.off[1]) / 10) * 10;[x, y] = E3.magnet(it, x, y);
    for (const [a, b] of [[x, y], [x, it.y], [it.x, y]]) if (!D.ok0 || E3.fitsBig(it, a, b, it.rot)) { it.x = a; it.y = b; break; }
    D.g.position.set(E3.X(it.x), 0, E3.Z(it.y)); if (V3.selLine) V3.selLine.material.color.set(E3.fitsBig(it, it.x, it.y, it.rot) ? '#0058A3' : '#D0342C');
  },
  dragSmall(D, e) {
    const it = D.it, I = D.I, kind = I.kind, sf = (V3.cx.sf || []).filter(s => s.room === it.room), soft = ['seat', 'toy', 'bedhost'].includes(kind), mine = s => (V3.cx.spots || []).filter(p => p.skey === s.key && p.it !== it && !p.floorLevel);
    let best = null;
    if (!['chair', 'fold', 'tablehost', 'floor'].includes(kind) || /plant|box|basket|deco|glow|lantern|toybox|softtoy/.test(I.shape)) for (const s of sf) {
      if (s.soft && !soft) continue; const q = E3.atY(e, s.top / 100); if (!q) continue; const [wx, wy] = E3.cm(q.p), [lx, ly] = E3.toL(s, wx, wy), R = s.rect;
      if (lx < R.x0 - 6 || lx > R.x1 + 6 || ly < R.y0 - 6 || ly > R.y1 + 6) continue; if (!best || q.t < best.t) best = { t: q.t, s, lx, ly };
    }
    let c = null;
    if (best) {
      const s = best.s, t = Math.round(D.lrot / 90) % 2 !== 0, hw = (t ? I.d : D.fw) / 2, hd = (t ? D.fw : I.d) / 2, R = s.rect;
      const lx = clamp(Math.round(best.lx / 5) * 5, Math.min(0, R.x0 + hw), Math.max(0, R.x1 - hw)), ly = clamp(Math.round(best.ly / 5) * 5, Math.min(0, R.y0 + hd), Math.max(0, R.y1 - hd)), q = E3.rect(lx, ly, D.fw, I.d, D.lrot);
      const busy = [...s.used.filter(u => u.uid !== it.uid), ...mine(s).map(p => E3.rect(p.lx, p.ly, E3.fw(V3.info(P(p.it)), p.n || 1), p.d, p.lrot || 0))];
      let at = busy.some(u => hits(q, u, -1)) ? null : [lx, ly];
      if (!at && !t) at = E3.slot({ rect: R, used: busy }, D.fw, I.d, () => [best.lx, best.ly]); // nearest free spot on this surface
      if (at) { const [x, y] = E3.toW(s, at[0], at[1]); c = { on: s.key, s, lx: at[0], ly: at[1], x, y, z: s.top, rot: (s.rot + D.lrot) % 360 }; }
    } else {
      const q = E3.atY(e, 0); if (q && D.r) {
        const [gx, gy] = E3.cm(q.p), x = Math.round(gx / 10) * 10, y = Math.round(gy / 10) * 10, rr = E3.rect(x, y, D.fw, I.d, D.rot), F = V3.F, R = D.r;
        const ok = rr.x0 >= R.x && rr.y0 >= R.y && rr.x1 <= R.x + R.w && rr.y1 <= R.y + R.h && !E3.others(it).some(o => hits(rr, foot(o), 1)) && !(F.fixtures || []).some(f => hits(rr, box(f), 1)) && !(V3.cx.floorUsed || []).some(u => u.uid !== it.uid && hits(rr, u, 1));
        if (ok) c = { on: 'floor', x, y, z: 0, rot: D.rot };
      }
    }
    if (!c) return; D.cand = c; D.g.position.set(E3.X(c.x), c.z / 100, E3.Z(c.y)); D.g.rotation.set(c.s && kind === 'seat' && c.s.soft && I.shape === 'cushion' ? -.3 : 0, -c.rot * Math.PI / 180, 0, 'YXZ');
  },
  dragWall(D, e) {
    const it = D.it, I = D.I, r = D.r; if (!r) return; const ray = E3.ray(e).ray, F = V3.F, WH = V3.WH * 100, lean = D.sp.place === 'lean'; let best = null;
    for (const w of E3.walls(F, r)) {
      const dir = w.hz ? ray.direction.z : ray.direction.x; if (Math.abs(dir) < 1e-6) continue; if ((w.wall === 'top' && dir > 0) || (w.wall === 'bottom' && dir < 0) || (w.wall === 'left' && dir > 0) || (w.wall === 'right' && dir < 0)) continue;
      const c = w.hz ? E3.Z(w.c) : E3.X(w.c), t = (c - (w.hz ? ray.origin.z : ray.origin.x)) / dir; if (t < 0) continue; const p = ray.at(t, new T3.THREE.Vector3()), [px, py] = E3.cm(p), u = w.hz ? px : py, hgt = p.y * 100;
      if (u < w.a - 20 || u > w.b + 20 || hgt < -10 || hgt > WH + 40) continue; if (!best || t < best.t) best = { t, w, u, hgt };
    }
    if (!best) return; const w = best.w, u = clamp(Math.round(best.u / 10) * 10, w.a + D.fw / 2 + 4, w.b - D.fw / 2 - 4), z = lean ? 1 : clamp(Math.round((best.hgt - I.h / 2) / 5) * 5, 5, Math.max(5, WH - I.h - 2)), a0 = u - D.fw / 2, a1 = u + D.fw / 2;
    if (E3.holes(F, w).some(o => a1 > o.a - 4 && a0 < o.b + 4 && (o.type !== 'window' || z < 78))) return;
    if ((V3.cx.walls || []).some(q => q.uid !== it.uid && q.room === it.room && q.rot === w.rot && a1 > q.a0 - 2 && a0 < q.a1 + 2 && z + I.h > q.z0 - 2 && z < q.z1 + 2)) return;
    const [x, y] = E3.wallPt(w, u); D.cand = { on: lean ? 'lean' : 'wall', x, y, z, rot: w.rot }; D.g.position.set(E3.X(x), z / 100, E3.Z(y)); D.g.rotation.set(lean ? -.07 : 0, -w.rot * Math.PI / 180, 0, 'YXZ');
  },
  dragHang(D, e) {
    const it = D.it, q = E3.atY(e, (D.sp.z || 150) / 100), r = D.r; if (!q || !r) return; const [gx, gy] = E3.cm(q.p), x = clamp(Math.round(gx / 10) * 10, r.x + 20, r.x + r.w - 20), y = clamp(Math.round(gy / 10) * 10, r.y + 20, r.y + r.h - 20);
    D.cand = { on: 'hang', x, y, z: D.sp.z || 150, rot: 0 }; D.g.position.set(E3.X(x), D.cand.z / 100, E3.Z(y));
  },
  up(e) {
    if (V3.ctl) V3.ctl.enabled = true; const D = E3.dr; E3.dr = null;
    if (!D) { if (E3.dn && e && e.type === 'pointerup' && Math.hypot(e.clientX - E3.dn[0], e.clientY - E3.dn[1]) < 5) { const h = E3.pick(e), u = h ? h.uid : null; if (S.sel !== u) { S.sel = u; V3.build(); drawSide(); } } E3.dn = null; return; }
    const it = D.it; E3.dn = null;
    if (!D.moved) { if (S.sel !== it.uid) { S.sel = it.uid; V3.build(); drawSide(); } return; }
    if (D.mode === 'dragBig') { if (D.ok0 && !E3.fitsBig(it, it.x, it.y, it.rot)) Object.assign(it, D.keep); }
    else if (D.cand) E3.save(it, D.cand); else { V3.build(); return; }
    if (it.x === D.keep.x && it.y === D.keep.y && it.rot === D.keep.rot && D.mode === 'dragBig') { V3.build(); return; }
    S.undo.push(D.before); S.redo = []; S.sel = it.uid; drawStudio();
  },
  save(it, c) {
    if (c.s) { it.on = c.on; it.ox = Math.round(c.lx); it.oy = Math.round(c.ly); it.z = c.s.top; it.lrot = Math.round(c.rot - c.s.rot + 360) % 360; }
    else { it.on = c.on; it.z = c.z; delete it.ox; delete it.oy; delete it.lrot; }
    it.x = Math.round(c.x); it.y = Math.round(c.y); it.rot = Math.round(c.rot || 0) % 360;
    const I = V3.info(P(it)); if (c.on === 'floor' && ['chair', 'fold', 'tablehost'].includes(I.kind)) { // a chair left at a desk or table moves with it
      const s = (V3.cx.sf || []).find(q => q.room === it.room && ['desk', 'dtable', 'conf'].includes(q.cat) && (() => { const [lx, ly] = E3.toL(q, it.x, it.y); return lx > q.rect.x0 - 40 && lx < q.rect.x1 + 40 && ly > q.rect.y0 - 70 && ly < q.rect.y1 + 70; })());
      if (s) { const [lx, ly] = E3.toL(s, it.x, it.y); Object.assign(it, { on: s.key, ox: Math.round(lx), oy: Math.round(ly), z: 0, lrot: (it.rot - s.rot + 360) % 360 }); }
    }
  },
  /* keep a suggested spot as a saved one, so the next change does not move it */
  pin(it) { const sp = (V3.cx.spots || []).find(s => s.it === it); if (!sp || it.on) return sp; const s = sp.skey && V3.cx.sf.find(q => q.key === sp.skey); if (s) E3.save(it, { on: s.key, s, lx: sp.lx, ly: sp.ly, x: sp.x, y: sp.y, rot: sp.rot }); else E3.save(it, { on: sp.place === 'top' ? 'floor' : sp.place, x: sp.x, y: sp.y, z: sp.z, rot: sp.rot }); if (s && sp.floorLevel) it.z = 0; return sp; },
  turn() {
    const it = S.items.find(i => i.uid === S.sel); if (!it || it.later) return; const before = stateNow();
    if (drawn(P(it))) {
      const rot = (it.rot + 90) % 360, ok0 = E3.fitsBig(it, it.x, it.y, it.rot), ring = [[0, 0]]; for (let k = 10; k <= 80; k += 10) for (let a = -k; a <= k; a += 10) ring.push([a, -k], [a, k], [-k, a], [k, a]);
      let at = null; for (const [dx, dy] of ring) { const [x, y] = E3.magnet({ ...it, rot }, it.x + dx, it.y + dy); if (E3.fitsBig(it, x, y, rot)) { at = [x, y]; break; } }
      if (!at && ok0) return toast('There is no room to turn it here. Move it first.'); if (!at) at = [it.x, it.y];
      it.rot = rot; [it.x, it.y] = at;
    } else {
      const s0 = (V3.cx.spots || []).find(s => s.it === it); if (s0 && (s0.place === 'wall' || s0.place === 'lean' || s0.place === 'win')) return toast('This one hangs on the wall. Drag it to another wall to turn it.'); E3.pin(it);
      if (it.lrot != null && it.on !== 'floor') it.lrot = (it.lrot + 90) % 360; it.rot = (it.rot + 90) % 360;
    }
    S.undo.push(before); S.redo = []; drawStudio();
  },
  reset() { const it = S.items.find(i => i.uid === S.sel); if (!it) return; snap();['on', 'ox', 'oy', 'z', 'lrot'].forEach(k => delete it[k]); it.x = it.y = it.rot = 0; drawStudio(); },
  nudge(dx, dy) { const it = S.items.find(i => i.uid === S.sel); if (!it || !drawn(P(it)) || it.later) return; const x = it.x + dx, y = it.y + dy; if (E3.fitsBig(it, it.x, it.y, it.rot) && !E3.fitsBig(it, x, y, it.rot)) return; snap(); it.x = x; it.y = y; drawStudio(); }
};
document.addEventListener('keydown', e => {
  if (!V3.on || !V3.edit || S.view !== '3d' || document.body.dataset.page !== 'studio' || !S.sel || e.target.matches('input,textarea,select') || e.ctrlKey || e.metaKey) return;
  const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
  if (m) { e.preventDefault(); E3.nudge(...m); } else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); E3.turn(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && typeof del === 'function') { e.preventDefault(); del(); }
});
