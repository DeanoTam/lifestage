/* LifeStage design engine: turns a space + answers into furnished layouts in any style. */
const USES = [['live', 'Live in it'], ['wfh', 'Work from home'], ['family', 'Raise a family'], ['host', 'Host people often'], ['rent', 'Rent it out'], ['office', 'Run an office']];
const PETS = [['dog', 'Dog'], ['cat', 'Cat']];
const HOME = [['away', 'Mostly out'], ['evenings', 'Evenings and weekends'], ['hybrid', 'Home 2 or 3 days'], ['allday', 'Home all day']];
const STORE = [['seasonal', 'Holiday decorations'], ['winter', 'Winter coats and boots'], ['sports', 'Sports and camping gear'], ['toys', 'Toys'], ['books', 'Books'], ['files', 'Work files'], ['stock', 'Business stock'], ['bedding', 'Guest bedding']];
const SIT = [['hostbig', 'Big holiday dinners', 'people', 10], ['guests', 'Guests stay over', 'nights a year', 14], ['emergency', 'Someone may need to stay on short notice', '', 0], ['meet', 'Meetings here', 'people', 10], ['grow', 'A baby in the next few years', '', 0], ['wfhdays', 'Work from home', 'days a week', 3], ['access', 'Step-free, open space', '', 0]];

/* plain-language notes become answers */
function readNotes(t) {
  const s = (t || '').toLowerCase(), out = [], num = re => { const m = s.match(re); return m ? +m[1] : 0; }, add = (k, v, l) => out.push([k, v, l]);
  if (/wheelchair|walker|mobility|can'?t do stairs|no stairs|bad knee|\bcane\b/.test(s)) add('access', true, 'Step-free space');
  if (/thanksgiving|diwali|christmas dinner|\beid\b|passover|\bhost|dinner part/.test(s)) add('hostbig', num(/(?:for|about|around|of|have)\s+(\d{1,2})\b/) || 10, 'Big dinners');
  if (/parent|in-?law|guest|stay over|visit|relative/.test(s)) add('guests', /two weeks|2 weeks/.test(s) ? 14 : 10, 'Overnight guests');
  if (/\bbaby\b|pregnan|expecting|nursery/.test(s)) add('grow', true, 'A baby');
  if (/works? from home|working from home|remote|home office/.test(s)) add('wfhdays', num(/(\d) days?/) || 3, 'Working from home');
  if (/meeting|client|my team/.test(s)) add('meet', num(/(\d{1,2})\s*(?:people|clients|of us)/) || 8, 'Meetings');
  if (/\bdogs?\b|puppy/.test(s)) add('pet', 'dog', 'A dog');
  if (/\bcats?\b|kitten/.test(s)) add('pet', 'cat', 'A cat');
  if (/\bbooks\b|library/.test(s)) add('store', 'books', 'Books');
  if (/camping|hockey|\bbikes?\b|sports|\bskis?\b/.test(s)) add('store', 'sports', 'Sports gear');
  if (/decorations?|christmas (?:stuff|tree)|seasonal/.test(s)) add('store', 'seasonal', 'Holiday decorations');
  return out;
}
function effective() {
  const A = copy(S.answers); A.heard = readNotes(A.notes);
  A.heard.forEach(([k, v]) => { if (k === 'pet') { if (!A.pets.includes(v)) A.pets.push(v); } else if (k === 'store') { if (!A.storage.includes(v)) A.storage.push(v); } else if (A.sit[k] == null) A.sit[k] = v; });
  A.hostN = A.sit.hostbig != null ? +A.sit.hostbig : A.use.includes('host') ? 8 : 0;
  A.guests = A.sit.guests != null || A.sit.emergency != null;
  A.wfh = A.use.includes('wfh') || A.sit.wfhdays != null || A.home === 'hybrid';
  A.meetN = +A.sit.meet || (A.use.includes('office') ? 6 : 0);
  A.grow = A.sit.grow != null; A.access = A.sit.access != null; A.people = A.adults + A.kids; A.rent = A.use.includes('rent');
  A.tier = A.rent ? 0 : A.budget < 3000 ? 0 : A.budget < 8000 ? 1 : 2; return A;
}
const LAYOUTS = {
  host: { title: 'Host-ready', line: A => A.hostN ? `A table that opens up, and beds for whoever stays.` : 'A big table and flexible seats.', spare: A => [A.guests ? 'guest' : 'lounge', A.wfh ? 'office' : 'guest'], table: 'max', sofa: A => A.guests ? 'sofabed' : 'sofa', w: A => A.hostN * .6 + (A.guests ? 2 : 0) },
  work: { title: 'Work from home', line: () => 'A real office that turns into a guest room.', spare: A => ['officeguest', A.adults > 1 ? 'office' : 'guest'], sofa: () => 'sofa', w: A => A.wfh ? (A.home === 'hybrid' && !A.use.includes('wfh') && A.sit.wfhdays == null ? 3 : 6) : 0 },
  grow: { title: 'Room to grow', line: () => 'Set up for today, with a nursery planned for later.', spare: A => [A.wfh ? 'officeguest' : 'guest', 'nursery'], sofa: () => 'sofa', w: A => A.grow ? 6 : 0 },
  kids: { title: 'Family home', line: A => `Bedrooms for ${A.kids > 1 ? 'the kids' : 'a child'}, toys put away, a table for homework.`, spare: A => ['kids', A.kids > 1 ? 'kids' : A.wfh ? 'office' : 'guest'], sofa: () => 'sofa', w: A => A.kids ? 8 : A.use.includes('family') ? 4 : 0 },
  roommates: { title: 'Shared home', line: () => 'A full private bedroom for everyone.', spare: () => ['roommate', 'roommate'], sofa: () => 'sofa', w: A => A.shared || A.adults > 2 ? 9 : 0 },
  rental: { title: 'Rental-ready', line: () => 'Hard-wearing, easy to clean, every bedroom furnished.', spare: () => ['roommate', 'roommate'], sofa: () => 'sofabed', w: A => A.rent ? 9 : 0 },
  meeting: { title: 'Meet and work', line: A => `Desks, and a place to sit ${A.meetN || 8} people down.`, spare: () => ['office', 'office'], table: 'max', conf: true, sofa: () => 'sofa', w: A => A.meetN ? 5 + (A.use.includes('office') ? 4 : 0) : 0 },
  access: { title: 'Open and step-free', line: () => 'Wide paths, no rugs, and a bed on the main floor.', spare: A => ['guest', A.wfh ? 'office' : 'guest'], sofa: () => 'sofabed', open: true, w: A => A.access ? 10 : 0 },
  storage: { title: 'Everything in its place', line: () => 'The most storage, from the entry to the basement.', spare: A => [A.guests ? 'guest' : 'store', A.wfh ? 'office' : 'guest'], sofa: () => 'sofa', more: true, w: A => A.storage.length * 1.1 + (A.home === 'away' ? 1 : 0) },
  lounge: { title: 'Easy living', line: () => 'Deep seats, reading corners and room to relax.', spare: A => ['lounge', A.wfh ? 'office' : 'guest'], sofa: () => 'sofa', lounge: true, w: A => A.home === 'allday' ? 4 : A.home === 'evenings' ? 2.5 : 1 }
};
const ONE = { host: 'guest', work: 'officeguest', grow: 'nursery', kids: 'kids', roommates: 'roommate' }; // what a lone bedroom becomes
const ONET = { lounge: ['Bedroom', 'A comfortable bed, with storage and a chair.'], host: ['Guest room', 'A bed and a place for their things.'], work: ['Office and guest room', 'A desk by day, a bed when someone visits.'], grow: ['Nursery', 'A crib, a dresser and a chair.'], kids: ['Kids room', 'A bed, a desk and toy storage.'], roommates: ['Bed and desk', 'Everything in one private room.'], storage: ['Most storage', 'A bed with as much storage as fits.'], access: ['Step-free bedroom', 'Wide paths and no rugs.'] };
const lone = () => { const t = S.space.floors.flatMap(f => f.rooms).filter(r => LIVE(r.type)); return t.length === 1 ? t[0].type : ''; };
function layName(k) { if (lone() === 'bedroom' && ONET[k]) return ONET[k]; if (lone() === 'living') return ({ host: ['Host-ready', 'More seats, and a sofa that can sleep guests.'], work: ['Simple', 'The essentials.'], grow: ['Simple', 'The essentials.'] })[k] || [LAYOUTS[k].title, LAYOUTS[k].line(effective())]; return [LAYOUTS[k].title, LAYOUTS[k].line(effective())]; }
function topLayouts(A) {
  const seen = new Set(), out = [], st = S.answers.style;
  for (const [k] of Object.keys(LAYOUTS).map(k => [k, LAYOUTS[k].w(A)]).sort((a, b) => b[1] - a[1])) { const d = makeDesign(k, st), sig = d.items.filter(i => drawn(P(i)) || i.qty > 2).map(i => i.pid + 'x' + i.qty).sort().join(); if (!d.items.length || seen.has(sig)) continue; seen.add(sig); out.push(k); if (out.length === 4) break; }
  return out;
}
const rotFits = (p, r, m) => Math.max(p.w, p.d) <= Math.max(r.w, r.h) - m && Math.min(p.w, p.d) <= Math.min(r.w, r.h) - m;
function styleScore(p, st) { const s = STYLES[st]; if (!s) return 0; const i = s.fin.indexOf(p.fin); return (i >= 0 ? 6 - i * .55 : 0) - (s.no.includes(p.fin) ? 4 : 0); }
function choose(cat, st, tier, test, seed = 0) {
  const L = (BYCAT[cat] || []).filter(p => p.cur && (!test || test(p))); if (!L.length) return null;
  const pr = L.map(p => p.p).sort((a, b) => a - b), want = pr[Math.floor((pr.length - 1) * [.15, .45, .75][tier])], sc = p => styleScore(p, st) - Math.abs(Math.log(p.p / want)) * 2.2 + (p.r || 4) * .25;
  return L.map(p => [p, sc(p)]).sort((a, b) => b[1] - a[1] || (a[0].id < b[0].id ? -1 : 1))[seed % Math.min(L.length, 4)][0];
}
function rooms(type) { const o = []; S.space.floors.forEach(F => F.rooms.forEach(r => { if (r.type === type) o.push({ F, r }); })); return o; }
const bedsBySize = () => rooms('bedroom').sort((a, b) => b.r.w * b.r.h - a.r.w * a.r.h);

function makeDesign(key, st, opt) {
  const A = opt ? opt.A : effective(), X = opt ? futureX(A, opt.own) : LAYOUTS[key], L = [], why = [], T = A.tier, BR = bedsBySize(), keep = S.items, keepHost = S.hosting; let cur;
  S.items = L; S.hosting = false;
  const plan = X.spare(A), purpose = {}, POOL = [], sold = [], skip = new Set(opt ? S.skip || [] : []); BR.slice(1).forEach((b, i) => { purpose[b.r.id] = plan[i] || plan[1]; });
  const roleOf = id => { const x = roomAny(id); return !x ? '' : x.r.type !== 'bedroom' ? x.r.type : purpose[id] || 'main'; }, okIn = (id, cat) => { const x = roomAny(id); return !x || x.r.type !== 'bedroom' || skip.has(id) || (ALLOW[purpose[id] || 'main'] || []).includes(cat); };
  if (opt) opt.own.forEach(o => { if (okIn(o.room, P(o).cat) && !(P(o).glass && (A.baby || A.kids))) L.push(o); else POOL.push(o); });
  const fits1 = o => { o.floor = cur.F.id; o.room = cur.r.id; if (!drawn(P(o))) return true; o.x = o.y = 0; L.push(o); const k = place(o, X.open); L.pop(); return k; };
  const take = (p, w, o) => { // use something already owned before buying
    let h = L.find(i => i.own && !i.claim && !i.later && i.room === cur.r.id && serves(P(i), p, { need: o.seat }));
    if (!h) { const k = POOL.findIndex(i => serves(P(i), p, { need: o.seat }) && !P(i).glass); if (k >= 0) { const c = POOL[k], old = { floor: c.floor, room: c.room, x: c.x, y: c.y, rot: c.rot }; if (fits1(c)) { POOL.splice(k, 1); c.moved = c.room !== c.from; c.why = c.moved ? jobFor(roleOf(cur.r.id), P(c), cur.r) : ''; L.push(c); h = c; } else Object.assign(c, old); } }
    if (!h && p.cat === 'armchair' && roleOf(cur.r.id) === 'nursery') { const c = L.find(i => i.own && P(i).cat === 'armchair' && i.room !== cur.r.id); if (c) { const old = { floor: c.floor, room: c.room, x: c.x, y: c.y, rot: c.rot }; L.splice(L.indexOf(c), 1); if (fits1(c)) { c.moved = true; c.why = jobFor('nursery', P(c), cur.r); h = c; } else Object.assign(c, old); L.push(c); } }
    if (!h) { const k = L.findIndex(i => i.own && !i.claim && i.room === cur.r.id && P(i).cat === p.cat && ['dtable', 'bed'].includes(p.cat)); if (k >= 0) POOL.push(L.splice(k, 1)[0]); return null; }
    h.claim = true; if (o.qty > h.qty) { const more = o.qty - h.qty; L.push({ uid: uid(), pid: P(h).own ? p.id : h.pid, floor: cur.F.id, room: cur.r.id, x: 0, y: 0, rot: 0, need: o.need || 2, why: w || '', qty: more }); } return h;
  };
  const add = (p, w, o = {}) => { if (!p || !cur) return null; if (opt) { const h = take(p, w, o); if (h) return h; if (skip.has(cur.r.id)) return null; } const it = { uid: uid(), pid: p.id, floor: cur.F.id, room: cur.r.id, x: 0, y: 0, rot: 0, qty: 1, need: 2, why: w || '', ...o }; L.push(it); if (drawn(p) && !it.later && !place(it, X.open)) { L.pop(); return null; } return it; };
  const addFirst = (list, w, o) => { for (const p of list) { const it = add(p, w, o); if (it) return it; } return null; };
  const fit = m => p => rotFits(p, cur.r, m);
  const kit = {
    guest() { addFirst([choose('guestbed', st, T, fit(70)), choose('guestbed', st, 0, fit(50)), choose('bed', st, T, p => p.w < 150 && fit(60)(p))], 'A real bed with a place for their things.', { need: 1 }); add(choose('night', st, T), '', { need: 3 }); add(choose('rack', st, 0), 'Somewhere to hang clothes.', { need: 3 }); },
    office(n) { const d = addFirst([choose('desk', st, T, p => p.w <= 165 && fit(90)(p)), choose('desk', st, 0, p => p.w <= 120), opt && choose('desk', st, 0, p => p.d <= 52), opt && choose('desk', st, 0, p => p.d <= 52 && p.w <= 90)].filter(Boolean), n || (opt ? 'A desk of their own.' : 'Near the window for daylight.'), { need: 1 }); if (d || !opt) add(choose('ochair', st, T), '', { need: 1 }); add(choose('shelf', st, 0, p => p.w <= 90 && fit(80)(p)), A.storage.includes('files') ? 'For your work files.' : '', { need: A.storage.includes('files') ? 2 : 3 }); },
    officeguest() { const d = addFirst([choose('desk', st, T, p => p.w <= 145 && fit(90)(p)), choose('desk', st, 0, p => p.w <= 110), opt && choose('desk', st, 0, p => p.d <= 52)].filter(Boolean), opt ? 'A proper desk.' : 'A proper desk by the window.', { need: 1 }); if (d || !opt) add(choose('ochair', st, T), '', { need: 1 }); addFirst([choose('guestbed', st, T, fit(70)), choose('guestbed', st, 0, fit(50))], 'A sofa on work days, a bed when family visits.', { need: 2 }); if (A.storage.includes('files')) add(choose('shelf', st, 0, p => p.w <= 60), 'For your work files.', { need: 2 }); },
    nursery() { const later = A.kids === 0 && BR.length > 1 && !A.baby; add(choose('dresser', st, T, p => p.w <= 130 && fit(90)(p)), 'A dresser now, a changing table later.', { need: 2 }); add(choose('crib', st, T), later ? 'Planned for later, so it is not in the total.' : 'A new crib, for safety.', { need: A.baby ? 1 : 2, later }); add(choose('armchair', st, T, p => p.w < 90), 'For night feeds.', { need: 3 }); add(choose('kidstore', st, 0, fit(80)), '', { need: 3 }); },
    kids() { addFirst([choose('kidbed', st, T, fit(50)), choose('bed', st, 0, p => p.w < 125)], 'A bed they can grow into.', { need: 1 }); addFirst([choose('kidstore', st, T, fit(80)), choose('shelf', st, 0, p => p.w <= 80)], 'Toys put away at their height.', { need: 2 }); add(choose('desk', st, 0, p => p.w <= 110), 'A homework spot.', { need: 3 }); },
    roommate() { addFirst([choose('bed', st, T, p => p.w < 150 && fit(60)(p)), choose('bed', st, 0, p => p.w < 125)], 'A full bed in a private room.', { need: 1 }); add(choose('desk', st, 0, p => p.w <= 110 && fit(60)(p)), 'A desk in the room.', { need: 2 }); add(choose('wardrobe', st, 0, p => p.w <= 85 && fit(60)(p)), 'Their own wardrobe.', { need: 2 }); add(choose('night', st, 0), '', { need: 3 }); },
    lounge() { const has = opt && L.some(i => i.own && i.room === cur.r.id && /sofa/.test(P(i).cat)); if (!has) add(choose('armchair', st, T), 'A reading chair.', { need: 2 }); add(choose('shelf', st, T, p => p.w <= 90), '', { need: 3 }); if (!has) add(choose('guestbed', st, 0, fit(70)), 'A daybed for naps and guests.', { need: 3 }); if (!has) add(choose('flamp', st, T), '', { need: 3 }); },
    store() { add(choose('wardrobe', st, T, p => p.w >= 90 && fit(60)(p)), 'Off-season clothes.', { need: 2 }); add(choose('shelf', st, T, fit(80)), '', { need: 2 }); add(choose('dresser', st, 0, fit(80)), '', { need: 3 }); }
  };
  const basics = () => { // small things for the rooms people forget
    const one = (type, id, w, all) => rooms(type).slice(0, all ? 9 : 1).forEach(z => { if (BYID[id] && !skip.has(z.r.id) && !L.some(i => i.room === z.r.id && i.pid === id)) { cur = z; add(BYID[id], w, { need: 3 }); } });
    one('bath', '40307866', 'Towels and everyday things.', A.people > 1); one('utility', '30553607', 'Sorts the laundry.'); if (A.people > 1) one('kitchen', '30586783', 'Extra kitchen storage on wheels.'); if (A.share) one('foyer', '40242653', 'Hooks for more coats.'); if (A.baby) one('utility', '20579165', 'For the extra washing.');
  };
  const living = rooms('living')[0], dining = rooms('dining')[0] || rooms('kitchen').find(x => x.r.w * x.r.h > 120000), offices = rooms('office'), store = rooms('storage')[0] || rooms('utility')[0];
  if (living) {
    cur = living; const want = X.sofa(A) === 'sofabed' || (A.guests && BR.length < 2), small = Math.min(cur.r.w, cur.r.h) < 320, cat = want ? 'sofabed' : 'sofa';
    const s = addFirst([choose(cat, st, Math.min(2, T + (X.lounge ? 1 : 0)), p => p.w <= (A.people > 3 || X.lounge ? 300 : 245) && p.w >= (small ? 130 : 170) && p.d <= 165 && fit(110)(p)), choose(cat, st, T, p => p.w <= 220 && p.d <= 110), choose('sofa', st, 0, p => p.w <= 190 && p.d <= 100)], A.access && X.open ? 'Opens into a main-floor bed.' : want ? 'Opens into a bed for guests.' : '', { need: 1 });
    if (s && !A.access) add(choose('rug', st, T, p => p.w >= 120 && p.w <= 300 && p.d >= 80 && (!A.pets.length || /flat|low|washable|outdoor/i.test(p.t))), A.pets.length ? 'Easy to clean with a pet.' : '', { need: 3 });
    add(choose('coffee', st, T, p => p.w <= 120), '', { need: 2 });
    addFirst([choose('tvbench', st, T, p => p.w >= 110 && p.w <= 185 && fit(130)(p)), choose('tvbench', st, 0, p => p.w <= 130)], '', { need: 2 });
    const chairs = (X.lounge || A.home === 'allday' ? 2 : 1) * (X.open || A.home === 'away' ? 0 : 1); for (let i = 0; i < chairs; i++) add(choose('armchair', st, T), i ? '' : 'One more seat when people come over.', { need: 3 });
    if (A.home !== 'away') add(choose('flamp', st, T), '', { need: 3 }); if (A.home === 'evenings') add(choose('tlamp', st, T), 'Softer light for evenings.', { need: 3 });
    add(choose('shelf', st, T, p => p.w >= (A.storage.includes('books') ? 75 : 35) && p.w <= 150), A.storage.includes('books') ? 'For your books.' : '', { need: A.storage.includes('books') ? 2 : 3 });
    if (A.storage.includes('toys') || A.kids) add(choose('kidstore', st, 0), 'Toys out of sight.', { need: 2 });
    const pets = (BYCAT.pet || []).filter(p => p.cur).sort((a, b) => b.p - a.p);
    if (A.pets.includes('dog')) add(pets.find(p => /bed|cushion|sofa/i.test(p.t) && !/cat/i.test(p.t)) || pets[0], 'A bed for the dog.', { need: 2 });
    if (A.pets.includes('cat')) add(pets.find(p => /cat|scratch|house|tunnel/i.test(p.t)) || pets[1] || pets[0], 'A spot for the cat.', { need: 2 });
    if (!dining) { const nd = opt ? Math.max(2, Math.min(8, A.hostN || (A.people > 1 ? 4 : 2))) : 2, t = addFirst([nd > 2 && choose('dtable', st, T, p => seats(p, true) >= nd && p.w <= 160 && p.d <= 95 && fit(120)(p)), nd > 2 && choose('dtable', st, 0, p => seats(p, true) >= Math.min(nd, 4) && p.w <= 130), choose('dtable', st, 0, p => p.w <= 100 && p.d <= 80)].filter(Boolean), opt ? (nd > 4 ? 'Opens up when people come over.' : nd > 2 ? 'A table for everyone, with room for two more.' : 'A small table for two.') : 'A small table, since there is no dining room.', { need: 2, seat: Math.min(nd, 4) }); if (t && !P(t).own) add(choose('dchair', st, 0), '', { qty: Math.max(2, Math.min(opt ? Math.max(nd > 2 ? 4 : 2, A.people) : 9, seats(P(t), false))), need: 2 }); }
  }
  if (dining) {
    cur = dining; const want = X.table === 'max' ? Math.max(6, A.hostN, X.conf ? A.meetN : 0) : Math.max(A.people + 1, 4, A.hostN ? Math.min(8, A.hostN) : 0), conf = X.conf && A.use.includes('office');
    const rank = p => { const s = seats(p, true); return (X.table === 'max' && !conf && !(p.mx > p.w) ? 9 : 0) + (s >= want ? (s - want) * 1.5 : (want - s) * 12) + Math.abs(Math.log(p.p / [160, 330, 600][T])) * 4 - styleScore(p, st); };
    const ok = (conf ? (BYCAT.conf || []).concat(BYCAT.dtable) : BYCAT.dtable).filter(p => p.cur && p.w >= 70 && seats(p, false) >= Math.min(A.people, 4)).sort((a, b) => rank(a) - rank(b));
    const ti = addFirst(ok.slice(0, 40), '', { need: 1, seat: opt ? Math.min(want, 8) : 0 });
    if (ti && !P(ti).own) {
      const t = P(ti), day = Math.min(seats(t, false), Math.max(4, A.people)), full = seats(t, true), peak = Math.max(A.hostN, A.meetN); ti.why = full > seats(t, false) ? `Seats ${seats(t, false)} on a normal day, ${full} opened up.` : `Seats ${full}.`;
      add(choose(conf ? 'cchair' : 'dchair', st, T), '', { qty: day, need: 1 });
      if (peak > day) { if (store) cur = store; add(choose('fchair', st, 0), `Extra seats for ${peak}${store ? ', kept in the ' + store.r.name.toLowerCase() : ''}.`, { qty: peak - day, need: 2 }); cur = dining; }
      if (peak > full) why.push(`The table opens to ${full} seats. ${peak - full} more sit on folding chairs in the living room.`);
    }
    if (X.more || A.hostN > 8 || !living) add(choose('cabinet', st, T, p => p.w <= 165 && p.d <= 50), A.hostN > 8 ? 'Holds the holiday dishes.' : '', { need: 3 });
  }
  const solo = BR.length === 1 && !living && !dining && ONE[key]; if (solo) { cur = BR[0]; kit[solo](); }
  else if (BR[0]) {
    cur = BR[0]; addFirst([choose('bed', st, T, p => p.w >= 135 && fit(60)(p) && (!A.storage.includes('bedding') || p.l > 0)), choose('bed', st, T, p => p.w >= 135 && fit(40)(p)), choose('bed', st, 0, fit(40))], A.storage.includes('bedding') ? 'Drawers underneath for spare bedding.' : '', { need: 1 });
    add(choose('night', st, T), '', { need: 2 }); if (A.adults > 1) add(choose('night', st, T), '', { need: 3 });
    addFirst([choose('dresser', st, T, fit(110)), choose('dresser', st, 0, p => p.w <= 85)], '', { need: 2 });
    if (X.lounge && !living) { add(choose('armchair', st, T, p => p.w < 90), '', { need: 3 }); add(choose('rug', st, T, p => p.w <= 200), '', { need: 3 }); }
    if (X.more || A.people > 2 || A.share) addFirst([choose('wardrobe', st, T, p => p.w >= 75 && p.w <= 155 && fit(60)(p)), opt && choose('wardrobe', st, T, p => p.w >= 60 && p.w <= 95), opt && choose('wardrobe', st, 0, p => p.w <= 82)].filter(Boolean), '', A.share ? 'Shared clothes storage.' : '', { need: 2 });
    if (opt && BR.length === 1) { if (A.desk) kit.office('A desk in the bedroom, since there is no spare room.'); if (A.baby) add(choose('crib', st, T), 'Beside the bed.', { need: 1 }); }
  }
  if (solo) purpose[BR[0].r.id] = solo; BR.slice(1).forEach((b, i) => { cur = b; kit[purpose[b.r.id]](); });
  if (opt) basics();
  offices.forEach(o => { cur = o; const n = clamp(Math.floor(o.r.w * o.r.h / 70000), 1, 4); if (A.meetN && A.use.includes('office')) { if (addFirst((BYCAT.conf || []).filter(p => p.cur).sort((a, b) => seats(b, false) - seats(a, false)), 'A table for meetings.', { need: 2 })) add(choose('cchair', st, T), '', { qty: A.meetN, need: 2 }); } for (let i = 0; i < n; i++) { if (add(choose('desk', st, T, p => p.w <= 145), i ? '' : 'Near the window for daylight.', { need: i ? 2 : 1 })) add(choose('ochair', st, T), '', { need: i ? 2 : 1 }); } add(choose('shelf', st, T, p => p.w <= 120), '', { need: 3 }); });
  const entry = rooms('foyer')[0] || rooms('hall')[0]; if (entry && (A.storage.includes('winter') || X.more || A.pets.includes('dog'))) { cur = entry; add(choose('shoe', st, 0, p => p.d <= 32 && p.w <= 110), 'Boots and leashes by the door.', { need: 2 }); }
  const bulky = A.storage.filter(x => ['seasonal', 'sports', 'stock', 'winter', 'bedding', 'toys'].includes(x)).length;
  if (store && (bulky || X.more)) {
    cur = store; const n = clamp(bulky + (X.more ? 2 : 0) + (A.storage.includes('stock') ? 1 : 0), 1, 6); for (let i = 0; i < n; i++) add(choose('bshelf', st, 0, p => p.w <= 175), i ? '' : 'Keeps boxes off the floor.', { need: i ? 3 : 2 });
    add((BYCAT.box || []).find(p => p.cur && /SAMLA/.test(p.n) && p.l >= 40) || choose('box', st, 0, p => p.l >= 30), 'Clear boxes, one set for each season.', { qty: opt && !rooms('storage')[0] ? 2 + bulky : 4 + n * 2, need: 2 });
  } else if (!store && bulky) { cur = BR[0] || living || offices[0] || dining; add(choose('box', st, 0, p => /under/i.test(p.t)) || choose('box', st, 0), 'Under-bed boxes, since there is no storage room.', { qty: 2 + bulky, need: 2 }); }
  [living || dining || offices[0], BR[0]].filter(Boolean).forEach((c, i) => { cur = c; add(choose('plant', st, 0, p => p.p >= 8 && p.p <= 45, i), '', { need: 3 }); add(choose('textile', st, 0, p => p.p >= 8 && p.p <= 40, i), '', { qty: 2, need: 3 }); });
  if (opt) { // what is left over: another room, or sell it
    const other = { armchair: ['pri', 'bed'], desk: ['bed'], dtable: ['balcony'], sofabed: ['bed'], guestbed: ['bed'], dresser: ['bed'], shelf: ['bed', 'hall'], night: ['bed'], cart: ['bed', 'utility', 'kitchen'], rack: ['bed'], kidstore: ['bed', 'living'], cabinet: ['living'], side: ['bed'], coffee: [], wardrobe: ['bed'], ochair: ['bed'], crib: [], bshelf: ['storage', 'utility'] };
    POOL.splice(0).forEach(o => {
      const c = P(o).cat, T2 = other[c]; if (!T2 && !drawn(P(o))) { cur = BR[0] || living; if (cur && okIn(cur.r.id, c)) { o.floor = cur.F.id; o.room = cur.r.id; o.moved = o.room !== o.from; o.why = o.moved ? jobFor('', P(o), cur.r) : ''; L.push(o); return; } }
      const twin = k => L.some(i => i.room === k && P(i).cat === c && c !== 'shelf' && c !== 'night'), keep0 = { floor: o.floor, room: o.room, x: o.x, y: o.y, rot: o.rot };
      const cand = (T2 || []).flatMap(t => t === 'bed' ? [...BR].reverse() : t === 'pri' ? BR.slice(0, 1) : rooms(t)).filter(z => z.r.id !== o.from && !skip.has(z.r.id) && okIn(z.r.id, c) && !twin(z.r.id) && !(P(o).glass && (A.baby || A.kids)));
      for (const z of cand) { cur = z; if (c === 'desk' && !A.desk) break; if (c === 'ochair' && !L.some(i => i.room === z.r.id && P(i).cat === 'desk' && !L.some(j => j.room === z.r.id && P(j).cat === 'ochair'))) continue; if (['guestbed', 'sofabed'].includes(c) && L.some(i => i.room === z.r.id && ['guestbed', 'sofabed', 'bed'].includes(P(i).cat))) continue; if (fits1(o)) { o.moved = true; o.why = jobFor(roleOf(z.r.id), P(o), z.r); L.push(o); return; } }
      Object.assign(o, keep0); o.st = 'resell'; o.why = P(o).glass ? 'Glass corners and a small child do not mix.' : { dtable: 'Too small for the household now.', desk: 'No room for a second desk.', guestbed: 'The room is needed for something else.', sofabed: 'The room is needed for something else.', ochair: 'One chair per desk is enough.' }[c] || 'No longer needed, and it has value to someone else.'; sold.push(o);
    });
  }
  const over = fitBudget(L, A.budget, st); if (over) why.push(`The essentials come to ${money(over)}, over your ${money(A.budget)} budget.`);
  const sl = totals(L).sleeps; if (BR.length && (BR.length > 1 || living) && sl < A.people) why.push(`This layout sleeps ${sl}. You have ${A.people}.`);
  if (A.access && !X.open) why.push('For step-free living, see Open and step-free.');
  S.items = keep; S.hosting = keepHost; return { key, style: st, items: L, why, purpose, sold };
}
function fitBudget(L, budget, st) {
  const tot = () => L.filter(i => !i.later).reduce((a, i) => a + price(i), 0); let g = 0;
  while (tot() > budget && g++ < 160) {
    let best = null, val = 0;
    L.forEach(it => {
      if (it.later || it.own) return; const p = P(it);
      (BYCAT[p.cat] || []).forEach(q => {
        if (!q.cur || q.p >= p.p) return;
        if (drawn(p) && (q.w > p.w + 4 || q.d > p.d + 4 || (q.mx || 0) > Math.max(p.mx || 0, p.w) + 4)) return;
        if (isTable(p) && seats(q, true) < seats(p, true) && tot() < budget * 1.6) return;
        if (p.cat === 'bed' && q.w < p.w - 25) return; if (p.cat === 'pet' && q.p < 8) return;
        const v = (p.p - q.p) * it.qty * (1 + styleScore(q, st) * .05); if (v > val) { val = v; best = [it, q]; }
      });
    });
    const by = n => L.filter(i => !i.later && !i.own && i.need === n).sort((a, b) => price(b) - price(a))[0], drop = by(3);
    if (best && (val > 40 || !drop)) { best[0].pid = best[1].id; continue; }
    const d = drop || by(2); if (d) { d.later = true; d.cut = true; continue; } break;
  }
  const t = tot(); return t > budget ? t : 0;
}

/* placement */
const ROT = { top: 0, right: 90, bottom: 180, left: 270 };
const TALL = new Set(['shelf', 'bshelf', 'wardrobe', 'rack', 'cabinet', 'shoe']);
function windowWall(F, r, w) { return (F.openings || []).some(o => { if (o.type !== 'window') return false; const hz = o.y1 === o.y2, inX = o.x1 >= r.x - 8 && o.x2 <= r.x + r.w + 8, inY = o.y1 >= r.y - 8 && o.y2 <= r.y + r.h + 8; return hz ? inX && ((w === 'top' && Math.abs(o.y1 - r.y) < 16) || (w === 'bottom' && Math.abs(o.y1 - r.y - r.h) < 16)) : inY && ((w === 'left' && Math.abs(o.x1 - r.x) < 16) || (w === 'right' && Math.abs(o.x1 - r.x - r.w) < 16)); }); }
function place(it, open) {
  const F = floorOf(it.floor), r = roomOf(F, it.room), p = P(it), s = size(p, false), an = ((S.space.anchors || {})[r.id] || {})[p.cat], gap = open ? 16 : 4, big = isTable(p);
  const others = S.items.filter(o => o !== it && o.floor === it.floor && o.x && drawn(P(o)) && P(o).cat !== 'rug' && !o.later);
  const zone = o => { const b = foot(o, { host: true, seats: true }); if (P(o).cat === 'desk') { const a = o.rot; if (a === 0) b.y1 += 58; if (a === 180) b.y0 -= 58; if (a === 90) b.x0 -= 58; if (a === 270) b.x1 += 58; } return b; };
  const ok = b0 => {
    if (b0.x0 < r.x + 2 || b0.y0 < r.y + 2 || b0.x1 > r.x + r.w - 2 || b0.y1 > r.y + r.h - 2) return false;
    if (p.cat === 'rug') return true;
    const b = p.cat === 'desk' ? zone(it) : b0;
    if (b.x0 < r.x || b.y0 < r.y || b.x1 > r.x + r.w || b.y1 > r.y + r.h) return false;
    if (others.some(o => hits({ x0: b.x0 - gap, y0: b.y0 - gap, x1: b.x1 + gap, y1: b.y1 + gap }, zone(o)))) return false;
    if ((F.fixtures || []).some(x => hits(b, box(x), 1))) return false;
    if (F.rooms.some(q => q !== r && q.type === 'closet' && hits(b, box(q), 1))) return false;
    return !(F.openings || []).some(o => { if (o.type === 'window' && !TALL.has(p.cat)) return false; const v = o.x1 === o.x2, n = o.type === 'window' ? 25 : o.type === 'slider' ? 60 : 76; return hits(b0, { x0: Math.min(o.x1, o.x2) - (v ? n : 2), x1: Math.max(o.x1, o.x2) + (v ? n : 2), y0: Math.min(o.y1, o.y2) - (v ? 2 : n), y1: Math.max(o.y1, o.y2) + (v ? 2 : n) }); });
  };
  const tryAt = (x, y, rot) => { it.x = Math.round(x); it.y = Math.round(y); it.rot = rot; return ok(big && r.type !== 'balcony' ? foot(it, { host: true, seats: true }) : foot(it, { host: false })); };
  const wall = (w, t) => { const q = ROT[w] % 180 !== 0, bw = q ? s.d : s.w, bd = q ? s.w : s.d; return w === 'top' ? [r.x + bw / 2 + (r.w - bw) * t, r.y + bd / 2 + 4] : w === 'bottom' ? [r.x + bw / 2 + (r.w - bw) * t, r.y + r.h - bd / 2 - 4] : w === 'left' ? [r.x + bw / 2 + 4, r.y + bd / 2 + (r.h - bd) * t] : [r.x + r.w - bw / 2 - 4, r.y + bd / 2 + (r.h - bd) * t]; };
  const seat = S.items.find(o => o !== it && o.room === it.room && o.x && /^sofa/.test(P(o).cat)), front = (o, k) => { const a = o.rot * Math.PI / 180; return [o.x - Math.sin(a) * k, o.y + Math.cos(a) * k]; };
  if (an) { const [x, y] = an.wall ? wall(an.wall, an.t) : [r.x + r.w * an.fx, r.y + r.h * an.fy]; if (tryAt(x, y, an.wall ? ROT[an.wall] : an.rot || 0)) return true; }
  if (p.cat === 'rug') { if (!seat) return false; const sd = size(P(seat)).d, turn = s.w >= s.d ? 0 : 90, dep = turn ? s.w : s.d; for (const t of [turn, 90 - turn]) for (const k of [.45, .3, .6, .15]) { const [x, y] = front(seat, sd / 2 + (t === turn ? dep : (turn ? s.d : s.w)) * k); if (tryAt(x, y, (seat.rot + t) % 360)) return true; } return false; }
  if (p.cat === 'coffee' && seat) for (const k of [38, 30, 50, 60]) { const [x, y] = front(seat, size(P(seat)).d / 2 + k + s.d / 2); if (tryAt(x, y, seat.rot)) return true; }
  if (p.cat === 'night') { const b = S.items.find(o => o !== it && o.room === it.room && o.x && ['bed', 'guestbed'].includes(P(o).cat)); if (b) { const a = b.rot * Math.PI / 180, bs = size(P(b)); for (const sg of [1, -1]) { const lx = sg * (bs.w / 2 + s.w / 2 + 6), ly = -bs.d / 2 + s.d / 2 + 2; if (tryAt(b.x + lx * Math.cos(a) - ly * Math.sin(a), b.y + lx * Math.sin(a) + ly * Math.cos(a), b.rot)) return true; } } }
  if (p.cat === 'tvbench' && seat) { const opp = { 0: 'bottom', 90: 'left', 180: 'top', 270: 'right' }[seat.rot], vert = opp === 'left' || opp === 'right', len = vert ? r.h : r.w, t0 = clamp(((vert ? seat.y - r.y : seat.x - r.x) - s.w / 2) / Math.max(1, len - s.w), 0, 1); for (const d of [0, -.12, .12, -.25, .25, -.4, .4, -.6, .6]) { const [x, y] = wall(opp, clamp(t0 + d, 0, 1)); if (tryAt(x, y, ROT[opp])) return true; } }
  if (big) { const first = (r.h > r.w) === (s.w >= s.d) ? 90 : 0; for (const rot of [first, 90 - first]) for (const [fx, fy] of [[.5, .5], [.5, .56], [.55, .55], [.5, .62], [.56, .62], [.6, .5], [.45, .6], [.6, .65], [.5, .4], [.6, .58], [.58, .7], [.35, .5], [.65, .5]]) if (tryAt(r.x + r.w * fx, r.y + r.h * fy, rot)) return true; if (r.type === 'living' || r.type === 'balcony') for (const rot of [first, 90 - first]) for (let fx = .1; fx < .95; fx += .04) for (let fy = .9; fy > .1; fy -= .04) if (tryAt(r.x + r.w * fx, r.y + r.h * fy, rot)) return true; return false; }
  if (p.cat === 'armchair' && seat) { const [cx, cy] = front(seat, size(P(seat)).d / 2 + 90), a = seat.rot * Math.PI / 180; for (const k of [140, 165, 190, 120]) for (const sg of [1, -1]) if (tryAt(cx + sg * k * Math.cos(a), cy + sg * k * Math.sin(a), (seat.rot + (sg > 0 ? 90 : 270)) % 360)) return true; }
  const score = w => (w === 'top' || w === 'bottom' ? r.w : r.h) + (p.cat === 'desk' && windowWall(F, r, w) ? 5000 : 0), ws = Object.keys(ROT).sort((a, b) => score(b) - score(a));
  const ts = ['flamp', 'shelf', 'rack', 'wardrobe', 'shoe', 'kidstore', 'pet', 'dresser', 'bshelf'].includes(p.cat) ? [0, 1, .1, .9, .2, .8, .35, .65, .5] : [.5, .4, .6, .3, .7, .2, .8, .1, .9, 0, 1];
  if (TALL.has(p.cat)) for (let t = .05; t < 1; t += .05) ts.push(t);
  for (const w of ws) for (const t of ts) { const [x, y] = wall(w, t); if (tryAt(x, y, ROT[w])) return true; }
  if (!TALL.has(p.cat) && !['bed', 'desk', 'dresser', 'tvbench'].includes(p.cat)) for (let gx = .1; gx < 1; gx += .1) for (let gy = .1; gy < 1; gy += .1) for (const rot of [0, 90]) if (tryAt(r.x + r.w * gx, r.y + r.h * gy, rot)) return true;
  it.x = it.y = 0; return false;
}
