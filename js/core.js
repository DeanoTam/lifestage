/* LifeStage core: catalogue, state, helpers. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ALL = window.CATALOG.items, IMGBASE = window.CATALOG.base, BYID = {}, FAM = {}, BYCAT = {}, DEMO = window.DEMO, DEMOS = [window.DEMO2, window.DEMO];
ALL.forEach(p => { if (p.cat === 'picture' && /\bcart\b|trolley/i.test(p.t)) p.cat = 'cart'; });
["00570934", "00588873", "00604161", "00607310", "00621009", "00636015", "00637661", "10244743", "10390956", "10439694", "10442045", "10559672", "10602067", "10612504", "10637076", "20330066", "20362929", "20470047", "20520354", "20574243", "20579165", "20585557", "20593576", "20601350", "20615125", "20621598", "20623446", "20628019", "20632021", "30512810", "30553607", "30570881", "30578556", "30586783", "30600576", "30609157", "30623460", "40176950", "40242653", "40307866", "40456757", "40576137", "40579211", "40581520", "40585354", "40586023", "40618142", "40638362", "40638833", "50319029", "50474770", "50481515", "50495391", "50554502", "50560579", "50586409", "50606167", "50633552", "50638583", "60572416", "70564487", "70601692", "70602272", "70621336", "70645002", "80461276", "80479771", "80564590", "80632221", "80652431", "90227985", "90373590", "90570883", "90575507", "90578346", "90580033", "90585356", "90586803", "90605788", "90611063", "90646326", "s19578510", "s19579883", "s29403845", "s29590984", "s39590158", "s39590219", "s39623328", "s59416380", "s59505475", "s59567109", "s69306569", "s99607491", "s99625329"].forEach(i => { if (BYID[i]) BYID[i].loc = 1; });
(window.CATALOG.own || []).forEach(p => { BYID[p.id] = p; FAM[p.fam] = [p]; });
const demoOf = () => DEMOS.find(d => S.space && d.space.id === S.space.id) || null;
ALL.forEach(p => { BYID[p.id] = p; (FAM[p.fam] = FAM[p.fam] || []).push(p); (BYCAT[p.cat] = BYCAT[p.cat] || []).push(p); });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-CA');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), uid = () => Math.random().toString(36).slice(2, 9), copy = o => JSON.parse(JSON.stringify(o));
const pimg = p => p.img ? p.img : p.loc ? 'assets/products/' + p.id + '.jpg' : p.i ? IMGBASE + p.i + '?f=xs' : '';
const imgTag = p => `<img src="${esc(pimg(p))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
const priceHTML = (n, c) => { const w = Math.floor(n), d = Math.round((n - w) * 100); return `<span class="price ${c || ''}"><sup>$</sup>${w.toLocaleString('en-CA')}${d ? `<sup>.${String(d).padStart(2, '0')}</sup>` : ''}</span>`; };
const low = t => (t || '').replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());

const SMALL = new Set(['plant', 'tlamp', 'textile', 'picture', 'mirrorw', 'box', 'dchair', 'fchair', 'cchair', 'ochair', 'decor', 'other', 'curtain', 'bedding', 'kitchen', 'light', 'set', 'mattress', 'bathroom', 'kcab', 'toys', 'parts', 'outdoor']);
const drawn = p => !SMALL.has(p.cat) && p.w > 0 && p.d > 0;
const CATNAME = { sofa: 'Sofas', sofabed: 'Sofa beds', armchair: 'Armchairs', coffee: 'Coffee tables', side: 'Side tables', tvbench: 'TV benches', dtable: 'Dining tables', dchair: 'Dining chairs', fchair: 'Folding chairs', stool: 'Stools', bench: 'Benches', shelf: 'Bookcases and shelves', bshelf: 'Heavy-duty shelving', cabinet: 'Cabinets and sideboards', box: 'Boxes and baskets', wardrobe: 'Wardrobes', dresser: 'Dressers', bed: 'Beds', guestbed: 'Daybeds and guest beds', kidbed: 'Kids beds', crib: 'Cribs', kidstore: 'Kids storage', desk: 'Desks', ochair: 'Office chairs', conf: 'Meeting tables', cchair: 'Meeting chairs', rack: 'Clothes racks', shoe: 'Shoe storage', night: 'Nightstands', rug: 'Rugs', flamp: 'Floor lamps', tlamp: 'Table lamps', light: 'Other lighting', plant: 'Plants and pots', mirrorw: 'Mirrors', picture: 'Pictures and frames', textile: 'Cushions and throws', bedding: 'Bedding and towels', curtain: 'Curtains and blinds', kitchen: 'Kitchen and tableware', pet: 'Pets', set: 'Table and chair sets', mattress: 'Mattresses', bathroom: 'Bathroom', kcab: 'Kitchen cabinets', toys: 'Toys', parts: 'Covers and parts', cart: 'Carts and trolleys', outdoor: 'Outdoor', decor: 'Decoration', other: 'More from IKEA' };
const PLURAL = c => (CATNAME[c] || 'products').replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase());

const STYLES = {
  scandi: { label: 'Light Scandi', wall: '#F4F2EC', floor: '#D9BF98', fin: ['white', 'birch', 'lightoak', 'lightgray', 'beige'], no: ['black', 'redbrown'], rug: '#E9E4D8', sw: ['#F6F4EF', '#E0C49A', '#C9CDD0'], words: 'bright Scandinavian: white and birch furniture, light grey and cream textiles, a few green plants' },
  natural: { label: 'Warm natural', wall: '#F1E8DB', floor: '#C79A66', fin: ['oak', 'pine', 'bamboo', 'rattan', 'beige', 'birch', 'brown'], no: ['black', 'gray'], rug: '#D9C7A4', sw: ['#C9A374', '#E3D3B5', '#8A9A78'], words: 'warm natural: oak and rattan furniture, linen and wool in sand and olive, jute rug, warm lamps' },
  modern: { label: 'Modern dark', wall: '#D9DADC', floor: '#8B6B4E', fin: ['blackbrown', 'black', 'darkgray', 'anthracite', 'walnut', 'gray'], no: ['pine', 'pink'], rug: '#5B5E63', sw: ['#2F2D2B', '#6B6F75', '#8C6A4A'], words: 'modern and dark: black-brown and charcoal furniture, walnut accents, black metal lamps, clean lines' },
  cozy: { label: 'Soft and cozy', wall: '#EFE3DA', floor: '#B98A5C', fin: ['beige', 'brown', 'green', 'darkgreen', 'pink', 'white', 'oak'], no: ['black'], rug: '#D8B9A4', sw: ['#E5D5C2', '#7C8B6E', '#C98F76'], words: 'soft and cozy: rounded upholstery in cream and sage, terracotta cushions, layered blankets, warm low light' },
  bold: { label: 'Bold colour', wall: '#F7F1E2', floor: '#CDA878', fin: ['yellow', 'red', 'blue', 'green', 'turquoise', 'orange', 'pink', 'white'], no: ['gray', 'beige'], rug: '#E7B84A', sw: ['#E4B530', '#2F6DA8', '#C6533F'], words: 'playful bold colour: blue, yellow and red furniture accents against white, graphic rug, colourful cushions and art' },
  japandi: { label: 'Calm Japandi', wall: '#EAE5DB', floor: '#BFA078', fin: ['walnut', 'oak', 'bamboo', 'beige', 'black', 'brown', 'anthracite'], no: ['red', 'yellow', 'blue', 'pink'], rug: '#C9BFAE', sw: ['#7A5536', '#D8CDB9', '#3B3835'], words: 'calm Japandi: low walnut and oak furniture, off-white linen, a single branch in a vase, lots of empty space' }
};

/* state */
const FRESH = () => ({ use: [], adults: 2, kids: 0, shared: false, pets: [], home: '', style: 'natural', budget: 6000, storage: [], sit: {}, notes: '' });
const S = { mode: null, photos: [], space: null, floor: null, answers: FRESH(), designs: {}, layouts: [], layout: null, items: [], sel: null, hosting: false, view: 'photo', photoRoom: null, chat: [], q: 0, saved: [], undo: [], redo: [], bag: 0, made: {}, stages: [], plans: [], yi: 0, skip: [], mpick: {}, name: 'Michelle', letterSeed: 0, letterDone: false, ownx: [] };
const KEEP = ['mode', 'space', 'floor', 'answers', 'layouts', 'layout', 'items', 'view', 'photoRoom', 'saved', 'q', 'hosting', 'bag', 'chat', 'purpose', 'why', 'stages', 'plans', 'yi', 'skip', 'mpick', 'name', 'letterSeed', 'letterDone', 'ownx', 'ex'];
let saveT;
function persist() { clearTimeout(saveT); saveT = setTimeout(() => { try { const o = {}; KEEP.forEach(k => o[k] = S[k]); o.photos = S.photos.filter(p => !p.src.startsWith('data:')); sessionStorage.setItem('ls4', JSON.stringify(o)); } catch (e) { } }, 120); }
function restore() { try { const o = JSON.parse(sessionStorage.getItem('ls4') || 'null'); if (o && o.space) { Object.assign(S, o); (S.ownx || []).forEach(p => { BYID[p.id] = p; FAM[p.fam] = [p]; }); if (!STYLES[S.answers.style]) S.answers.style = 'natural'; S.plans.forEach(p => { p.items = p.items.filter(i => BYID[i.pid]); p.sold = p.sold.filter(i => BYID[i.pid]); }); if (S.plans.length) useYear(S.yi); return true; } } catch (e) { } return false; }
const stateNow = () => JSON.stringify({ items: S.items, sold: S.plans[S.yi].sold, hosting: S.hosting });
function loadState(s) { const o = JSON.parse(s); S.items = o.items; S.plans[S.yi].items = o.items; S.plans[S.yi].sold = o.sold; S.hosting = o.hosting; S.sel = null; }
function snap() { S.undo.push(stateNow()); if (S.undo.length > 60) S.undo.shift(); S.redo = []; }

/* geometry */
const P = it => BYID[it.pid];
const isTable = p => p.cat === 'dtable' || p.cat === 'conf';
function size(p, host) { return { w: host && p.mx > p.w ? p.mx : p.w, d: p.d, rd: !!p.rd }; }
function seats(p, host) { if (!isTable(p)) return 0; const { w, d, rd } = size(p, host); if (rd) return w >= 120 ? 6 : w >= 85 ? 4 : 2; const L = Math.max(w, d), M = Math.min(w, d); return Math.max(1, Math.floor(L / 60)) * (M >= 60 ? 2 : 1) + (L >= 150 && M >= 70 ? 2 : 0); }
function foot(it, o = {}) {
  const p = P(it), host = o.host == null ? S.hosting : o.host, s = size(p, host), n = isTable(p) ? 1 : clamp(Math.round(it.qty || 1), 1, 8); let w = s.w * n + 4 * (n - 1), d = s.d;
  if (o.seats && isTable(p)) { if (s.rd) { w += 90; d += 90; } else { d += 96; if (Math.max(s.w, s.d) >= 150) w += 96; } }
  const t = it.rot % 180 !== 0; return { x0: it.x - (t ? d : w) / 2, y0: it.y - (t ? w : d) / 2, x1: it.x + (t ? d : w) / 2, y1: it.y + (t ? w : d) / 2 };
}
const hits = (a, b, m = 0) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m;
const box = x => ({ x0: x.x, y0: x.y, x1: x.x + x.w, y1: x.y + x.h });
const floorOf = id => S.space.floors.find(f => f.id === id) || S.space.floors[0];
const roomOf = (F, id) => F.rooms.find(r => r.id === id);
const roomAny = id => { for (const F of S.space.floors) { const r = roomOf(F, id); if (r) return { F, r }; } return null; };
const roomAt = (F, x, y) => F.rooms.find(r => r.type !== 'closet' && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
const LIVE = t => !['closet', 'hall', 'foyer', 'bath', 'stairs', 'balcony'].includes(t);
function collide(fid, host) {
  const F = floorOf(fid), bad = new Set(), L = S.items.filter(i => i.floor === fid && drawn(P(i)) && P(i).cat !== 'rug' && !i.later);
  L.forEach((a, k) => {
    const A = foot(a, { host });
    L.slice(k + 1).forEach(b => { if (hits(A, foot(b, { host }), 3)) { bad.add(a.uid); bad.add(b.uid); } });
    (F.fixtures || []).forEach(x => { if (hits(A, box(x), 3)) bad.add(a.uid); });
    if (!F.rooms.some(q => A.x0 >= q.x - 6 && A.x1 <= q.x + q.w + 6 && A.y0 >= q.y - 6 && A.y1 <= q.y + q.h + 6)) bad.add(a.uid);
  });
  return bad;
}
const price = it => it.own ? 0 : P(it).p * (it.qty || 1);
function totals(items = S.items) {
  const now = items.filter(i => !i.later), t = { total: now.reduce((a, i) => a + price(i), 0), later: items.filter(i => i.later).reduce((a, i) => a + price(i), 0), litres: now.reduce((a, i) => a + (P(i).l || 0) * (i.qty || 1), 0), pieces: now.reduce((a, i) => a + (i.qty || 1), 0) };
  const tb = now.find(i => P(i).cat === 'dtable') || now.find(i => P(i).cat === 'conf');
  t.seats = tb ? seats(P(tb), false) : 0; t.seatsMax = tb ? seats(P(tb), true) : 0;
  t.sleeps = now.reduce((a, i) => a + ({ bed: P(i).w >= 130 ? 2 : 1, guestbed: 1, sofabed: 2, kidbed: 1 }[P(i).cat] || 0) * (i.qty || 1), 0);
  t.need = 400 + S.answers.storage.length * 250 + (S.answers.adults + S.answers.kids) * 120; return t;
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }
function modal(h) { if (h) $('#modalIn').innerHTML = h; $('#modal').classList.toggle('on', !!h); }
