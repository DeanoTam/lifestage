/* 2D floor plan: drawing + direct manipulation. Units are cm. */
const hexRGB = h => { const n = parseInt((h || '#ccc').slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (h, t, k) => { const a = hexRGB(h), b = hexRGB(t); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lumi = h => { const [r, g, b] = hexRGB(h); return (.299 * r + .587 * g + .114 * b) / 255; };
const dark = (h, k = .25) => mix(h, '#1a1512', k), light = (h, k = .35) => mix(h, '#ffffff', k);
const HARD = new Set(['kitchen', 'bath', 'foyer', 'utility']);
const floorKind = r => r.floor || (r.type === 'bath' ? 'tile' : r.type === 'storage' || r.type === 'utility' ? 'concrete' : r.type === 'kitchen' ? 'tile' : r.type === 'foyer' ? 'tile' : r.type === 'office' ? 'carpet' : 'wood');
function defs(st) {
  const w = STYLES[st].floor, a = light(w, .34), b = light(w, .42), c = light(w, .26);
  return `<defs>
  <pattern id="f-wood" width="240" height="44" patternUnits="userSpaceOnUse"><rect width="240" height="44" fill="${a}"/><rect y="0" width="150" height="22" fill="${b}"/><rect x="60" y="22" width="180" height="22" fill="${c}" opacity=".7"/><path d="M0 22H240M0 0H240M150 0V22M60 22V44" stroke="${dark(a, .16)}" stroke-width="1" opacity=".55"/></pattern>
  <pattern id="f-tile" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#F1F0EC"/><path d="M0 0H60M0 0V60" stroke="#D9D7D0" stroke-width="1.6"/></pattern>
  <pattern id="f-concrete" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#E4E2DD"/><circle cx="20" cy="30" r="1.3" fill="#D2CFC8"/><circle cx="66" cy="14" r="1" fill="#D2CFC8"/><circle cx="50" cy="70" r="1.4" fill="#D6D3CC"/></pattern>
  <pattern id="f-carpet" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#DEDDD9"/><circle cx="2" cy="2" r="1" fill="#D2D1CC"/><circle cx="6" cy="6" r="1" fill="#D2D1CC"/></pattern>
  <pattern id="f-grass" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#E9E6DF"/><path d="M0 17H34M17 0V17M0 0V0" stroke="#DAD6CC" stroke-width="1.4"/></pattern>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="1.5" dy="4" stdDeviation="4" flood-color="#2a2018" flood-opacity=".26"/></filter>
  <filter id="shs" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#2a2018" flood-opacity=".22"/></filter></defs>`;
}
function fixtureSVG(x) {
  const { x: X, y: Y, w: W, h: H } = x, cx = X + W / 2, cy = Y + H / 2;
  if (x.type === 'stairs') { const v = H >= W, n = Math.max(4, Math.round((v ? H : W) / 24)); let s = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#EFEDE8"/>`; for (let i = 1; i < n; i++) s += v ? `<path d="M${X} ${Y + H * i / n}H${X + W}" stroke="#C9C5BC" stroke-width="1.5"/>` : `<path d="M${X + W * i / n} ${Y}V${Y + H}" stroke="#C9C5BC" stroke-width="1.5"/>`; return s + (v ? `<path d="M${cx} ${Y + H - 18}V${Y + 24}m-9 12l9 -12l9 12" fill="none" stroke="#9A958B" stroke-width="2.4"/>` : `<path d="M${X + 18} ${cy}H${X + W - 24}m-12 -9l12 9l-12 9" fill="none" stroke="#9A958B" stroke-width="2.4"/>`); }
  const base = (f, r = 3) => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${r}" fill="${f}" stroke="#B9B4AA" stroke-width="1.4" filter="url(#shs)"/>`;
  if (x.type === 'counter') { let s = base('#FBFAF7'); if (W > 170) s += `<rect x="${X + W * .62}" y="${Y + 11}" width="64" height="${H - 24}" rx="7" fill="#E3E5E6" stroke="#B5B9BB"/><circle cx="${X + W * .62 + 32}" cy="${cy}" r="3" fill="#9BA0A3"/><rect x="${X + 14}" y="${Y + 3}" width="62" height="${H - 8}" rx="3" fill="#F0F0EF" stroke="#B9B9B7"/>` + [[30, 20], [60, 20], [30, 42], [60, 42]].map(([a, b]) => `<circle cx="${X + a}" cy="${Y + b}" r="8" fill="none" stroke="#8A8A88" stroke-width="2"/>`).join(''); return s; }
  if (x.type === 'fridge') return base('#F4F5F5') + `<path d="M${X + W * .5} ${Y + 4}V${Y + H - 4}" stroke="#CBCFD1" stroke-width="1.6"/><path d="M${X + 4} ${Y + H - 7}H${X + W - 4}" stroke="#A9AEB1" stroke-width="3"/>`;
  if (x.type === 'washer' || x.type === 'dryer') return base('#F7F7F6', 6) + `<circle cx="${cx}" cy="${cy + 4}" r="${Math.min(W, H) * .3}" fill="#E3E7E9" stroke="#AAB0B3" stroke-width="2.5"/><path d="M${X + 8} ${Y + 10}H${X + W - 8}" stroke="#CFCFCC" stroke-width="3"/>`;
  if (x.type === 'furnace') return base('#E7E5E0', 5) + `<path d="M${X + 14} ${Y + 18}H${X + W - 14}M${X + 14} ${Y + 30}H${X + W - 14}M${X + 14} ${Y + 42}H${X + W - 14}" stroke="#C3BFB6" stroke-width="3"/>`;
  if (x.type === 'tub') return base('#FBFBFA', 10) + `<rect x="${X + 8}" y="${Y + 8}" width="${W - 16}" height="${H - 16}" rx="20" fill="#EEF3F5" stroke="#C9D2D6" stroke-width="1.5"/>`;
  if (x.type === 'shower') return base('#EAF2F6') + `<circle cx="${cx}" cy="${cy}" r="6" fill="#A9B7BE"/><path d="M${X} ${Y}L${X + W} ${Y + H}M${X + W} ${Y}L${X} ${Y + H}" stroke="#CBD8DE" stroke-width="1.4"/>`;
  if (x.type === 'sink') return base('#FBFAF7') + `<ellipse cx="${cx}" cy="${cy}" rx="${W * .32}" ry="${H * .28}" fill="#E6EBED" stroke="#B5B9BB" stroke-width="1.5"/>`;
  if (x.type === 'toilet') return `<rect x="${X}" y="${Y + H * .62}" width="${W}" height="${H * .38}" rx="4" fill="#FBFBFA" stroke="#B9B4AA" stroke-width="1.4"/><ellipse cx="${cx}" cy="${Y + H * .36}" rx="${W * .38}" ry="${H * .36}" fill="#FBFBFA" stroke="#B9B4AA" stroke-width="1.4"/>`;
  if (x.type === 'post') return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#3A3733"/>`;
  if (x.type === 'cold') return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#DCDAD4"/>`;
  if (x.type === 'closet') return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#EBE5DA" stroke="#3A3733" stroke-width="5"/><path d="M${X + 8} ${cy}H${X + W - 8}" stroke="#BDB5A6" stroke-width="2" stroke-dasharray="3 5"/>`;
  return base('#EEECE7');
}
function shell(F, st, o = {}) {
  const W = 11; let s = '';
  // courtyard hint
  if (F.outside) s += `<rect x="${F.outside.x}" y="${F.outside.y}" width="${F.outside.w}" height="${F.outside.h}" fill="url(#f-grass)"/>`;
  F.rooms.forEach(r => { s += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#3A3733" stroke="#3A3733" stroke-width="${W * 2}" stroke-linejoin="miter"/>`; });
  (F.fixtures || []).filter(x => x.type === 'stairs').forEach(x => { s += `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" fill="#3A3733" stroke="#3A3733" stroke-width="${W * 2}"/>`; });
  F.rooms.forEach(r => { const k = r.type === 'closet' ? '' : floorKind(r); s += `<rect class="rm" data-room="${r.id}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${k ? `url(#f-${k})` : '#EBE5DA'}"/>`; if (r.type === 'closet' && r.w > 60) s += `<path d="${r.w > r.h ? `M${r.x + 10} ${r.y + r.h / 2}H${r.x + r.w - 10}` : `M${r.x + r.w / 2} ${r.y + 10}V${r.y + r.h - 10}`}" stroke="#BDB5A6" stroke-width="2" stroke-dasharray="3 5"/>`; if (r.tile) s += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.tile}" fill="url(#f-tile)"/>`; });
  F.rooms.forEach(r => { if (r.type !== 'closet') s += `<path d="M${r.x} ${r.y + r.h}V${r.y}H${r.x + r.w}" fill="none" stroke="#2a2018" stroke-opacity=".13" stroke-width="9"/>`; });
  (F.fixtures || []).forEach(x => { s += fixtureSVG(x); });
  (F.openings || []).forEach(q => {
    const v = q.x1 === q.x2, x = Math.min(q.x1, q.x2), y = Math.min(q.y1, q.y2), L = Math.abs(q.x2 - q.x1) + Math.abs(q.y2 - q.y1), T = W + 9;
    const bar = (f, t = T) => v ? `<rect x="${q.x1 - t / 2}" y="${y}" width="${t}" height="${L}" fill="${f}"/>` : `<rect x="${x}" y="${q.y1 - t / 2}" width="${L}" height="${t}" fill="${f}"/>`;
    const side = v ? (q.x1 < F.w / 2 ? -1 : 1) : (q.y1 < F.h / 2 ? -1 : 1), off = q.edge === false ? 0 : 0;
    if (q.type === 'window') s += bar('#fff') + bar('#BFE0F5', T - 8) + (v ? `<path d="M${q.x1} ${y}V${y + L}" stroke="#7FB6DC" stroke-width="2"/>` : `<path d="M${x} ${q.y1}H${x + L}" stroke="#7FB6DC" stroke-width="2"/>`);
    else if (q.type === 'slider') s += bar('#fff') + bar('#D8EDF9', T - 6) + (v ? '' : `<path d="M${x} ${q.y1 - 3}H${x + L * .55}M${x + L * .45} ${q.y1 + 4}H${x + L}" stroke="#5C9CC9" stroke-width="4"/>`);
    else if (q.type === 'open') s += bar('url(#f-wood)', 15);
    else if (L > 130) s += bar('#EBE5DA', 15) + `<path d="M${x} ${q.y1}${Array.from({ length: 4 }, (_, i) => `l${L / 8} ${18 * -side}l${L / 8} ${-18 * -side}`).join('')}" fill="none" stroke="#8F877A" stroke-width="2"/>`;
    else { const d = q.in || (v ? (q.x1 < 340 ? -1 : 1) : 1); s += bar(q.y1 > F.h - 6 ? '#D8CBB5' : 'url(#f-wood)', q.y1 > F.h - 6 ? T : 15) + (v ? `<path d="M${q.x1} ${y}h${d * L}A${L} ${L} 0 0 ${d > 0 ? 1 : 0} ${q.x1} ${y + L}" fill="none" stroke="#8F877A" stroke-width="1.8"/><path d="M${q.x1} ${y}h${d * L}" stroke="#5F584D" stroke-width="3.2"/>` : `<path d="M${x} ${q.y1}v${(q.y1 > F.h - 10 ? -1 : d) * L}A${L} ${L} 0 0 ${(q.y1 > F.h - 10 ? -1 : d) > 0 ? 0 : 1} ${x + L} ${q.y1}" fill="none" stroke="#8F877A" stroke-width="1.8"/><path d="M${x} ${q.y1}v${(q.y1 > F.h - 10 ? -1 : d) * L}" stroke="#5F584D" stroke-width="3.2"/>`); }
  });
  return s;
}
/* furniture, drawn from above, back edge at the top */
function furn(p, host) {
  const { w, d, rd } = size(p, host), hx = p.hx || '#cfc6b8', x = -w / 2, y = -d / 2, dk = dark(hx, .16), lt = light(hx, .18), ln = dark(hx, .38), R = (a, b, c, e, r, f, q = '') => `<rect x="${a}" y="${b}" width="${Math.max(1, c)}" height="${Math.max(1, e)}" rx="${r}" fill="${f}" ${q}/>`;
  const ed = `stroke="${ln}" stroke-opacity=".55" stroke-width="1.4"`; let s = '';
  const grain = () => Array.from({ length: Math.max(2, Math.round(d / 16)) }, (_, i, a) => `<path d="M${x + 5} ${y + d * (i + 1) / (Math.round(d / 16) + 1 || 2)}H${-x - 5}" stroke="${ln}" stroke-opacity=".16" stroke-width="1.2"/>`).join('');
  const chair = (cx, cy, rot, c = hx) => `<g transform="translate(${cx} ${cy}) rotate(${rot})" filter="url(#shs)">${R(-20, -19, 40, 38, 9, light(c, .14), `stroke="${dark(c, .4)}" stroke-opacity=".5" stroke-width="1.3"`)}${R(-20, -22, 40, 9, 4.5, dark(c, .2))}</g>`;
  switch (p.cat) {
    case 'sofa': case 'sofabed': {
      const L = d > 135 && w > 190, bd = 92, arm = 18, sd = L ? bd : d, n = Math.max(2, Math.round((w - arm * 2) / 75));
      if (L) s += `<path d="M${x + 8} ${y}H${-x - 8}a8 8 0 0 1 8 8V${y + d - 10}a10 10 0 0 1 -10 10H${-x - 86}a10 10 0 0 1 -10 -10V${y + sd}H${x + 10}a10 10 0 0 1 -10 -10V${y + 8}a8 8 0 0 1 8 -8Z" fill="${dk}" ${ed}/>`; else s += R(x, y, w, d, 12, dk, ed);
      const cw = (w - arm * 2) / n; for (let i = 0; i < n; i++) s += R(x + arm + cw * i + 1.5, y + 22, cw - 3, (L && i === n - 1 ? d : sd) - 26, 8, lt, ed) + R(x + arm + cw * i + 3, y + 5, cw - 6, 22, 9, hx, ed);
      s += R(x, y + 4, arm, sd - 8, 8, hx, ed) + R(-x - arm, y + 4, arm, (L ? d : sd) - 8, 8, hx, ed) + `<g transform="rotate(14 ${x + arm + 24} ${y + 36})">${R(x + arm + 8, y + 22, 34, 26, 8, light(STYLES[S.answers.style].sw[2], .2))}</g>`; break;
    }
    case 'armchair': s += R(x, y, w, d, 16, dk, ed) + R(x + 12, y + 18, w - 24, d - 22, 10, lt, ed) + R(x + 8, y + 3, w - 16, 20, 9, hx, ed) + R(x, y + 12, 13, d - 20, 7, hx, ed) + R(-x - 13, y + 12, 13, d - 20, 7, hx, ed); break;
    case 'bed': case 'kidbed': { const t = p.cat === 'kidbed' || w < 120 ? 1 : 2, pw = (w - 18) / t; s += R(x, y, w, d, 7, hx, ed) + R(x, y, w, 10, 4, dk) + R(x + 5, y + 12, w - 10, d - 18, 8, '#FBF9F5', `stroke="#CFC8BC" stroke-width="1.2"`); for (let i = 0; i < t; i++) s += R(x + 9 + pw * i + 4, y + 20, pw - 8, 36, 11, '#fff', `stroke="#D5CEC2" stroke-width="1.4"`); const bl = light(STYLES[S.answers.style].sw[2], .38); s += `<path d="M${x + 5} ${y + 84}Q0 ${y + 76} ${-x - 5} ${y + 84}V${y + d - 14}a8 8 0 0 1 -8 8H${x + 13}a8 8 0 0 1 -8 -8Z" fill="${bl}"/><path d="M${x + 5} ${y + 84}Q0 ${y + 76} ${-x - 5} ${y + 84}v18Q0 ${y + 94} ${x + 5} ${y + 102}Z" fill="#fff" opacity=".85"/>` + R(x + 5, y + d - 58, w - 10, 30, 2, dark(bl, .14)); break; }
    case 'guestbed': s += R(x, y, w, d, 9, hx, ed) + R(x + 6, y + 14, w - 12, d - 19, 8, '#F7F4EE', `stroke="#CFC8BC" stroke-width="1.2"`) + [0, 1, 2].map(i => R(x + 12 + i * (w - 24) / 3 + 3, y + 8, (w - 24) / 3 - 6, 26, 9, i === 1 ? light(STYLES[S.answers.style].sw[2], .25) : '#fff', `stroke="#D5CEC2"`)).join('') + R(-x - 62, y + 16, 34, d - 22, 3, light(STYLES[S.answers.style].sw[2], .45)); break;
    case 'crib': s += R(x, y, w, d, 6, hx, ed) + R(x + 6, y + 6, w - 12, d - 12, 5, '#FCFAF6') + Array.from({ length: 9 }, (_, i) => `<path d="M${x} ${y + d * (i + 1) / 10}h6M${-x} ${y + d * (i + 1) / 10}h-6" stroke="${ln}" stroke-width="2"/>`).join('') + R(x + 8, y + d * .45, w - 16, d * .45, 6, '#E6DCCB'); break;
    case 'dtable': case 'conf': {
      if (rd) { const n = seats(p, host); for (let i = 0; i < n; i++) { const a = i / n * 360; const t = a * Math.PI / 180; s += chair(Math.sin(t) * (w / 2 + 12), -Math.cos(t) * (w / 2 + 12), a); } s += `<circle r="${w / 2}" fill="${hx}" ${ed} filter="url(#shs)"/><circle r="${w / 2 - 6}" fill="none" stroke="${ln}" stroke-opacity=".2"/>`; break; }
      const n = seats(p, host), ends = Math.max(w, d) >= 150 && Math.min(w, d) >= 70 ? 2 : 0, per = Math.max(1, Math.round((n - ends) / 2)); for (let i = 0; i < per; i++) { const cx = x + w * (i + .5) / per; s += chair(cx, y - 10, 0) + (d >= 60 ? chair(cx, -y + 10, 180) : ''); } if (ends) s += chair(x - 10, 0, 270) + chair(-x + 10, 0, 90);
      s += R(x, y, w, d, 7, hx, ed + ' filter="url(#shs)"') + grain() + (host && p.mx > p.w ? `<path d="M${-p.w / 4} ${y}V${-y}M${p.w / 4} ${y}V${-y}" stroke="${ln}" stroke-opacity=".5" stroke-width="1.6"/>` : ''); if (host) for (let i = 0; i < per; i++) { const cx = x + w * (i + .5) / per; s += `<circle cx="${cx}" cy="${y + 20}" r="11" fill="#fff" stroke="#ddd5c8"/><circle cx="${cx}" cy="${-y - 20}" r="11" fill="#fff" stroke="#ddd5c8"/>`; } break;
    }
    case 'coffee': case 'side': s += rd ? `<circle r="${w / 2}" fill="${hx}" ${ed}/><circle r="${w / 2 - 5}" fill="${lt}"/>` : R(x, y, w, d, 6, hx, ed) + grain(); s += w > 60 ? `<g transform="translate(${w * .14} ${-d * .08}) rotate(-8)">${R(-13, -9, 26, 18, 2, '#F6F2EA', 'stroke="#D8D0C2"')}</g><circle cx="${-w * .2}" cy="${d * .08}" r="7" fill="#8DA07F"/>` : ''; break;
    case 'desk': s += `<g transform="translate(0 ${-y + 24})" filter="url(#shs)"><circle r="25" fill="#5B5F63"/>${R(-21, 14, 42, 11, 6, '#44474A')}<circle r="16" fill="#6E7276"/></g>` + R(x, y, w, d, 5, hx, ed + ' filter="url(#shs)"') + grain() + R(-21, y + 10, 42, 5, 2, '#3A3D40') + R(-15, y + 24, 30, 11, 2, '#D9DBDC') + `<circle cx="${-x - 16}" cy="${y + 16}" r="8" fill="${light('#E7B84A', .3)}"/>`; break;
    case 'rug': s += rd ? `<circle r="${w / 2}" fill="${light(hx, .1)}" opacity=".95"/><circle r="${w / 2 - 9}" fill="none" stroke="${dark(hx, .2)}" stroke-width="2" stroke-opacity=".5"/>` : R(x, y, w, d, 3, light(hx, .12), 'opacity=".95"') + R(x + 9, y + 9, w - 18, d - 18, 2, 'none', `stroke="${dark(hx, .22)}" stroke-width="2.4" stroke-opacity=".45"`) + R(x + 17, y + 17, w - 34, d - 34, 2, 'none', `stroke="${dark(hx, .22)}" stroke-width="1.2" stroke-opacity=".4" stroke-dasharray="6 5"`); break;
    case 'flamp': { const k = Math.min(w, d, 60) / 2; s += `<circle r="${k + 24}" fill="#FFE7A8" opacity=".28"/><circle r="${k}" fill="#FBF3DD" stroke="${dk}" stroke-width="2.5"/><circle r="4" fill="${ln}"/>`; break; }
    case 'tvbench': s += R(x, y, w, d, 4, hx, ed) + R(-Math.min(w * .42, 62), y + 7, Math.min(w * .84, 124), 7, 2, '#222527') + [1, 2].map(i => `<path d="M${x + w * i / 3} ${y + 18}V${-y}" stroke="${ln}" stroke-opacity=".4"/>`).join(''); break;
    case 'shelf': case 'bshelf': case 'kidstore': { const n = Math.max(2, Math.round(w / 38)); s += R(x, y, w, d, 2, hx, ed); for (let i = 0; i < n; i++) { const cx = x + 4 + i * (w - 8) / n, cw = (w - 8) / n - 3; s += R(cx, y + 5, cw, d - 9, 2, dark(hx, .1)); s += p.cat === 'bshelf' ? R(cx + 3, y + 8, cw - 6, d - 16, 3, i % 2 ? '#DDE6EA' : '#CFB58F') : i % 3 === 1 ? R(cx + 3, y + 8, cw - 6, d - 14, 3, '#CDB48C') : [0, 1, 2, 3].map(k => R(cx + 3 + k * cw / 5, y + 7, cw / 6, d - 13, 1, ['#B7604C', '#6E8B80', '#D9B25C', '#5E7290'][(k + i) % 4])).join(''); } break; }
    case 'wardrobe': case 'cabinet': case 'dresser': case 'shoe': case 'night': { const n = Math.max(1, Math.round(w / 50)); s += R(x, y, w, d, 3, hx, ed) + R(x + 3, y + 3, w - 6, d - 10, 2, lt) + `<path d="M${x} ${-y - 5}H${-x}" stroke="${ln}" stroke-opacity=".45" stroke-width="1.4"/>`; for (let i = 1; i < n; i++) s += `<path d="M${x + w * i / n} ${-y - 5}V${-y}" stroke="${ln}" stroke-opacity=".6" stroke-width="1.6"/>`; if (p.cat === 'night') s += `<circle r="${Math.min(w, d) * .26}" cy="-3" fill="#FFF1CB" stroke="#D8C48E"/>`; if (p.cat === 'dresser' || p.cat === 'cabinet') s += `<circle cx="${x + w * .2}" cy="-2" r="9" fill="#9DB08F"/><circle cx="${x + w * .2}" cy="-2" r="4.5" fill="#6F8A63"/>`; break; }
    case 'rack': s += R(x, -3, w, 6, 3, '#8c8f92') + [0, 1, 2, 3, 4].map(i => R(x + 12 + i * (w - 30) / 5, y + 4, 9, d - 8, 4, ['#C98F76', '#6E8B80', '#D8CDB9', '#5E7290', '#E3C77A'][i])).join(''); break;
    case 'pet': s += `<rect x="${x}" y="${y}" width="${w}" height="${d}" rx="${Math.min(w, d) * .4}" fill="${hx}" ${ed}/><rect x="${x + w * .16}" y="${y + d * .18}" width="${w * .68}" height="${d * .64}" rx="${Math.min(w, d) * .28}" fill="${light(hx, .4)}"/>`; break;
    default: s += rd ? `<circle r="${w / 2}" fill="${hx}" ${ed}/>` : R(x, y, w, d, 5, hx, ed);
  }
  return s;
}
function itemG(it, sel, bad) {
  const p = P(it), { d } = size(p, S.hosting), w0 = size(p, S.hosting).w, n = isTable(p) ? 1 : clamp(Math.round(it.qty || 1), 1, 8), w = w0 * n + 4 * (n - 1), body = n === 1 ? furn(p, S.hosting) : Array.from({ length: n }, (_, i) => `<g transform="translate(${(i - (n - 1) / 2) * (w0 + 4)} 0)">${furn(p, S.hosting)}</g>`).join('');
  return `<g class="it${sel ? ' sel' : ''}${bad ? ' bad' : ''}" data-uid="${it.uid}" tabindex="0" role="button" aria-label="${esc(p.n + ' ' + p.t)}" transform="translate(${it.x} ${it.y}) rotate(${it.rot})"><g ${p.cat === 'rug' ? '' : 'filter="url(#sh)"'}>${body}</g><rect class="hit" x="${-w / 2 - 5}" y="${-d / 2 - 5}" width="${w + 10}" height="${d + 10}" rx="9"/></g>`;
}
function labelSpot(F, r, its) { // quietest place for the room name
  const tw = Math.max(r.name.length * 8.4, 70) + 14, th = 34; let best = null;
  for (let a = 0; a <= 8; a++) for (let b = 0; b <= 10; b++) { const cx = r.x + tw / 2 + 4 + (r.w - tw - 8) * a / 8, cy = r.y + th / 2 + 5 + (r.h - th - 10) * b / 10, B = { x0: cx - tw / 2, y0: cy - th / 2, x1: cx + tw / 2, y1: cy + th / 2 }; let c = Math.abs(a - 4) * .5 + Math.abs(b - 2) * .25; its.forEach(i => { const f = foot(i, { seats: true }); if (hits(B, f)) c += P(i).cat === 'rug' ? 6 : 40; }); (F.fixtures || []).forEach(x => { if (hits(B, box(x))) c += 40; }); if (!best || c < best[0]) best = [c, cx, cy]; }
  return best;
}
function planSVG(F, o = {}) {
  const its = o.empty ? [] : S.items.filter(i => i.floor === F.id && drawn(P(i)) && !i.later).sort((a, b) => (P(a).cat === 'rug' ? 0 : 1) - (P(b).cat === 'rug' ? 0 : 1)), bad = o.empty ? new Set() : collide(F.id), st = S.answers.style, pad = o.pad == null ? 34 : o.pad;
  let x0 = -pad, y0 = -pad, x1 = F.w + pad, y1 = F.h + pad + (F.outside ? 60 : 0);
  if (o.room) { const r = roomOf(F, o.room); x0 = r.x - 24; y0 = r.y - 24; x1 = r.x + r.w + 24; y1 = r.y + r.h + 24; }
  let s = `<svg class="plan" data-floor="${F.id}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${defs(st)}${shell(F, st)}<g class="items">${its.map(i => itemG(i, i.uid === S.sel, bad.has(i.uid))).join('')}</g>`;
  if (o.st) s += '<g class="stmk">' + its.filter(i => i.st === 'add' || i.st === 'adapt').map(i => { const f = foot(i); return `<circle cx="${f.x1 - 10}" cy="${f.y0 + 10}" r="9" class="${i.st}"/>`; }).join('') + '</g>';
  if (o.labels !== false) s += '<g class="names">' + F.rooms.filter(r => r.type !== 'closet' || r.w > 150 && r.h > 80).map(r => { const b = labelSpot(F, r, its); if (!b || r.w < 80) return ''; return `<text x="${b[1]}" y="${b[2] + (r.type === 'closet' || r.h < 90 ? 5 : 0)}" text-anchor="middle" class="rn" style="font-size:${Math.round(14 * clamp(F.w / 900, 1, 1.5))}px">${esc(r.name)}</text>${r.h >= 90 && r.type !== 'closet' ? `<text x="${b[1]}" y="${b[2] + 15}" text-anchor="middle" class="rd">${(r.w / 100).toFixed(1)} × ${(r.h / 100).toFixed(1)} m</text>` : ''}`; }).join('') + '</g>';
  return s + '<g class="guides"></g></svg>';
}
function bindPlan(host) {
  const svg = host.querySelector('svg.plan'); if (!svg) return; let dr = null;
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointerdown', e => {
    const g = e.target.closest('.it'); if (!g) { if (S.sel) { S.sel = null; drawStudio(); } return; }
    const it = S.items.find(i => i.uid === g.dataset.uid), p = pt(e); dr = { it, g, dx: p.x - it.x, dy: p.y - it.y, x: e.clientX, y: e.clientY, before: stateNow() }; svg.setPointerCapture(e.pointerId); $$('.it.sel').forEach(n => n.classList.remove('sel')); g.classList.add('sel'); e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (!dr) return; if (!dr.moved && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 4) return; dr.moved = true;
    const p = pt(e), F = floorOf(S.floor), it = dr.it; it.x = p.x - dr.dx; it.y = p.y - dr.dy; let gd = '';
    const r = roomAt(F, clamp(it.x, 1, F.w - 1), clamp(it.y, 1, F.h - 1)); if (r) { const b = foot(it); const near = [[b.x0 - r.x, 'x', -1], [r.x + r.w - b.x1, 'x', 1], [b.y0 - r.y, 'y', -1], [r.y + r.h - b.y1, 'y', 1]]; near.forEach(([d, ax, sg]) => { if (Math.abs(d - 4) < 12) { it[ax] += sg * (d - 4); } }); const cx = r.x + r.w / 2, cy = r.y + r.h / 2; if (Math.abs(it.x - cx) < 7) { it.x = cx; gd += `<path d="M${cx} ${r.y}V${r.y + r.h}"/>`; } if (Math.abs(it.y - cy) < 7) { it.y = cy; gd += `<path d="M${r.x} ${cy}H${r.x + r.w}"/>`; } const c = foot(it), dl = Math.round(c.x0 - r.x), dt = Math.round(c.y0 - r.y), dR = Math.round(r.x + r.w - c.x1), dB = Math.round(r.y + r.h - c.y1); const T = (x, y, v) => v > 12 ? `<text x="${x}" y="${y}" text-anchor="middle">${v} cm</text>` : ''; gd += T(c.x0 - dl / 2, it.y - 4, dl) + T(c.x1 + dR / 2, it.y - 4, dR) + T(it.x, c.y0 - dt / 2, dt) + T(it.x, c.y1 + dB / 2, dB); }
    dr.g.setAttribute('transform', `translate(${it.x} ${it.y}) rotate(${it.rot})`); svg.querySelector('.guides').innerHTML = gd;
    const bad = collide(F.id); svg.querySelectorAll('.it').forEach(n => n.classList.toggle('bad', bad.has(n.dataset.uid)));
  });
  const up = () => { if (!dr) return; const { it, moved, before } = dr; dr = null; if (moved) { S.undo.push(before); S.redo = []; it.x = Math.round(it.x); it.y = Math.round(it.y); inside(it); const r = roomAt(floorOf(S.floor), it.x, it.y); if (r) it.room = r.id; } S.sel = it.uid; drawStudio(); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('focusin', e => { const g = e.target.closest('.it'); if (g && !dr && g.matches(':focus-visible') && S.sel !== g.dataset.uid) { S.sel = g.dataset.uid; drawStudio(); const n = document.querySelector(`.it[data-uid="${S.sel}"]`); if (n) n.focus(); } });
}
function inside(it) { const F = floorOf(it.floor), b = foot(it); if (b.x0 < 0) it.x -= b.x0; if (b.y0 < 0) it.y -= b.y0; if (b.x1 > F.w) it.x -= b.x1 - F.w; if (b.y1 > F.h) it.y -= b.y1 - F.h; }
