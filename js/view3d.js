/* 3D dollhouse of the current design. Needs assets/three.bundle.js (global T3).
   Big pieces come from piece(), small things (lamps, plants, pictures, curtains...) from small().
   Where small things sit is worked out by js/edit3d.js (E3), which also handles dragging. */
const V3 = {
  on: false, WH: 1.25,
  start(host) {
    V3.stop(); if (!window.T3) { host.innerHTML = '<p class="small" style="padding:30px">3D is not available in this browser.</p>'; return; }
    const { THREE, OrbitControls } = T3; let R;
    try { R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (e) { host.innerHTML = '<p class="small" style="padding:30px">3D is not available in this browser.</p>'; return; }
    const W = host.clientWidth, H = host.clientHeight; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; host.innerHTML = ''; host.appendChild(R.domElement);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, W / H, .1, 100), ctl = new OrbitControls(cam, R.domElement);
    sc.background = new THREE.Color('#EFEBE4'); ctl.enableDamping = true; ctl.maxPolarAngle = 1.42; ctl.minDistance = 2; ctl.maxDistance = 24; ctl.addEventListener('start', () => { V3.fly = null; });
    sc.add(new THREE.HemisphereLight('#fff8ee', '#b9a88f', 1.5)); const sun = new THREE.DirectionalLight('#fff1da', 2.6); sun.position.set(-5, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sc.add(sun);
    Object.assign(V3, { on: true, R, sc, cam, ctl, host, grp: null, fly: null, edit: host.id === 'v3' && typeof E3 !== 'undefined' }); V3.build(); V3.home(true);
    if (V3.edit) E3.bind();
    else { const ray = new THREE.Raycaster(); let dn = null; R.domElement.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]); R.domElement.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const b = R.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); let o = (ray.intersectObjects(V3.grp.children, true)[0] || {}).object; while (o && !o.userData.uid) o = o.parent; S.sel = o ? o.userData.uid : null; V3.build(); drawSide(); }); }
    V3.obs = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (w && h) { R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } }); V3.obs.observe(host);
    const loop = () => { if (!V3.on) return; V3.raf = requestAnimationFrame(loop); if (V3.fly) { const f = V3.fly; f.t = Math.min(1, f.t + .035); const k = 1 - Math.pow(1 - f.t, 3); cam.position.lerpVectors(f.p0, f.p1, k); ctl.target.lerpVectors(f.q0, f.q1, k); if (f.t >= 1) V3.fly = null; } ctl.update(); if (V3.edit) E3.frame(); R.render(sc, cam); }; loop();
  },
  stop() { if (!V3.on) return; V3.on = false; cancelAnimationFrame(V3.raf); if (V3.edit) E3.unbind(); V3.obs && V3.obs.disconnect(); V3.ctl.dispose(); V3.R.dispose(); V3.R.domElement.remove(); },
  go(p, q, now) { const { THREE } = T3, a = new THREE.Vector3(...p), b = new THREE.Vector3(...q); if (now) { V3.cam.position.copy(a); V3.ctl.target.copy(b); V3.fly = null; } else V3.fly = { t: 0, p0: V3.cam.position.clone(), p1: a, q0: V3.ctl.target.clone(), q1: b }; },
  home(now) { const F = floorOf(S.floor), w = F.w / 100, h = F.h / 100, k = Math.max(w, h * 1.5, 4) * (V3.cam.aspect < 1.1 ? 1.5 : 1.05); V3.go([-w * .16, k * .92, h / 2 + k * .72], [0, 0, .15], now); },
  room(id) { const F = floorOf(S.floor), r = roomOf(F, id); if (!r) return V3.home(); const cx = (r.x + r.w / 2 - F.w / 2) / 100, cz = (r.y + r.h / 2 - F.h / 2) / 100, k = Math.max(r.w, r.h) / 100; V3.go([cx + k * .25, k * .95 + .9, cz + k * 1.15], [cx, .3, cz]); },
  tex(kind, c) {
    const { THREE } = T3, key = kind + c; V3.cache = V3.cache || {}; if (V3.cache[key]) return V3.cache[key]; const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); let sd = 7; const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    g.fillStyle = c; g.fillRect(0, 0, n, n);
    if (kind === 'wood') for (let y = 0; y < 8; y++) { let x = -rd() * 160; while (x < n) { const w = 150 + rd() * 120; g.fillStyle = mix(c, rd() > .5 ? '#ffffff' : '#3a2815', rd() * .13); g.fillRect(x, y * 64, w - 2, 62); g.strokeStyle = 'rgba(60,40,20,.08)'; for (let k = 0; k < 4; k++) { g.beginPath(); const yy = y * 64 + rd() * 60; g.moveTo(x, yy); g.bezierCurveTo(x + w / 3, yy + 5, x + w * .6, yy - 5, x + w, yy); g.stroke(); } x += w; } }
    else if (kind === 'tile') { g.strokeStyle = '#d6d3cb'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 128, -4, 128, n + 8); g.strokeRect(-4, i * 128, n + 8, 128); } }
    else for (let i = 0; i < 2600; i++) { g.fillStyle = rd() > .5 ? 'rgba(255,255,255,.16)' : 'rgba(40,30,20,.06)'; g.fillRect(rd() * n, rd() * n, 2, 2); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.5, .5); t.anisotropy = 4; return (V3.cache[key] = t);
  },
  mat(c, o = {}) { const { THREE } = T3, k = 'm' + c + JSON.stringify(o); V3.cache = V3.cache || {}; return V3.cache[k] || (V3.cache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: .82, ...o })); },
  build() {
    const { THREE } = T3; if (V3.grp) { V3.sc.remove(V3.grp); V3.grp.traverse(o => o.geometry && o.geometry.dispose()); }
    const G = V3.grp = new THREE.Group(), F = floorOf(S.floor), st = STYLES[S.answers.style], ox = F.w / 2, oy = F.h / 2, X = v => (v - ox) / 100, Z = v => (v - oy) / 100, WH = V3.WH;
    V3.F = F; V3.groups = {}; V3.selLine = null; V3.selTop = null;
    const bx = (w, h, d, m, x, y, z, par = G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
    bx(F.w / 100 + 3, .06, F.h / 100 + 3, V3.mat('#E3DDD2'), 0, -.1, 0);
    F.rooms.forEach(r => { const k = r.type === 'closet' ? 'plain' : floorKind(r), c = k === 'wood' ? light(st.floor, .12) : k === 'tile' ? '#EFEDE8' : k === 'concrete' ? '#D2CFC9' : k === 'carpet' ? '#CFCDC8' : '#DDD5C6', t = V3.tex(k === 'wood' ? 'wood' : k === 'tile' ? 'tile' : 'plain', c), g = new THREE.PlaneGeometry(r.w / 100, r.h / 100), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r.w / 100, uv.getY(i) * r.h / 100); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .75 })); o.rotation.x = -Math.PI / 2; o.position.set(X(r.x + r.w / 2), r.type === 'closet' ? .004 : 0, Z(r.y + r.h / 2)); o.receiveShadow = true; G.add(o); });
    // walls: each room edge, split by openings
    const T = .1, seen = {}, wallM = V3.mat(st.wall), capM = V3.mat('#FBFAF7'), glass = new THREE.MeshStandardMaterial({ color: '#CFE6F2', transparent: true, opacity: .38, roughness: .1 });
    const edge = (hz, c, a, b) => {
      const cuts = (F.openings || []).filter(o => hz ? o.y1 === o.y2 && Math.abs(o.y1 - c) < 14 && Math.min(o.x2, b) - Math.max(o.x1, a) > 8 : o.x1 === o.x2 && Math.abs(o.x1 - c) < 14 && Math.min(o.y2, b) - Math.max(o.y1, a) > 8).map(o => [Math.max(a, hz ? o.x1 : o.y1), Math.min(b, hz ? o.x2 : o.y2), o.type]).sort((p, q) => p[0] - q[0]);
      const front = hz && c > F.h - 14, hh = front ? .32 : WH; // low front wall so you can see in
      const seg = (s, e, y0, y1, m) => { const L = (e - s) / 100; if (L < .02 || y1 - y0 < .01) return; const k = [hz, Math.round(c / 14), Math.round(s), Math.round(e), y0].join(); if (seen[k]) return; seen[k] = 1; bx(hz ? L : T, y1 - y0, hz ? T : L, m, hz ? X((s + e) / 2) : X(c), (y0 + y1) / 2, hz ? Z(c) : Z((s + e) / 2)); if (m === wallM) bx(hz ? L : T + .012, .016, hz ? T + .012 : L, capM, hz ? X((s + e) / 2) : X(c), y1 + .008, hz ? Z(c) : Z((s + e) / 2)); };
      let p = a - 5; cuts.forEach(([s, e, t]) => { seg(p, s, 0, hh, wallM); if (t === 'window') { seg(s, e, 0, Math.min(hh, .75), wallM); if (hh > .8) seg(s, e, .77, hh, glass); } else if (t === 'slider' && hh > .4) seg(s, e, 0, hh, glass); p = e; }); seg(p, b + 5, 0, hh, wallM);
    };
    F.rooms.forEach(r => { const o = 5; edge(true, r.y - o, r.x, r.x + r.w); edge(true, r.y + r.h + o, r.x, r.x + r.w); edge(false, r.x - o, r.y, r.y + r.h); edge(false, r.x + r.w + o, r.y, r.y + r.h); });
    (F.fixtures || []).forEach(x => { const w = x.w / 100, d = x.h / 100, cx = X(x.x + x.w / 2), cz = Z(x.y + x.h / 2); if (x.type === 'stairs') { const n = 8, v = d >= w; for (let i = 0; i < n; i++) bx(v ? w : w / n, .14 * (i + 1), v ? d / n : d, V3.mat('#D9C6A8'), v ? cx : cx - w / 2 + w * (i + .5) / n, .07 * (i + 1), v ? cz + d / 2 - d * (i + .5) / n : cz); } else if (x.type === 'counter') { bx(w, .84, d, V3.mat('#8A929A'), cx, .42, cz); bx(w + .02, .04, d + .02, V3.mat('#E9DFCB'), cx, .86, cz); if (w > 1.7) { bx(.5, .03, .4, V3.mat('#AEB4B8', { metalness: .6, roughness: .3 }), cx + w * .18, .87, cz); bx(.6, .05, .56, V3.mat('#F4F4F2'), cx - w / 2 + .4, .87, cz); } } else if (x.type === 'fridge') bx(w, 1.2, d, V3.mat('#F2F3F3', { roughness: .35 }), cx, .6, cz); else if (x.type === 'cold' || x.type === 'closet') bx(w, 1.2, d, wallM, cx, .6, cz); else bx(w, x.type === 'post' ? 1.25 : .9, d, V3.mat('#E9E8E5'), cx, x.type === 'post' ? .62 : .45, cz); });
    const cx = typeof E3 !== 'undefined' ? E3.prep(F) : { host: {}, spots: [] }; V3.cx = cx;
    const keep = (uid, g) => { g.userData.uid = uid; (V3.groups[uid] = V3.groups[uid] || []).push(g); };
    S.items.filter(i => i.floor === F.id && drawn(P(i)) && !i.later).forEach(it => { const g = V3.pieceN(P(it), cx.host[it.uid], it.qty); g.position.set(X(it.x), 0, Z(it.y)); g.rotation.y = -it.rot * Math.PI / 180; keep(it.uid, g); G.add(g); });
    cx.spots.forEach(sp => { const g = V3.spotG(sp); if (!g) return; keep(sp.it.uid, g); if (sp.fixed) g.userData.fixed = 1; const host = sp.surf && (V3.groups[sp.surf] || [])[0]; if (host) { g.position.set(sp.lx / 100, sp.z / 100, sp.ly / 100); g.rotation.y = -(sp.lrot || 0) * Math.PI / 180; host.add(g); } else { g.position.set(X(sp.x), sp.z / 100, Z(sp.y)); g.rotation.y = -(sp.rot || 0) * Math.PI / 180; G.add(g); } });
    V3.sc.add(G); G.updateMatrixWorld(true);
    (V3.groups[S.sel] || []).forEach((g, i) => { const e = V3.outline(g, '#0058A3'); if (!i) { V3.selLine = e; V3.selTop = e.userData.top; } });
  },
  /* box outline around a group, in the group's own frame */
  outline(g, col) {
    const { THREE } = T3, inv = g.matrixWorld.clone().invert(), b = new THREE.Box3(), m = new THREE.Matrix4();
    g.traverse(o => { if (o.isMesh && !o.userData.ghost) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld))); } });
    if (b.isEmpty()) return null; const s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s.x + .05, s.y + .04, s.z + .05)), new THREE.LineBasicMaterial({ color: col })); e.position.copy(c); e.raycast = () => { }; e.userData.ghost = 1; g.add(e);
    e.userData.top = new THREE.Vector3(c.x, b.max.y, c.z); return e;
  },
  /* height of the top of a piece, in metres, matching piece() */
  top(p) {
    const h = (p.h || 0) / 100;
    switch (p.cat) {
      case 'dtable': case 'conf': return .755; case 'desk': return .75;
      case 'coffee': case 'side': return Math.min(h || .45, .6) + .02;
      case 'tvbench': return clamp(h, .3, .65);
      case 'shelf': case 'bshelf': case 'kidstore': case 'cabinet': case 'shoe': return clamp(h, .2, 2.05);
      case 'dresser': case 'night': return clamp(h, .3, 1.3);
      case 'cart': return .75; case 'bench': return clamp(h || .45, .3, .6);
      case 'sofa': case 'sofabed': return .485; case 'armchair': return .51; case 'bed': case 'kidbed': return .55; case 'guestbed': return .52; case 'crib': return .43;
    }
    return 0;
  },
  /* n copies of a piece side by side (quantity more than one) */
  pieceN(p, cx, n) {
    n = !isTable(p) ? clamp(Math.round(n || 1), 1, 8) : 1; if (n === 1) return V3.piece(p, cx);
    const { THREE } = T3, g = new THREE.Group(), w = size(p, S.hosting).w / 100 + .04;
    for (let i = 0; i < n; i++) { const k = V3.piece(p, cx); k.position.x = (i - (n - 1) / 2) * w; g.add(k); } return g;
  },
  piece(p, cx = {}) {
    cx = cx || {};
    const { THREE, RoundedBoxGeometry } = T3, g = new THREE.Group(), s = size(p, S.hosting), w = Math.max(.05, s.w / 100), d = Math.max(.05, s.d / 100), h = clamp((p.h || 0) / 100, .02, 2.2), t = (p.t || '').toLowerCase(), c = p.hx || '#cfc6b8', M = V3.mat(c), D = V3.mat(dark(c, .18)), L = V3.mat(light(c, .14)), leg = V3.mat(dark(c, .45)), sw = STYLES[S.answers.style].sw, ac = V3.mat(light(sw[2], .12)), white = V3.mat('#FAF8F4'), metal = V3.mat('#6A6E72', { metalness: .5, roughness: .45 });
    const B = (a, b, e, x, y, z, m = M, r = 0) => { const o = new THREE.Mesh(r ? new RoundedBoxGeometry(Math.max(a, .004), Math.max(b, .004), Math.max(e, .004), 3, Math.min(r, a / 2.1, b / 2.1, e / 2.1)) : new THREE.BoxGeometry(Math.max(a, .002), Math.max(b, .002), Math.max(e, .002)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const C = (r1, r2, hh, x, y, z, m = M, open) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(r1, .002), Math.max(r2, .002), Math.max(hh, .002), 24, 1, !!open), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const legs = (y, tk = .04, i = .05, m = leg) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(tk, y, tk, a * (w / 2 - i), y / 2, b * (d / 2 - i), m));
    const cM = cx.chairHx ? V3.mat(cx.chairHx) : M, cL = cx.chairHx ? V3.mat(light(cx.chairHx, .14)) : L, cLeg = cx.chairHx ? V3.mat(dark(cx.chairHx, .45)) : leg;
    const chair = (x, z, ry) => { const k = new THREE.Group(), q = (a, b, e, X, Y, Z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, e), m); o.position.set(X, Y, Z); o.castShadow = true; k.add(o); }; q(.42, .04, .42, 0, .45, 0, cL); q(.42, .4, .035, 0, .67, -.19, cM); [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => q(.035, .45, .035, a, .225, b, cLeg)); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); };
    const bedAt = (y0, head, rail) => { B(w, .28, d, 0, y0 + .16, 0, M, .02); if (head) B(w, head, .07, 0, y0 + head / 2, -d / 2 + .035, D, .02); B(w - .08, .22, d - .12, 0, y0 + .4, .03, white, .06); B(w - .04, .12, d * .58, 0, y0 + .49, d * .2, cx.bedHx ? V3.mat(cx.bedHx) : V3.mat(light(sw[2], .4)), .05); B(w - .02, .13, d * .14, 0, y0 + .505, d * .3, cx.bedHx ? V3.mat(dark(cx.bedHx, .12)) : ac, .05); const n = w > 1.2 ? 2 : 1; for (let i = 0; i < n; i++) B(w / n - .16, .15, .42, (i - (n - 1) / 2) * w / n, y0 + .57, -d / 2 + .36, white, .07); if (rail) { B(.03, .2, d * .62, w / 2 - .02, y0 + .62, -d * .12, M, .01); } };
    switch (p.cat) {
      case 'sofa': case 'sofabed': { const LS = d > 1.35 && w > 1.9, sd = LS ? .92 : Math.min(d, 1.1), n = Math.max(1, Math.round((w - .36) / .75)), cw = (w - .36) / n; B(w, .26, sd, 0, .2, -d / 2 + sd / 2, D, .05); if (LS) B(.95, .26, d, w / 2 - .475, .2, 0, D, .05); for (let i = 0; i < n; i++) { const ex = LS && i === n - 1 ? d - .2 : sd - .22, x = -w / 2 + .18 + cw * (i + .5); B(cw - .02, .17, ex, x, .4, -d / 2 + .2 + ex / 2, L, .06); B(cw - .03, .4, .2, x, .6, -d / 2 + .2, M, .08); } B(.17, .42, sd - .04, -w / 2 + .085, .37, -d / 2 + sd / 2, M, .06); B(.17, .42, (LS ? d : sd) - .04, w / 2 - .085, .37, LS ? 0 : -d / 2 + sd / 2, M, .06); B(w - .05, .5, .12, 0, .45, -d / 2 + .06, D, .05); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.04, .07, .04, a * (w / 2 - .07), .035, -d / 2 + sd / 2 + b * (sd / 2 - .07), leg)); break; }
      case 'armchair': { const rock = /rocking|poäng|poang/.test((p.n + ' ' + t).toLowerCase()); if (rock) { [-1, 1].forEach(k => { B(.035, .05, d, k * (w / 2 - .04), .03, 0, leg, .02); B(.035, .45, .035, k * (w / 2 - .04), .25, -d / 2 + .1, leg); B(.035, .035, d * .7, k * (w / 2 - .04), .5, 0, leg); }); const seat = B(w - .14, .08, d - .1, 0, .38, .02, L, .03); seat.rotation.x = -.12; const back = B(w - .14, .62, .08, 0, .68, -d / 2 + .12, L, .03); back.rotation.x = -.25; } else { B(w - .06, .2, d - .08, 0, .3, 0, D, .06); B(w - .24, .14, d - .2, 0, .44, .04, L, .06); B(w - .1, .55, .16, 0, .64, -d / 2 + .12, M, .07); B(.11, .3, d - .12, -w / 2 + .06, .45, 0, M, .05); B(.11, .3, d - .12, w / 2 - .06, .45, 0, M, .05); legs(.2, .04, .1); } break; }
      case 'bed': case 'kidbed': {
        const bunk = /bunk/.test(t), loft = /loft/.test(t) && h > 1.2, kid = p.cat === 'kidbed';
        if (bunk || loft) { const top = Math.max(1.2, h - .5);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.06, h, .06, a * (w / 2 - .03), h / 2, b * (d / 2 - .03), M)); if (bunk) bedAt(0, 0); bedAt(top - .1, 0); [-1, 1].forEach(k => B(w - .06, .14, .035, 0, top + .55, k * (d / 2 - .02), M)); B(.035, .14, d * .6, w / 2 - .02, top + .55, -d * .15, M); for (let i = 1; i < 5; i++) B(.4, .03, .03, w / 2 + .02, top * i / 5, d / 2 - .25, M); B(.03, top + .2, .03, w / 2 + .02, (top + .2) / 2, d / 2 - .05, M); B(.03, top + .2, .03, w / 2 + .02, (top + .2) / 2, d / 2 - .45, M); }
        else bedAt(0, Math.min(1, h || .9), kid);
        break;
      }
      case 'guestbed': B(w, .34, d, 0, .19, 0, M, .02); B(w - .08, .18, d - .1, 0, .43, .02, white, .05); B(w, .44, .05, 0, .58, -d / 2 + .03, M, .02); B(.05, .44, d, -w / 2 + .03, .58, 0, M, .02); B(.05, .44, d, w / 2 - .03, .58, 0, M, .02); [-.3, 0, .3].forEach((k, i) => B(.46, .36, .13, k * w, .66, -d / 2 + .16, i === 1 ? ac : white, .06)); break;
      case 'crib': B(w, .06, d, 0, .3, 0); B(w - .08, .1, d - .08, 0, .38, 0, white, .03); [-1, 1].forEach(k => { B(.03, .04, d, k * w / 2, .84, 0); for (let i = 0; i <= 10; i++) B(.02, .6, .02, k * w / 2, .55, -d / 2 + d * i / 10); B(w, .62, .03, 0, .55, k * d / 2); });[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.04, .86, .04, a * (w / 2 - .01), .43, b * (d / 2 - .01))); break;
      case 'dtable': case 'conf': {
        const n = seats(p, S.hosting), k = cx.chairs == null ? n : clamp(cx.chairs, 0, n), spots = [];
        if (s.rd) { C(w / 2, w / 2, .04, 0, .735, 0); C(.06, .28, .71, 0, .355, 0, leg); for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2; spots.push([Math.sin(a) * (w / 2 + .16), -Math.cos(a) * (w / 2 + .16), -a]); } }
        else {
          B(w, .045, d, 0, .7325, 0, M, .015); legs(.71, .06, .08); const ends = Math.max(w, d) >= 1.5 && Math.min(w, d) >= .7, per = Math.max(1, Math.round((n - (ends ? 2 : 0)) / 2)), xs = Array.from({ length: per }, (_, i) => -w / 2 + w * (i + .5) / per).sort((a, b) => Math.abs(a) - Math.abs(b));
          xs.forEach(x => { spots.push([x, -d / 2 - .14, 0]); if (d >= .6) spots.push([x, d / 2 + .14, Math.PI]); }); if (ends) spots.push([-w / 2 - .14, 0, Math.PI / 2], [w / 2 + .14, 0, -Math.PI / 2]);
          if (S.hosting) { B(w * .86, .006, .34, 0, .757, 0, ac); xs.forEach(x => [-1, 1].forEach(q => C(.12, .1, .015, x, .762, q * (d / 2 - .2), white))); }
        }
        spots.slice(0, k).forEach(([x, z, r]) => chair(x, z, r)); break;
      }
      case 'coffee': case 'side': { const y = Math.min(h || .45, .6); if (/nesting|set of/.test(t)) { B(w * .62, .03, d * .9, -w * .19, y, 0, M, .01); legs(y, .025, .03); B(w * .5, .03, d * .75, w * .22, y * .82, d * .05, L, .01); } else if (s.rd) { C(w / 2, w / 2, .035, 0, y + .0025, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09; C(.018, .018, y, Math.sin(a) * w * .34, y / 2, Math.cos(a) * w * .34, leg); } } else { B(w, .045, d, 0, y - .0025, 0, M, .012); if (y > .25) B(w - .1, .025, d - .1, 0, .14, 0, D); legs(y - .02); } break; }
      case 'desk': { B(w, .035, d, 0, .7325, 0); if (/drawer/.test(t) || w > 1.3) { B(.4, .66, d - .06, w / 2 - .22, .35, 0, L, .01); [0, 1, 2].forEach(i => B(.36, .19, .012, w / 2 - .22, .13 + i * .22, d / 2 - .025, M)); [[-1, -1], [-1, 1]].forEach(([a, b]) => B(.04, .72, .04, a * (w / 2 - .05), .36, b * (d / 2 - .05), leg)); } else legs(.72); B(w - .12, .2, .015, 0, .6, -d / 2 + .04, D); break; }
      case 'rug': { const o = s.rd ? new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, .012, 40), V3.mat(c, { roughness: 1 })) : new THREE.Mesh(new THREE.BoxGeometry(w, .012, d), V3.mat(c, { roughness: 1 })); o.position.y = .01; o.receiveShadow = true; g.add(o); if (!s.rd && w > .4 && d > .4) { const q = new THREE.Mesh(new THREE.BoxGeometry(w - .24, .004, d - .24), V3.mat(light(c, .22), { roughness: 1 })); q.position.y = .018; q.receiveShadow = true; g.add(q); } break; }
      case 'flamp': { const y = clamp(h, 1.1, 1.9), glow = V3.mat('#FFF3D6', { emissive: '#ffd48a', emissiveIntensity: .55 }); C(.14, .15, .02, 0, .01, 0, leg); if (/arch/.test(t)) { C(.012, .012, y, -.25, y / 2, 0, leg); B(.55, .02, .02, 0, y, 0, leg); C(.12, .2, .16, .28, y - .1, 0, glow); } else { C(.012, .012, y, 0, y / 2, 0, leg); C(.13, .18, .24, 0, y - .05, 0, glow); } break; }
      case 'tvbench': { const y = clamp(h, .3, .65); B(w, y - .05, d, 0, (y - .05) / 2 + .05, 0, M, .01); legs(.05, .04, .05); [-1, 0, 1].forEach(k => B(w / 3 - .03, y - .13, .012, k * w / 3, (y + .05) / 2, d / 2 + .005, L)); const tw = Math.min(1.25, w * .85); B(tw, tw * .56, .03, 0, y + tw * .28 + .06, -d * .2, V3.mat('#17191B', { roughness: .25 })); B(.3, .05, .16, 0, y + .025, -d * .2, V3.mat('#222')); break; }
      case 'kidstore': if (!/bench/.test(t)) { const H2 = clamp(h, .2, 2.05), rows = Math.max(1, Math.round(H2 / .25)), cols = Math.max(1, Math.round(w / .44)), K = ['#E6C84F', '#5E8FC4', '#D86A55', '#8DB37A', '#F4F2ED', '#E8A3B0']; B(.025, H2, d, -w / 2 + .0125, H2 / 2, 0); B(.025, H2, d, w / 2 - .0125, H2 / 2, 0); B(w, .025, d, 0, H2 - .0125, 0); B(w, .025, d, 0, .0125, 0); for (let j = 1; j < cols; j++) B(.02, H2, d, -w / 2 + w * j / cols, H2 / 2, 0); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if ((i + j * 2) % 5 !== 3) B(w / cols - .05, H2 / rows - .05, d - .04, -w / 2 + w * (j + .5) / cols, H2 * (i + .5) / rows, .01, V3.mat(K[(i * 2 + j + (c.length)) % K.length]), .015); break; } // falls through for toy benches
      // falls through
      case 'bench': { const y = clamp(h || .45, .3, .6); if (/storage|toy|shoe/.test(t)) { B(w, y - .04, d, 0, (y - .04) / 2, 0, M, .01); B(w, .04, d, 0, y - .02, 0, L, .01); B(w - .06, y - .1, .01, 0, (y - .04) / 2, d / 2 + .004, D); } else { B(w, .045, d, 0, y - .0225, 0, M, .01); legs(y - .04, .045, .05); } break; }
      case 'shelf': case 'bshelf': { const H2 = clamp(h, .2, 2.05), rows = Math.max(1, Math.round(H2 / .37)), cols = Math.max(1, Math.round(w / .42)), open = p.cat === 'bshelf' || /open|wall/.test(t); if (!open) B(w, H2, .015, 0, H2 / 2, -d / 2 + .01, D); for (let i = 0; i <= rows; i++) B(w, .025, d, 0, i ? H2 * i / rows - .0125 : .0125, 0); for (let i = 0; i <= cols; i++) { const x = -w / 2 + .0125 + (w - .025) * i / cols; if (p.cat !== 'bshelf') B(.025, H2, d, x, H2 / 2, 0); else if (i === 0 || i === cols) { B(.03, H2, .03, x, H2 / 2, -d / 2 + .02, metal); B(.03, H2, .03, x, H2 / 2, d / 2 - .02, metal); } } const K = ['#B7604C', '#6E8B80', '#D9B25C', '#5E7290', '#E8E1D4']; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const cx2 = -w / 2 + w * (j + .5) / cols, y = H2 * i / rows + .025, ch = H2 / rows - .03, q = (i * 3 + j * 5) % 4; if (ch < .12) continue; if (p.cat === 'bshelf' || q === 1) B(w / cols * .74, ch * .6, d * .74, cx2, y + ch * .3, 0, V3.mat(p.cat === 'bshelf' ? (q % 2 ? '#CFB58F' : '#DDE6EA') : '#CDB48C'), .02); else if (q < 3) for (let k = 0; k < 5; k++) B(.035, Math.min(ch * .9, .2 + (k % 3) * .03), d * .6, cx2 - w / cols * .3 + k * .045, y + Math.min(ch * .9, .2 + (k % 3) * .03) / 2, 0, V3.mat(K[(k + i + j) % 5])); } break; }
      case 'wardrobe': case 'cabinet': case 'shoe': {
        const H2 = clamp(h, .2, 2.05), n = Math.max(1, Math.round(w / .5));
        if (p.cat === 'wardrobe' && /open/.test(t)) { [-1, 1].forEach(k => B(.03, H2, d, k * (w / 2 - .015), H2 / 2, 0)); B(w, .03, d, 0, H2 - .015, 0); B(w, .03, d, 0, .25, 0); C(.012, .012, w - .06, 0, H2 - .2, 0, metal).rotation.z = Math.PI / 2;['#C98F76', '#6E8B80', '#D8CDB9', '#5E7290', '#2F2D2B', '#E3C77A'].slice(0, Math.max(2, Math.round(w / .16))).forEach((q, i, a) => B(.05, .8, d * .8, -w / 2 + .1 + i * (w - .2) / Math.max(1, a.length - 1), H2 - .62, 0, V3.mat(q), .02)); B(w - .1, .18, d * .7, 0, .12, 0, V3.mat('#D8CDB9'), .02); break; }
        if (p.cat === 'shoe' && /rack|bench|shelf/.test(t)) { const rows = Math.max(1, Math.round(H2 / .17)); [-1, 1].forEach(k => B(.025, H2, d, k * (w / 2 - .0125), H2 / 2, 0, leg)); for (let i = 0; i < rows; i++) { const y = .03 + (H2 - .05) * i / Math.max(1, rows - (rows > 1 ? 1 : 0)); B(w - .03, .02, d, 0, Math.min(y, H2 - .01), 0); for (let k = 0; k < Math.floor(w / .14); k++) B(.1, .07, d * .8, -w / 2 + .09 + k * .14, Math.min(y, H2 - .01) + .045, 0, V3.mat(['#3A3733', '#B7604C', '#E8E1D4', '#5E7290'][(i + k) % 4]), .02); } break; }
        B(w, H2, d, 0, H2 / 2, 0, M, .008); const glass = p.cat === 'cabinet' && /glass/.test(t), gm = V3.mat('#D7E6EC', { roughness: .1, metalness: .1, transparent: true, opacity: .45 });
        for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; B(w / n - .018, H2 - .1, .014, x, H2 / 2, d / 2 + .006, glass ? gm : L); B(.014, .16, .02, x + (i % 2 ? -1 : 1) * (w / n / 2 - .05), H2 / 2, d / 2 + .02, leg); }
        if (glass) for (let i = 1; i < 4; i++) B(w - .04, .015, d - .04, 0, H2 * i / 4, 0, L);
        break;
      }
      case 'dresser': case 'night': { const H2 = clamp(h, .3, 1.3), lg = H2 > .5 ? .08 : .04, rows = Math.max(1, Math.round((H2 - lg) / .24)), cols = w > 1.05 ? 2 : 1; B(w, H2 - lg, d, 0, (H2 - lg) / 2 + lg, 0, M, .01); legs(lg, .035, .04); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const x = -w / 2 + w * (j + .5) / cols, y = lg + .02 + (H2 - lg - .04) * (i + .5) / rows; B(w / cols - .03, (H2 - lg - .04) / rows - .02, .014, x, y, d / 2 + .006, L); B(.08, .014, .02, x, y, d / 2 + .02, leg); } break; }
      case 'rack': { const y = clamp(h, 1.2, 1.8); if (/stand/.test(t)) { C(.2, .22, .03, 0, .015, 0, leg); C(.018, .018, y, 0, y / 2, 0, leg); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, o = B(.2, .02, .02, Math.cos(a) * .1, y - .1, Math.sin(a) * .1, leg); o.rotation.y = -a; } B(.35, .7, .2, .12, y - .5, 0, V3.mat('#6E8B80'), .03); break; } B(w, .025, .025, 0, y, 0, leg); [-1, 1].forEach(k => { B(.025, y, .025, k * (w / 2 - .02), y / 2, 0, leg); B(.03, .025, d, k * (w / 2 - .02), .02, 0, leg); }); if (/shelf/.test(t)) B(w - .05, .02, d * .8, 0, .25, 0, leg);['#C98F76', '#6E8B80', '#D8CDB9', '#5E7290'].slice(0, Math.max(1, Math.floor((w - .2) / .13))).forEach((q, i) => B(.05, .75, Math.min(.4, d), -w / 2 + .15 + i * .13, y - .42, 0, V3.mat(q), .02)); break; }
      case 'pet': {
        if (/house|cat/.test(t) && !/tunnel/.test(t)) { const y = Math.max(.25, h); B(w, y, d, 0, y / 2, 0, M, .01); const hole = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, y) * .3, 24), V3.mat('#2b2622')); hole.position.set(0, y * .45, d / 2 + .002); g.add(hole); B(w - .04, .05, d - .04, 0, y + .025, 0, ac, .02); }
        else if (/tunnel/.test(t)) { const o = C(Math.min(w, .3) / 2, Math.min(w, .3) / 2, d, 0, Math.min(w, .3) / 2, 0, M, true); o.rotation.x = Math.PI / 2; o.material = V3.mat(c, { side: THREE.DoubleSide }); }
        else { const o = C(.5, .5, Math.max(.08, h || .15), 0, Math.max(.08, h || .15) / 2, 0); o.scale.set(w, 1, d); const q = C(.5, .5, .05, 0, Math.max(.08, h || .15) * .7, 0, L); q.scale.set(w * .7, 1, d * .62); }
        break;
      }
      case 'cart': { const y = clamp(h || .78, .5, 1); [.15, y * .55, y - .03].forEach(v => B(w, .05, d, 0, v, 0, M, .01)); legs(y, .02, .02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => C(.025, .025, .03, a * (w / 2 - .03), .015, b * (d / 2 - .03), V3.mat('#333'))); break; }
      case 'stool': { const y = h || .45; if (/step/.test(t)) { B(w, .03, d * .5, 0, y, -d / 4); B(w, .03, d * .5, 0, y / 2, d / 4); B(.02, y, d, -w / 2 + .02, y / 2, 0, L); B(.02, y, d, w / 2 - .02, y / 2, 0, L); } else if (/storage|box/.test(t)) { B(w, y, d, 0, y / 2, 0, M, .02); } else { C(w / 2, w / 2, .04, 0, y, 0); [0, 1, 2].forEach(i => { const a = i * 2.09; C(.015, .015, y, Math.sin(a) * w * .3, y / 2, Math.cos(a) * w * .3, leg); }); } break; }
      default: B(w, clamp(h, .05, 2), d, 0, clamp(h, .05, 2) / 2, 0, M, .02);
    }
    return g;
  },
  /* sizes and kinds for small things: kind says where it goes, shape says how it looks. cm. */
  info(p) {
    if (p._v3) return p._v3;
    const t = (p.t || '').toLowerCase(), m = String(p.m || ''), mm = m.match(/\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)*(?=\s*cm)/), n = mm ? mm[0].split('x').map(Number) : [], big3 = n.length >= 3 && Math.max(...n) >= 55, lit = (m.match(/([\d.]+)\s*l\b/) || [])[1];
    const BED = { twin: [97, 190], full: [137, 190], queen: [152, 203], king: [193, 203], 'full/queen': [152, 203] }, bed = BED[(m.toLowerCase().match(/full\/queen|twin|full|queen|king/) || [''])[0]];
    let k = 'top', s = 'box', w = 20, d = 20, h = 20;
    const set = (K, S_, W, Dp, H) => { k = K; s = S_; w = W; d = Dp; h = H; };
    const block = () => set('floor', 'block', n[0] || 60, n[1] || 45, n[2] || 75);
    switch (p.cat) {
      case 'tlamp': if (/work|desk|clamp/.test(t)) set('top', 'worklamp', 16, 16, 45); else { const H = n[0] && n[0] < 90 ? n[0] : 40; set('top', 'tlamp', clamp(H * .6, 14, 38), clamp(H * .6, 14, 38), H); } break;
      case 'plant': {
        const dia = n[0] || 14;
        if (/wreath/.test(t)) set('wall', 'wreath', dia || 40, 8, dia || 40);
        else if (/hanging/.test(t)) set('hang', 'hplant', 20, 20, 30);
        else if (/stand/.test(t)) set('floor', 'pstand', 40, 40, n[0] && n[0] > 30 ? n[0] : 70);
        else if (/acoustic|box/.test(t)) set('floor', 'pbox', n[0] || 80, n[1] || 40, 90);
        else if (/bouquet|flower|dried/.test(t)) set('top', 'flowers', 14, 14, clamp(n[0] || 40, 20, 70));
        else if (/mister|holder|lid|saucer|spread|teapot|balls|organizer|watering/.test(t)) set('top', 'deco', 12, 12, 12);
        else { const pot = /pot|planter/.test(t) && !/potted|with pot/.test(t), H = pot ? clamp(dia * 2.6, 18, 120) : clamp(dia * 3.4, 18, 170); set(dia >= 19 || H >= 60 ? 'floor' : 'top', 'plant', clamp(Math.max(dia + 2, H * .42), 10, 80), clamp(Math.max(dia + 2, H * .42), 10, 80), H); }
        break;
      }
      case 'picture': if (n.length >= 3) block(); else set('wall', /poster/.test(t) ? 'poster' : 'frame', clamp(n[0] || 40, 10, 160), 3, clamp(n[1] || n[0] || 50, 10, 160)); break;
      case 'mirrorw': if (n.length >= 3) set('wall', 'mcab', n[0], Math.min(n[1], 20), n[2]); else { const W = clamp(n[0] || 50, 10, 120), H = clamp(n[1] || n[0] || 70, 10, 210); set(H >= 120 ? 'lean' : 'wall', 'mirror', W, 3, H); } break;
      case 'curtain': if (/shower/.test(t)) set('wall', 'curtain', 120, 6, 180); else set('win', /blind/.test(t) ? 'blind' : /rod|rail|hook|ring|tieback|holder|bracket|finial/.test(t) ? 'rod' : 'curtain', n[0] || 145, 6, n[1] || 250); break;
      case 'decor':
        if (/clock/.test(t) && !/alarm|table/.test(t)) set('wall', 'clock', n[0] || 30, 5, n[0] || 30);
        else if (/wall|sticker|hanging/.test(t)) set('wall', 'walldec', n[0] || 35, 3, n[0] || 35);
        else if (/lantern/.test(t)) { const H = n[0] || 30; set(H > 40 ? 'floor' : 'top', 'lantern', H * .5, H * .5, H); }
        else if (/candlestick|candle holder|holder/.test(t)) set('top', 'candlestick', 9, 9, n[0] || 22);
        else if (/candle/.test(t)) set('top', 'candle', 8, 8, n[0] && n[0] < 40 ? n[0] : 10);
        else if (/vase|jug/.test(t)) { const H = n[0] || 22; set('top', 'vase', H * .55, H * .55, H); }
        else if (/clock/.test(t)) set('top', 'aclock', 12, 7, 11);
        else set('top', 'deco', 15, 15, n[0] && n[0] < 60 ? n[0] : 15);
        break;
      case 'box': {
        let W = 30, Dp = 25, H = 20; if (n.length >= 3) [W, Dp, H] = n; else if (n.length === 2) [W, Dp] = n; else if (lit) W = Dp = H = Math.cbrt(lit * 1000);
        if (/underbed/.test(t)) H = Math.min(H, 18); set(H >= 35 || W >= 50 || /underbed|laundry|pedal|bin/.test(t) ? 'floor' : 'top', /basket/.test(t) ? 'basket' : /bin|pedal/.test(t) ? 'bin' : 'box', clamp(W, 8, 120), clamp(Dp, 8, 80), clamp(H, 4, 90)); break;
      }
      case 'kitchen':
        if (big3 || /kitchen$|island|cabinet|storage combination|cab /.test(t)) block();
        else if (/mug|cup/.test(t)) set('top', 'mug', 9, 9, 10); else if (/glass/.test(t) && !/door|top/.test(t)) set('top', 'glass', 8, 8, 13);
        else if (/plate|dish|tray|platter/.test(t)) set('top', 'plate', 26, 26, 3); else if (/bowl/.test(t)) set('top', 'bowl', 16, 16, 7);
        else if (/pan|pot|casserole|wok|kettle/.test(t)) set('top', 'pan', 26, 26, 12); else if (/jar|container|tin|canister|bottle/.test(t)) set('top', 'jar', 11, 11, 18);
        else if (/candle/.test(t)) set('top', 'candle', 8, 8, 9); else if (/cutlery|utensil|spoon|knife|fork/.test(t)) set('top', 'plate', 30, 20, 4);
        else if (/napkin|cloth|towel|mat/.test(t)) set('top', 'linen', 30, 30, 3); else if (/board/.test(t)) set('top', 'board', 40, 26, 2);
        else set('top', 'deco', 15, 15, 12);
        break;
      case 'toys':
        if (/soft toy|dog toy|puppet/.test(t)) { const H = clamp(n[0] || 30, 10, 70); set('toy', 'softtoy', H * .6, H * .5, H); }
        else if (/mat/.test(t)) set('floor', 'mat', 100, 100, 1); else if (/tunnel/.test(t)) set('floor', 'tunnel', 50, 120, 50);
        else if (/display|frame|shelf/.test(t)) set('floor', 'block', 60, 30, 80); else set('toy', 'toybox', 22, 22, 14);
        break;
      case 'textile':
        if (/throw|blanket|quilt/.test(t)) set('seat', 'throw', 45, 32, 7); else if (/floor cushion/.test(t)) set('floor', 'mat', 60, 60, 14);
        else set('seat', 'cushion', clamp(n[0] || 45, 25, 60), 13, clamp(n[1] || n[0] || 45, 20, 60));
        break;
      case 'light':
        if (/duvet/.test(t)) set('bedhost', 'linen', 40, 30, 12);
        else if (/pendant|shade|ceiling|chandelier/.test(t)) { const W = clamp(n[0] || 35, 15, 80); set('hang', 'pendant', W, W, W * .6); }
        else if (/wall/.test(t)) set('wall', 'walllamp', 16, 18, 22); else if (/floor/.test(t)) set('floor', 'glow', 30, 30, 140);
        else if (/speaker|table|decoration|candle|lantern|tealight|portable/.test(t)) set('top', 'glow', 12, 12, 16);
        else set('top', 'bulb', 6, 6, 10);
        break;
      case 'ochair': if (/gaming/.test(t)) set('chair', 'ochair', 68, 68, 130); else set('chair', 'ochair', 62, 62, 100); break;
      case 'dchair': case 'cchair': if (/bed/.test(t)) set('floor', 'armchair', 80, 90, 80); else set('tablehost', 'dchair', 45, 52, 85); break;
      case 'fchair': set('fold', 'fchair', 45, 8, 80); break;
      case 'stool': set('floor', 'stool', 40, 40, 45); break;
      case 'outdoor':
        if (/rug/.test(t)) set('floor', 'mat', n[0] || 200, n[1] || 140, 1);
        else if (/decking/.test(t)) set('floor', 'deck', 30, 30, 2);
        else if (/pad|cushion/.test(t)) set('top', 'pad', 45, 45, 5);
        else if (/lantern/.test(t)) set('floor', 'lantern', 20, 20, 40);
        else if (/set|table\+/.test(t)) { const q = +((t.match(/(\d)-seat/) || [])[1]) || (/bistro/.test(t) ? 2 : 4); set('floor', 'oset', q > 2 ? 200 : 130, q > 2 ? 200 : 75, 75); }
        else if (/lounger/.test(t)) set('floor', 'lounger', 62, 195, 35);
        else if (/sofa|loveseat|section|corner/.test(t)) set('floor', 'osofa', /loveseat|2-seat/.test(t) ? 140 : /3-seat/.test(t) ? 200 : n[0] || 70, n[1] || 75, 70);
        else if (/armchair|lounge chair|reclining/.test(t)) set('floor', 'oarm', 70, 75, 80);
        else if (/stool/.test(t)) set('floor', 'stool', 45, 45, 45);
        else if (/chair/.test(t)) set('floor', 'ochairo', 50, 55, 85);
        else if (/table/.test(t)) set('floor', /coffee/.test(t) ? 'ocoffee' : 'otable', n[0] || 70, n[1] || n[0] || 70, /coffee/.test(t) ? 40 : 72);
        else if (/bench/.test(t)) set('floor', 'bench', 120, 40, 45);
        else if (/shelf|shelving|box|kitchen|barbecue|sink|grill/.test(t)) set('floor', /shelf|shelving/.test(t) ? 'oshelf' : 'block', n[0] || 100, n[1] || 50, n[2] || (/shelf|shelving/.test(t) ? 160 : 90));
        else if (/drying/.test(t)) set('floor', 'drack', 100, 55, 90);
        else if (/gazebo|parasol|umbrella/.test(t)) set('floor', 'parasol', 200, 200, 220);
        else set('floor', 'block', 60, 60, 60);
        break;
      case 'set': {
        const q = +((t.match(/(\d+) (?:chairs|stools|armchairs)/) || [])[1]) || 0;
        if (/desk/.test(t)) set('floor', 'deskset', n[0] || 110, n[1] || 60, 75);
        else if (/table/.test(t)) set('floor', 'dset', n[0] || (q > 4 ? 180 : 120), n[1] || (n[0] && n[0] < 120 ? n[0] : 80), 75);
        else block();
        p._q = q; break;
      }
      case 'mattress': { const [W, Dp] = bed || (n.length >= 2 ? n : [97, 190]); set('bedhost', /frame|base|legs/.test(t) ? 'bedbase' : 'mattress', W, Dp, /topper|protector|pad/.test(t) ? 6 : 22); break; }
      case 'bedding': if (/towel/.test(t)) set('top', 'linen', 30, 22, 8); else set('bedhost', 'linen', 40, 30, 12); break;
      case 'bathroom': if (big3) set('floor', 'vanity', n[0], n[1], n[2]); else if (/mirror/.test(t)) set('wall', 'mirror', n[0] || 60, 3, n[1] || 80); else if (/sink/.test(t)) set('top', 'basin', n[0] ? Math.min(n[0], 90) : 50, n[1] ? Math.min(n[1], 55) : 40, 14); else set('top', 'deco', 15, 12, 18); break;
      case 'kcab': if (n.length >= 3) set('floor', 'block', n[0], n[1], n[2]); else if (/countertop|top/.test(t)) set('floor', 'slab', clamp(n[0] || 120, 30, 250), 63, 4); else set('floor', 'block', 60, 60, 80); break;
      case 'parts': if (/cat|pet|dog/.test(t)) set('floor', 'pet', 45, 45, 50); else if (/hook|knob|rack|rail/.test(t) && /wall|door/.test(t)) set('wall', 'hooks', n[0] || 50, 8, 12); else if (/toy|train|play|puzzle/.test(t)) set('toy', 'toybox', 30, 25, 14); else set('floor', 'parcel', 40, 30, 10); break;
      case 'cart': if (n.length >= 3) set('floor', 'cart', n[0], n[1], n[2]); else set('floor', 'cart', 45, 35, 78); break;
      default:
        if (/cat |cat$|pet|dog/.test(t)) set('floor', 'pet', 45, 45, 50); else if (/hook|knob/.test(t) || (/rack|rail/.test(t) && /wall|door/.test(t))) set('wall', 'hooks', n[0] || 50, 8, 12); else if (/toy|train|play|puzzle/.test(t)) set('toy', 'toybox', 30, 25, 14); else if (/monitor stand|organi[sz]er|file|tray|stand/.test(t) && n.length < 3) set('top', 'box', 40, 22, 10);
        else if (/laundry/.test(t)) set('floor', 'hamper', 45, 35, 65); else if (/trash|bin/.test(t)) set('floor', 'bin', 30, 30, 40);
        else if (/chair and a half|chaise|armchair/.test(t)) set('floor', 'armchair', n[0] || 100, n[1] || 90, 80);
        else if (n.length >= 3) block(); else if (/tabletop/.test(t)) set('floor', 'slab', n[0] || 120, n[1] || 60, 3);
        else if (n.length === 2 && Math.max(...n) < 60) set('top', 'box', n[0], n[1], 8); else if (/speaker/.test(t)) set('top', 'deco', 15, 10, 20);
        else set('floor', 'parcel', 40, 30, 10);
    }
    return (p._v3 = { kind: k, shape: s, w: Math.max(2, w), d: Math.max(1, d), h: Math.max(1, h) });
  },
  /* group for one spot, with copies for quantity */
  spotG(sp) {
    const { THREE } = T3, n = sp.n || 1; if (n === 1) return V3.small(P(sp.it), sp);
    const g = new THREE.Group(), w = (sp.w || V3.info(P(sp.it)).w) / 100 + (sp.gap == null ? .03 : sp.gap / 100);
    for (let i = 0; i < n; i++) { const k = V3.small(P(sp.it), sp); k.position.x = (i - (n - 1) / 2) * w; g.add(k); } return g;
  },
  small(p, sp = {}) {
    const { THREE, RoundedBoxGeometry } = T3, I = V3.info(p), g = new THREE.Group(), s = sp.shape || I.shape, w = (sp.w || I.w) / 100, d = (sp.d || I.d) / 100, h = (sp.h || I.h) / 100, t = (p.t || '').toLowerCase(), c = p.hx || '#cfc6b8';
    const M = V3.mat(c), L = V3.mat(light(c, .2)), Dk = V3.mat(dark(c, .3)), white = V3.mat('#FAF8F4'), leaf = V3.mat('#5E7F4E'), leaf2 = V3.mat('#7A9A62'), glow = V3.mat('#FFF3D6', { emissive: '#ffd48a', emissiveIntensity: .55 }), metal = V3.mat('#8A8E92', { metalness: .6, roughness: .35 }), sw = STYLES[S.answers.style].sw;
    const B = (a, b, e, x, y, z, m = M, r = 0) => { const o = new THREE.Mesh(r ? new RoundedBoxGeometry(Math.max(a, .004), Math.max(b, .004), Math.max(e, .004), 2, Math.min(r, a / 2.1, b / 2.1, e / 2.1)) : new THREE.BoxGeometry(Math.max(a, .002), Math.max(b, .002), Math.max(e, .002)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const C = (r1, r2, hh, x, y, z, m = M, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(r1, .002), Math.max(r2, .002), Math.max(hh, .002), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const Sp = (r, x, y, z, m, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(Math.max(r, .003), 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
    const sub = (q, cx) => { const k = V3.piece({ ...q, hx: q.hx || c, t: q.t || p.t, n: p.n }, cx); g.add(k); return k; };
    const foliage = (y0, H, R) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = R * (.35 + (i % 3) * .2), y = y0 + H * (.3 + (i % 4) * .17); Sp(R * .42, Math.cos(a) * r, y, Math.sin(a) * r, i % 2 ? leaf : leaf2, 1, 1.25, 1); } };
    const art = (W, H, z, y0 = 0) => { B(W, H, .004, 0, y0 + H / 2, z, V3.mat(light(sw[0], .1))); B(W * .55, H * .45, .002, -W * .12, y0 + H * .55, z + .003, V3.mat(sw[1])); B(W * .3, H * .3, .002, W * .2, y0 + H * .32, z + .004, V3.mat(sw[2])); };
    switch (s) {
      case 'tlamp': C(w * .3, w * .34, .02, 0, .01, 0, Dk); C(Math.max(.01, w * .05), w * .1, h * .62, 0, h * .31, 0, M); C(w * .36, w * .5, h * .42, 0, h * .78, 0, glow); break;
      case 'worklamp': { C(.07, .075, .02, 0, .01, 0, M); const a = B(.015, .26, .015, .04, .14, 0, M); a.rotation.z = -.3; const b = B(.015, .22, .015, .05, .33, 0, M); b.rotation.z = .9; const hd = C(.03, .06, .1, -.04, .4, 0, M); hd.rotation.z = .6; Sp(.025, -.07, .37, 0, glow); break; }
      case 'plant': { const pr = Math.min(w, h * .5) * .5, ph = Math.min(h * .32, pr * 2.2), pm = /pot|planter/.test(t) && !/potted/.test(t) ? M : V3.mat('#E7E1D5'), lm = /pot|planter/.test(t) && !/potted/.test(t) ? leaf : (lumi(c) < .6 && parseInt(c.slice(3, 5), 16) > parseInt(c.slice(1, 3), 16) ? M : leaf); C(pr, pr * .78, ph, 0, ph / 2, 0, pm); C(pr * .92, pr * .92, .01, 0, ph - .005, 0, V3.mat('#4a3826')); if (h > .9) { C(.012, .015, h * .55, 0, ph + h * .27, 0, V3.mat('#6b5236')); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = w * .32 * (.5 + (i % 3) * .25); Sp(w * .16, Math.cos(a) * r, h * (.55 + (i % 4) * .11), Math.sin(a) * r, i % 2 ? lm : leaf2, 1.2, .5, 1.2); } } else foliage(ph, h - ph, Math.max(w * .45, pr)); break; }
      case 'flowers': C(w * .35, w * .28, h * .4, 0, h * .2, 0, V3.mat('#DDE6EA', { roughness: .2 })); for (let i = 0; i < 5; i++) { const a = i * 1.3; C(.003, .003, h * .6, Math.cos(a) * .02, h * .65, Math.sin(a) * .02, leaf); Sp(.025, Math.cos(a) * .045, h * .95 - (i % 2) * .05, Math.sin(a) * .045, M); } break;
      case 'wreath': { const o = new THREE.Mesh(new THREE.TorusGeometry(w * .38, w * .1, 8, 24), leaf); o.position.set(0, h / 2, .04); o.castShadow = true; g.add(o); Sp(w * .06, 0, h * .14, .07, M); break; }
      case 'hplant': C(.004, .004, .5, 0, .55, 0, V3.mat('#8b7355')); C(.09, .07, .1, 0, .25, 0, M); foliage(.2, .15, .1); for (let i = 0; i < 4; i++) B(.02, .25, .02, Math.cos(i * 1.6) * .08, .1, Math.sin(i * 1.6) * .08, leaf); break;
      case 'pstand': { const y = h * .55; C(w * .45, w * .45, .02, 0, y, 0, M);[0, 1, 2].forEach(i => { const a = i * 2.09; C(.01, .01, y, Math.sin(a) * w * .35, y / 2, Math.cos(a) * w * .35, M); }); C(.1, .08, .16, 0, y + .09, 0, V3.mat('#E7E1D5')); foliage(y + .17, h - y - .17, .14); break; }
      case 'pbox': B(w, h * .45, d, 0, h * .225, 0, M, .02); for (let i = 0; i < 6; i++) Sp(Math.min(w, d) * .22, -w / 2 + w * (i + .5) / 6, h * .6 + (i % 2) * .08, 0, i % 2 ? leaf : leaf2, 1, 1.3, 1); break;
      case 'frame': B(w, h, .025, 0, h / 2, .0125, M); B(w - .04, h - .04, .004, 0, h / 2, .026, white); art(w * .7, h * .7, .029, h * .15); break;
      case 'poster': art(w, h, .003); break;
      case 'mirror': case 'mcab': { const dd = s === 'mcab' ? Math.max(.08, d) : .025; B(w, h, dd, 0, h / 2, dd / 2, M); B(w - .04, h - .04, .006, 0, h / 2, dd + .003, V3.mat('#D6DEE2', { metalness: .9, roughness: .06 })); break; }
      case 'curtain': { const W = w, H = h, pw = Math.max(.25, Math.min(.7, W * .3)), cm = V3.mat(c, { roughness: .95 }); C(.012, .012, W + .3, 0, H + .02, .07, metal).rotation.z = Math.PI / 2;[-1, 1].forEach(k => { for (let i = 0; i < 6; i++) B(pw / 6 + .012, H, .025, k * (W / 2 + .1 - pw / 2) - pw / 2 + pw * (i + .5) / 6, H / 2, .06 + (i % 2) * .025, cm); }); break; }
      case 'blind': { const W = w, H = Math.min(h, 1.6); B(W + .04, .05, .05, 0, H + .02, .04, white); B(W, H * .55, .008, 0, H - H * .275, .04, V3.mat(c, { roughness: .9 })); for (let i = 1; i < 6; i++) B(W, .006, .012, 0, H - H * .55 * i / 6, .045, V3.mat(dark(c, .1))); break; }
      case 'rod': C(.012, .012, w + .3, 0, h + .02, .07, M).rotation.z = Math.PI / 2;[-1, 1].forEach(k => Sp(.025, k * (w / 2 + .15), h + .02, .07, M)); break;
      case 'clock': { const o = C(w / 2, w / 2, .04, 0, h / 2, .02, white, 28); o.rotation.x = Math.PI / 2; const r = C(w / 2 + .01, w / 2 + .01, .03, 0, h / 2, .015, M, 28); r.rotation.x = Math.PI / 2; B(.008, w * .3, .004, 0, h / 2 + w * .12, .045, Dk); const m2 = B(.006, w * .38, .004, w * .1, h / 2, .046, Dk); m2.rotation.z = -1.1; break; }
      case 'walldec': [0, 1, 2].forEach(i => { const o = C(w * (.22 - i * .04), w * (.22 - i * .04), .02, (i - 1) * w * .36, h / 2 + (i % 2 ? .05 : -.03), .015, i === 1 ? M : V3.mat(sw[i]), 24); o.rotation.x = Math.PI / 2; }); break;
      case 'candle': C(w / 2, w / 2, h, 0, h / 2, 0, V3.mat(c === '#f4f2ed' ? '#F7F1E3' : c)); Sp(.008, 0, h + .012, 0, glow, 1, 1.6, 1); break;
      case 'candlestick': C(w * .45, w * .5, .015, 0, .0075, 0, M); C(.008, .012, h * .6, 0, h * .3, 0, M); C(.01, .01, h * .4, 0, h * .8, 0, white); break;
      case 'lantern': B(w, h * .8, w, 0, h * .4, 0, V3.mat('#E6EEF0', { transparent: true, opacity: .4, roughness: .1 })); B(w + .01, .02, w + .01, 0, h * .8, 0, M); B(w * .3, .06, w * .3, 0, h * .9, 0, M); C(w * .2, w * .2, h * .3, 0, h * .15, 0, white); break;
      case 'vase': C(w * .3, w * .42, h * .65, 0, h * .325, 0, M); C(w * .18, w * .3, h * .35, 0, h * .82, 0, M); break;
      case 'aclock': { B(w, h, d, 0, h / 2, 0, M, .01); const f = C(h * .35, h * .35, .004, 0, h / 2, d / 2 + .002, white); f.rotation.x = Math.PI / 2; break; }
      case 'deco': Sp(Math.min(w, h) * .45, 0, Math.min(w, h) * .45, 0, M); C(w * .2, w * .25, .02, 0, .01, 0, Dk); break;
      case 'box': B(w, h, d, 0, h / 2, 0, M, .006); B(w + .006, .012, d + .006, 0, h - .006, 0, Dk, .004); break;
      case 'basket': B(w, h, d, 0, h / 2, 0, M, .02); B(w + .01, .02, d + .01, 0, h - .01, 0, Dk, .008); B(w - .03, .01, d - .03, 0, h - .015, 0, V3.mat('#3e352c')); break;
      case 'bin': C(w / 2, w * .44, h, 0, h / 2, 0, M); C(w / 2 + .005, w / 2 + .005, .02, 0, h, 0, Dk); break;
      case 'mug': C(w / 2, w / 2, h, 0, h / 2, 0, M); { const o = new THREE.Mesh(new THREE.TorusGeometry(.025, .006, 6, 12), M); o.position.set(w / 2 + .012, h * .55, 0); g.add(o); } break;
      case 'glass': C(w / 2, w * .4, h, 0, h / 2, 0, V3.mat('#DDE9EE', { transparent: true, opacity: .5, roughness: .1 })); break;
      case 'plate': C(w / 2, w * .4, h, 0, h / 2, 0, M, 28); break;
      case 'bowl': C(w / 2, w * .3, h, 0, h / 2, 0, M, 24); break;
      case 'pan': C(w / 2, w / 2, h, 0, h / 2, 0, V3.mat(dark(c, .2), { metalness: .4, roughness: .4 })); B(.18, .02, .03, w / 2 + .09, h * .7, 0, Dk); break;
      case 'jar': C(w / 2, w / 2, h * .85, 0, h * .425, 0, V3.mat('#DDE9EE', { transparent: true, opacity: .6, roughness: .1 })); C(w / 2, w / 2, h * .15, 0, h * .925, 0, M); break;
      case 'board': B(w, h, d, 0, h / 2, 0, M, .004); break;
      case 'linen': for (let i = 0; i < 3; i++) B(w, h / 3 - .004, d, (i % 2) * .01, h / 6 + i * h / 3, 0, i === 1 ? L : M, .012); break;
      case 'softtoy': Sp(w * .45, 0, h * .3, 0, M, 1, 1.05, .9); Sp(w * .34, 0, h * .78, 0, M); Sp(w * .1, -w * .22, h * .98, 0, Dk); Sp(w * .1, w * .22, h * .98, 0, Dk); Sp(w * .06, 0, h * .76, w * .3, Dk); break;
      case 'toybox': B(w, h, d, 0, h / 2, 0, M, .02); B(w * .4, h * .5, d * .4, w * .15, h * 1.2, 0, V3.mat(sw[1]), .01); break;
      case 'mat': B(w, Math.max(h, .01), d, 0, Math.max(h, .01) / 2, 0, V3.mat(c, { roughness: 1 }), Math.min(.02, h / 2.2)); break;
      case 'tunnel': { const o = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 20, 1, true), V3.mat(c, { side: THREE.DoubleSide })); o.rotation.x = Math.PI / 2; o.position.y = w / 2; o.castShadow = true; g.add(o); break; }
      case 'cushion': B(w, h, d, 0, h / 2, 0, M, Math.min(.05, d / 2.2)); break;
      case 'throw': B(w, h, d, 0, h / 2, 0, M, .025); B(w + .005, h * .35, d * .3, 0, h * .4, d * .3, L, .015); break;
      case 'pendant': C(.004, .004, .7, 0, h + .35, 0, V3.mat('#333')); C(w * .12, w / 2, h, 0, h / 2, 0, M, 24); C(w * .4, w * .4, .01, 0, .01, 0, glow); break;
      case 'walllamp': B(.08, .12, .02, 0, h * .5, .01, M); B(.02, .02, .12, 0, h * .55, .07, M); C(.05, .08, .12, 0, h * .55, .14, glow); break;
      case 'glow': if (h > 1) { C(.12, .14, .02, 0, .01, 0, Dk); C(.012, .012, h, 0, h / 2, 0, Dk); Sp(.12, 0, h, 0, glow); } else { C(w / 2, w / 2, .02, 0, .01, 0, Dk); Sp(w * .45, 0, h * .55, 0, glow); } break;
      case 'bulb': Sp(w / 2, 0, h * .55, 0, glow); C(w * .25, w * .25, h * .3, 0, h * .15, 0, metal); break;
      case 'ochair': { const sh = h > 1.1, base = V3.mat('#2B2E31'), seat = V3.mat(c); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, o = B(.3, .03, .04, Math.sin(a) * .14, .06, Math.cos(a) * .14, base); o.rotation.y = a + Math.PI / 2; C(.025, .025, .04, Math.sin(a) * .28, .02, Math.cos(a) * .28, base); } C(.025, .025, .38, 0, .25, 0, metal); B(.48, .08, .46, 0, .47, .02, seat, .03); B(.46, sh ? .78 : .5, .07, 0, sh ? .9 : .78, -.2, seat, .03); if (sh) { B(.12, .2, .06, -.17, 1.15, -.21, V3.mat(dark(c, .2))); B(.12, .2, .06, .17, 1.15, -.21, V3.mat(dark(c, .2))); }[-1, 1].forEach(k => { B(.03, .2, .03, k * .24, .6, -.02, base); B(.05, .03, .24, k * .24, .7, .0, base); }); break; }
      case 'dchair': { B(.42, .04, .42, 0, .45, 0, L); B(.42, .4, .035, 0, .67, -.19, M);[[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => B(.035, .45, .035, a, .225, b, Dk)); break; }
      case 'fchair': { const k = new THREE.Group(); [[-.19, 0], [.19, 0]].forEach(([x]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(.03, .82, .03), Dk); o.position.set(x, .41, 0); k.add(o); }); const st = new THREE.Mesh(new THREE.BoxGeometry(.42, .38, .03), M); st.position.set(0, .3, .02); k.add(st); const bk = new THREE.Mesh(new THREE.BoxGeometry(.42, .2, .03), M); bk.position.set(0, .7, .01); k.add(bk); k.rotation.x = -.14; k.position.z = .06; k.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(k); break; }
      case 'stool': C(w / 2, w / 2, .04, 0, h, 0);[0, 1, 2].forEach(i => { const a = i * 2.09; C(.015, .015, h, Math.sin(a) * w * .3, h / 2, Math.cos(a) * w * .3, Dk); }); break;
      case 'cart': sub({ cat: 'cart', w: w * 100, d: d * 100, h: h * 100 }); break;
      case 'block': sub({ cat: 'cabinet', w: w * 100, d: d * 100, h: h * 100 }); break;
      case 'vanity': sub({ cat: 'cabinet', w: w * 100, d: d * 100, h: Math.min(h * 100, 90) }); { const top = Math.min(h, .9); B(w + .01, .03, d + .01, 0, top + .015, 0, white); C(Math.min(w, d) * .3, Math.min(w, d) * .26, .02, 0, top + .03, 0, V3.mat('#E3E9EC')); } break;
      case 'basin': B(w, h, d, 0, h / 2, 0, white, .03); B(w * .8, .01, d * .7, 0, h + .002, 0, V3.mat('#DCE3E6')); break;
      case 'armchair': sub({ cat: 'armchair', w: w * 100, d: d * 100, h: h * 100 }); break;
      case 'osofa': sub({ cat: 'sofa', w: w * 100, d: d * 100, h: h * 100 }); break;
      case 'oarm': sub({ cat: 'armchair', w: w * 100, d: d * 100, h: h * 100 }); break;
      case 'bench': sub({ cat: 'bench', w: w * 100, d: d * 100, h: h * 100, t: 'bench' }); break;
      case 'oshelf': sub({ cat: 'shelf', w: w * 100, d: d * 100, h: h * 100, t: 'open shelf' }); break;
      case 'otable': sub({ cat: 'dtable', w: w * 100, d: d * 100, h: 75 }, { chairs: 0 }); break;
      case 'ocoffee': sub({ cat: 'coffee', w: w * 100, d: d * 100, h: 40 }); break;
      case 'ochairo': { B(.46, .04, .46, 0, .44, 0, M); B(.46, .42, .04, 0, .67, -.21, M);[[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => B(.035, .44, .035, a, .22, b, Dk)); break; }
      case 'oset': { const q = p._q || (/bistro/.test(t) ? 2 : +((t.match(/(\d)-seat/) || [])[1]) || 4); if (q <= 2) { C(.3, .3, .03, 0, .72, 0); C(.02, .02, .72, 0, .36, 0, Dk);[-1, 1].forEach(k => { const o = V3.small({ ...p, cat: 'outdoor', t: 'chair, outdoor', _v3: null }, { shape: 'ochairo' }); o.position.set(k * .5, 0, 0); o.rotation.y = -k * Math.PI / 2; g.add(o); }); } else { sub({ cat: 'coffee', w: 90, d: 55, h: 40 }); for (let i = 0; i < q; i++) { const a = i / q * Math.PI * 2, o = V3.small({ ...p, cat: 'outdoor', t: 'armchair, outdoor', _v3: null }, { shape: 'oarm', w: 70, d: 75, h: 80 }); o.position.set(Math.sin(a) * .85, 0, Math.cos(a) * .85); o.rotation.y = a + Math.PI; g.add(o); } } break; }
      case 'lounger': { B(w, .08, d * .7, 0, .3, d * .15, M, .02); const bk = B(w, .08, d * .35, 0, .45, -d * .3, M, .02); bk.rotation.x = .6; }[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.04, .28, .04, a * (w / 2 - .04), .14, b * (d / 2 - .1), Dk)); break;
      case 'drack': [-1, 1].forEach(k => { const o = B(w, .02, .02, 0, h * .5, k * d * .25, metal); o.rotation.x = k * .4; }); for (let i = 0; i < 6; i++) B(w * .95, .006, .006, 0, h * .9, -d * .4 + i * d * .16, metal); break;
      case 'parasol': C(.03, .03, h, 0, h / 2, 0, metal); C(.02, Math.min(w, 2.2) / 2, .35, 0, h - .15, 0, M, 16); C(.25, .28, .06, 0, .03, 0, Dk); break;
      case 'deck': B(w, h, d, 0, h / 2, 0, M); for (let i = 1; i < 4; i++) B(w, h + .002, .004, 0, h / 2, -d / 2 + d * i / 4, Dk); break;
      case 'pad': B(w, h, d, 0, h / 2, 0, M, .02); break;
      case 'dset': sub({ cat: 'dtable', w: w * 100, d: d * 100, h: 75 }, { chairs: p._q || 4 }); break;
      case 'deskset': { sub({ cat: 'desk', w: w * 100, d: d * 100, h: 75 }); const o = V3.small({ ...p, cat: 'ochair', t: 'chair', _v3: null }, { shape: 'ochair', w: 62, d: 62, h: 100 }); o.position.z = d / 2 + .3; o.rotation.y = Math.PI; g.add(o); break; }
      case 'mattress': B(w, h, d, 0, h / 2, 0, white, Math.min(.05, h / 2.2)); for (let i = 1; i < 4; i++) B(w * .98, .004, .006, 0, h + .001, -d / 2 + d * i / 4, V3.mat('#E6E1D8')); break;
      case 'bedbase': B(w, .05, d, 0, .3, 0, M);[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.05, .28, .05, a * (w / 2 - .04), .14, b * (d / 2 - .04), Dk)); for (let i = 0; i < 12; i++) B(w - .04, .012, .05, 0, .33, -d / 2 + d * (i + .5) / 12, L); break;
      case 'slab': B(w, h, d, 0, h / 2, 0, M, .004); break;
      case 'hamper': [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.015, h, .015, a * w / 2, h / 2, b * d / 2, metal)); B(w - .02, h * .8, d - .02, 0, h * .55, 0, M, .03); break;
      case 'hooks': B(w, .1, .02, 0, h / 2, .01, M, .004); for (let i = 0; i < Math.max(2, Math.round(w / .12)); i++) Sp(.015, -w / 2 + .06 + i * (w - .12) / Math.max(1, Math.round(w / .12) - 1), h / 2, .04, Dk); break;
      case 'pet': sub({ cat: 'pet', w: w * 100, d: d * 100, h: h * 100, t: p.t }); break;
      case 'parcel': B(w, h, d, 0, h / 2, 0, V3.mat('#C9AC80'), .005); B(w + .002, h + .002, .05, 0, h / 2, 0, V3.mat('#B79A6C')); break;
      default: B(w, h, d, 0, h / 2, 0, M, .01);
    }
    return g;
  }
};
