/* Michelle's apartment: she moves into an empty apartment in 2027. For each year the visitor picks who lives there and anything else going on.
   Each room's look comes from those picks, the budget sets how complete the room is (three levels), and every combination was photographed ahead
   from its exact product list. Keep, adapt, add and resell come from comparing years. */
const MST = ['natural', 'modern', 'bold'];
const MP = {
  natural: { sofa: '00618506', coffee: '50319029', rug: '40625109', flat: '20470047', dogbed: '70570884', flamp: '60595677', cush: '90565443', throw: '00570934', curt: '10559672', t2: '90576719', t4: '00576709', t6: '70587498', chair: '50606624', arm: 's49306570', toy: '10620127', bed: '80395248', mat: '50481515', qbed: 's09574414', qmat: '70645002', bed1: '20585557', bed2: '40579211', night: '50219609', dresser: '60559293', ward: '10637076', desk: 's59416380', ochair: '00492205', lamp: '50601240', shelf: '20632021', crib: '50248541', cmat: '20593576', chest: '40627146', stock: 's79407054', box: 's69440761',
    tvbench: 's69566500', side: '50628819', art: '30623460', art2: '90601993', mirror: '90503775', basket: '00631881', vase: '10442045', bedlamp: '90539208', catbed: '90570883', monitor: '20362929', rchair: 's49306570', stool: '10602067', pendant: 's59505475', kjar: '50638583', drainer: '40176950', board: '30512810', runner: '20307481', kbowl: '40638362', spice: '30600576' },
  modern: { sofa: '40595942', coffee: '40104294', rug: '00426828', flat: '40456757', dogbed: '70570884', flamp: '70566679', cush: '50600330', throw: '20621598', curt: '70621336', t2: '90575507', t4: 's39590219', t6: '20600789', chair: '50544867', arm: 's69306569', toy: 's69480460', bed: '40571253', mat: '50481515', qbed: 's89406799', qmat: '70645002', bed1: '80564590', bed2: '80479771', night: '20569977', dresser: '40581520', ward: '40576137', desk: '00604161', ochair: '40611094', lamp: '10516786', shelf: '30574902', crib: '50494080', cmat: '20593576', chest: '20574243', stock: 's19619407', box: 's69440761',
    tvbench: '90569484', side: '00589090', art: '50554502', art2: '70602272', mirror: '50503777', basket: '00527078', vase: '50586409', bedlamp: '00323887', catbed: '80572118', monitor: '00588873', rchair: 's69306569', stool: '00621009', pendant: '10390956', kjar: 's59567109', drainer: '80461276', board: '90580033', runner: '50426835', kbowl: '30609157', spice: '90578346' },
  bold: { sofa: '50618537', coffee: '90597161', rug: '40571154', flat: '50560579', dogbed: '70570884', flamp: '70608542', cush: '10636307', throw: '40618142', curt: '40586023', t2: 's59578508', t4: 's39578509', t6: '20589777', chair: '90595124', arm: 's99625329', toy: 's89573241', bed: 's99607491', mat: '50481515', qbed: 's59614733', qmat: '70645002', bed1: '40585354', bed2: '90585356', night: '10574644', dresser: '60483241', ward: '90586803', desk: 's39590158', ochair: 's29590984', lamp: '70582716', shelf: '20520354', crib: '70589505', cmat: '20593576', chest: '60628244', stock: '20631663', box: 's69440761',
    tvbench: '10542747', side: '50606167', art: '20623446', art2: '90601974', mirror: '20617921', basket: '60637408', vase: '00607310', bedlamp: '20628019', catbed: '30635444', monitor: '50474770', rchair: 's99625329', stool: '80652431', pendant: 's39623328', kjar: '90227985', drainer: '20601350', board: '90611063', runner: '10615121', kbowl: '20615125', spice: '70601692' }
};
/* the same product in every style */
const MANY = { train: '20330066', plant: '10615244', plant2: '30637631', cattun: '30570881', catcush: '90623674', bowl: '40638833', playmat: '70564487', plush: '90373590', files: '10439694', kettle: '10612504', krail: 's79308172', cart: '30586783' };
/* role, quantity, budget level (1 essentials, 2 comfortable, 3 complete), reason */
const N = (role, qty, t, why) => ({ role, qty, t, need: t, why: why || '' });
const TIERS = ['', 'Essentials', 'Comfortable', 'Complete'];
const RECIPE = {
  liv: s => {
    const big = s[0] === 'B', host = s.includes('H'), kids = s.includes('K'), cat = s.includes('c'), dog = s.includes('d'), tab = host ? 't6' : big ? 't4' : 't2';
    return [N('sofa', 1, 1, 'Somewhere to sit on day one.'), N('coffee', 1, 1), N(tab, 1, 1, host ? 'Opens up to seat six for the holidays.' : big ? 'A table for four.' : 'A small table for meals.'), N('chair', host ? (big ? 6 : 4) : big ? 4 : 2, 1),
      ...(big && !kids ? [N('arm', 1, 1, 'A second seat for movie nights.')] : []), ...(kids ? [N('toy', 1, 1, 'Toys off the floor at the end of the day.')] : []),
      ...(cat ? [N('catbed', 1, 1, 'A cat house she can hide in.')] : []), ...(dog ? [N('dogbed', 1, 1, 'Her own spot, so she stays off the sofa.')] : []),
      N(dog ? 'flat' : 'rug', 1, 2, dog ? 'Flat-woven, so dog hair comes out with a vacuum.' : 'Warms up the bare floor.'), N('flamp', 1, 2, 'Light for the evenings.'), N('curt', 1, 2, 'Privacy and softer light.'), N('cush', 2, 2), N('tvbench', 1, 2, 'Media and storage in one.'), N('plant', 1, 2),
      ...(kids ? [N('playmat', 1, 2, 'A soft place to play.')] : []), ...(cat ? [N('cattun', 1, 2, 'Somewhere to play.')] : []),
      N('throw', 1, 3), N('art', 1, 3, 'Art over the sofa.'), N('side', 1, 3), N('basket', 1, 3, 'Blankets and remotes in one place.'), N('vase', 1, 3), N('plant2', 1, 3),
      ...(kids ? [N('plush', 1, 3), N('train', 1, 3)] : []), ...(cat ? [N('catcush', 1, 3)] : []), ...(dog ? [N('bowl', 1, 3)] : [])];
  },
  pri: s => s === 'S' ? [N('bed', 1, 1, 'A double bed to start.'), N('mat', 1, 1), N('bed1', 1, 1), N('night', 1, 1), N('dresser', 1, 2, 'Clothes storage beside the closet.'), N('bedlamp', 1, 2), N('art2', 1, 3), N('mirror', 1, 3), N('plant2', 1, 3)]
    : [N('qbed', 1, 1, 'A queen bed for two, with storage underneath.'), N('qmat', 1, 1), N('bed1', 1, 1), N('night', 2, 1, 'A nightstand on each side.'), N('dresser', 1, 2), N('ward', 1, 2, 'Closet space for two.'), N('bedlamp', 2, 2), N('art2', 1, 3), N('mirror', 1, 3), N('plant2', 1, 3)],
  bed2: {
    R: () => [N('bed', 1, 1, 'A furnished room for the roommate.'), N('mat', 1, 1), N('bed2', 1, 1), N('night', 1, 1), N('desk', 1, 2), N('ochair', 1, 2), N('ward', 1, 2, 'Their own wardrobe.'), N('lamp', 1, 3), N('art2', 1, 3), N('plant2', 1, 3)],
    O: () => [N('desk', 1, 1, 'A real desk for work.'), N('ochair', 1, 1, 'A chair she can sit in all day.'), N('lamp', 1, 1), N('shelf', 1, 2, 'Files and books off the floor.'), N('monitor', 1, 2), N('plant2', 1, 2), N('art2', 1, 3), N('files', 2, 3)],
    G: () => [N('bed', 1, 1, 'A bed for visiting family.'), N('mat', 1, 1), N('bed2', 1, 1), N('night', 1, 2), N('bedlamp', 1, 2), N('art2', 1, 3), N('mirror', 1, 3), N('plant2', 1, 3)],
    GO: () => [N('bed', 1, 1, 'A bed for guests.'), N('mat', 1, 1), N('bed2', 1, 1), N('desk', 1, 1, 'Work from home some days.'), N('ochair', 1, 1), N('night', 1, 2), N('lamp', 1, 2), N('shelf', 1, 2, 'Files and books stay with the desk.'), N('monitor', 1, 2), N('art2', 1, 3), N('plant2', 1, 3)],
    N: () => [N('crib', 1, 1, 'New, for safety.'), N('cmat', 1, 1), N('chest', 1, 1, 'Its top is the changing table.'), N('arm', 1, 2, 'Becomes the nursing chair.'), N('bedlamp', 1, 2, 'Soft light for night feeds.'), N('shelf', 1, 2, 'Nappies and books within reach.'), N('plush', 1, 3), N('art2', 1, 3), N('basket', 1, 3)],
    Pa: () => [N('bed', 1, 1, "Mom's bed."), N('mat', 1, 1), N('bed2', 1, 1), N('night', 1, 1, 'Easy to reach from bed.'), N('dresser', 1, 2, "Mom's own drawers."), N('bedlamp', 1, 2), N('art2', 1, 3), N('mirror', 1, 3), N('plant2', 1, 3)]
  },
  den: {
    Nook: () => [N('rchair', 1, 1, 'A reading corner.'), N('shelf', 1, 1, 'Books off the floor.'), N('dlamp', 1, 2), N('basket', 1, 2), N('plant', 1, 3), N('art2', 1, 3)],
    Of: () => [N('desk', 1, 1, 'A desk for work.'), N('ochair', 1, 1), N('lamp', 1, 1), N('shelf', 1, 2), N('monitor', 1, 2), N('rchair', 1, 2, 'The reading chair stays in the corner.'), N('plant', 1, 3), N('plant2', 1, 3), N('dlamp', 1, 3), N('art2', 1, 3), N('files', 2, 3)],
    St: () => [N('desk', 1, 1, 'A desk for classes.'), N('ochair', 1, 1), N('shelf', 1, 1, 'Books and notes.'), N('lamp', 1, 2), N('box', 4, 2), N('plant2', 1, 3), N('art2', 1, 3)],
    Biz: () => [N('desk', 1, 1, 'Packing and paperwork.'), N('ochair', 1, 1), N('stock', 1, 1, 'Shelves for stock.'), N('box', 6, 2, 'Keeps orders sorted.'), N('lamp', 1, 2), N('files', 2, 3), N('plant2', 1, 3)]
  },
  ent: { h1: () => [N('#40242653', 1, 1, 'Hooks for coats and bags.')], h2: () => [N('#40242653', 1, 1), N('#80624645', 1, 2, 'Shoes off the floor.')], h3: () => [N('#40242653', 1, 1), N('#80624645', 1, 2), N('#90503775', 1, 3, 'A last look before you leave.')] },
  kit: { K: () => [N('stool', 2, 1, 'Two seats at the counter for quick meals.'), N('drainer', 1, 1), N('board', 1, 1), N('kettle', 1, 1),
    N('cart', 1, 2, 'Extra storage on wheels.'), N('krail', 1, 2, 'Utensils off the counter.'), N('kjar', 2, 2, 'Dry food in sight.'), N('runner', 1, 2, 'Soft underfoot where you stand to cook.'),
    N('pendant', 2, 3, 'Light over the counter.'), N('plant2', 1, 3), N('kbowl', 1, 3), N('spice', 1, 3)] },
  ba2: { v: () => [N('#40307866', 1, 2, 'Towels and toiletries.')] },
  bal: { o: () => [N('#s19579883', 1, 1, 'Coffee outside in the summer.')], g: () => [N('#10615244', 3, 1, 'A small balcony garden.'), N('#50495391', 1, 1)], og: () => [N('#s19579883', 1, 1), N('#10615244', 3, 1), N('#50495391', 1, 1)] }
};
const BIG = ['liv', 'pri', 'bed2', 'den', 'kit'];
const WHO = [['alone', 'Living alone', 'Just Michelle.'], ['roommate', 'With a roommate', 'Splitting the rent. The second bedroom is theirs.'], ['partner', 'With a partner', 'Two people, a bigger table and a queen bed.'], ['baby', 'Partner and a baby', 'The second bedroom becomes a nursery.'], ['parent', 'Partner and a parent', 'Her mom gets the second bedroom.']];
const EXTRA = [['wfh', 'Working from home'], ['cat', 'A cat'], ['dog', 'A dog'], ['host', 'Hosting big dinners'], ['guests', 'Family stays over'], ['business', 'A side business'], ['study', 'Studying'], ['garden', 'A balcony garden']];
/* Michelle's story: the path that shows the most (used as her default and by the guided tour) */
const MDEF = [{ who: 'alone', ex: ['wfh', 'garden'] }, { who: 'partner', ex: ['wfh', 'cat', 'host', 'guests', 'garden'] }, { who: 'baby', ex: ['wfh', 'cat', 'host', 'garden'] }], MBUD = [3300, 4000, 2500];
const isM = () => demoOf() === DEMO2;
const mPick = i => { const p = (S.mpick || {})[i]; return p && p.who ? p : MDEF[i]; };
const mOpt = i => { const p = mPick(i), w = WHO.find(x => x[0] === p.who); return { k: p.who, t: w[1] + (p.ex.length ? ', ' + p.ex.map(e => low(EXTRA.find(x => x[0] === e)[1])).join(', ') : ''), d: w[2] }; };
const mSc = p => [...({ alone: ['first'], roommate: ['roommate'], partner: ['partner'], baby: ['partner', 'baby'], parent: ['partner', 'parent'] }[p.who]), ...p.ex.map(e => ({ dog: 'pet' }[e] || e))];
function mSync() { for (let i = 0; i < 3; i++) { const p = mPick(i); S.mpick = { ...(S.mpick || {}), [i]: { who: p.who, ex: [...p.ex] } }; S.stages[i].sc = mSc(p); } }
function mWho(i, k) { mSync(); S.mpick[i].who = k; mSync(); S.plans = []; S.letterDone = false; keepY(pFutures); }
function mEx(i, k) { mSync(); const L = S.mpick[i].ex; S.mpick[i].ex = L.includes(k) ? L.filter(x => x !== k) : [...L.filter(x => !(k === 'cat' && x === 'dog') && !(k === 'dog' && x === 'cat')), k]; mSync(); S.plans = []; S.letterDone = false; keepY(pFutures); }
/* which version of each room a year's picks lead to */
function mRooms(i, t) {
  const p = mPick(i), h = k => p.ex.includes(k), two = p.who !== 'alone' && p.who !== 'roommate';
  const bed2 = p.who === 'baby' ? 'N' : p.who === 'parent' ? 'Pa' : p.who === 'roommate' ? 'R' : h('wfh') && h('guests') ? 'GO' : h('wfh') ? 'O' : 'G';
  const den = h('business') ? 'Biz' : h('wfh') && !['O', 'GO'].includes(bed2) ? 'Of' : h('study') ? 'St' : 'Nook';
  const bal = (two || h('host') ? 'o' : '') + (h('garden') ? 'g' : '');
  return { liv: (two ? 'B' : 'S') + (h('host') ? 'H' : '') + (p.who === 'baby' ? 'K' : '') + (h('cat') ? 'c' : h('dog') ? 'd' : ''), pri: two ? 'B' : 'S', bed2, den, ent: 'h' + t, kit: 'K', ba2: t > 1 ? 'v' : 0, bal: bal || 0 };
}
const mRecipe = (room, s) => !s ? [] : typeof RECIPE[room] === 'function' ? RECIPE[room](s) : (RECIPE[room][s] || (() => []))();
const mTier = i => (S.plans[i] || {}).tier || 1;
const mState = (i, room) => mRooms(i, mTier(i))[room];
/* the photo for a room: empty, a small room (one photo for every style) or a big room at a budget level in a style */
const mLook = (room, state, st, t) => { const k = !state ? 'm2e-' + room : BIG.includes(room) ? `m3-${room}-${state}-${t || 1}-${st}` : `m3-${room}-${state}`; return (window.LOOKITEMS || {})[k] ? k : null; };
const mPid = (role, st) => role[0] === '#' ? role.slice(1) : role === 'dlamp' ? MP[st].flamp : MANY[role] || MP[st][role];
function mEntries(i, t) { const R = mRooms(i, t), o = []; Object.keys(R).forEach(room => mRecipe(room, R[room]).filter(e => e.t <= t).forEach(e => o.push({ ...e, room }))); return o; }
/* fixed spots on the floor plan, matching the photos (cm; one entry per unit) */
const Q = (x, y, rot) => ({ x, y, rot });
const MPOS = {
  pri: { bed: [Q(167, 748, 180)], qbed: [Q(167, 741, 180)], night: [Q(60, 822, 180), Q(282, 822, 180)], dresser: [Q(307, 660, 90)], ward: [Q(200, 542, 0)] },
  bed2: { bed: [Q(1161, 606, 90)], night: [Q(1237, 712, 90)], desk: [Q(1105, 818, 180)], shelf: [Q(984, 620, 270)], 'N:shelf': [Q(984, 700, 270)], crib: [Q(1193, 610, 90)], chest: [Q(1105, 822, 180)], dresser: [Q(1105, 822, 180)], arm: [Q(1000, 580, 90)], ward: [Q(984, 640, 270)] },
  den: { desk: [Q(110, 300, 180)], shelf: [Q(296, 143, 0)], stock: [Q(280, 150, 0)], rchair: [Q(110, 270, 180)], 'Of:rchair': [Q(290, 280, 180)] },
  ent: { '#80624645': [Q(366, 118, 90)] }, kit: { stool: [Q(570, 350, 270), Q(570, 420, 270)], runner: [Q(600, 390, 90)] },
  liv: { sofa: [Q(782, 536, 0)], flamp: [Q(905, 512, 0)], coffee: [Q(782, 643, 0)], rug: [Q(782, 650, 0)], flat: [Q(782, 650, 0)], arm: [Q(902, 690, 90)], side: [Q(905, 572, 0)], tvbench: [Q(367, 690, 270)], t2: [Q(560, 700, 0)], t4: [Q(560, 700, 0)], t6: [Q(560, 700, 0)], toy: [Q(430, 800, 0)], dogbed: [Q(916, 768, 90)], catbed: [Q(916, 768, 90)], cattun: [Q(760, 790, 0)], catcush: [Q(850, 800, 0)] }
};
const SOLD = { bed: 'The room has a new job.', mat: 'Goes with the bed.', bed2: 'Goes with the bed.', desk: 'The room has a new job.', ochair: 'The room has a new job.', shelf: 'The room has a new job.', lamp: 'The room has a new job.', night: 'No longer needed.', chair: 'No longer needed.', arm: 'No longer needed.', catbed: 'No longer needed.', dogbed: 'No longer needed.' };
function planAt(i, t, st, prev0) {
  const used = new Set(), U = [], F = S.space.floors[0], RS = mRooms(i, t);
  const one = (x, q, f) => x.role !== 'box' && x.role !== 'files' && q > 1 ? Array.from({ length: q }, (_, n) => f(n)) : [f(-1)], base = u => u.split('#')[0];
  const prev = prev0.flatMap(x => one(x, x.qty, n => n < 0 ? x : { ...x, qty: 1, uid: x.uid + '#' + n }));
  const ents = mEntries(i, t).filter(e => !S.skip.includes(e.room)).flatMap(e => one(e, e.qty, n => n < 0 ? { ...e, n: 0 } : { ...e, qty: 1, why: n ? '' : e.why, n }));
  ents.forEach(e => { e.pid = mPid(e.role, st); e.old = prev.find(x => x.pid === e.pid && x.role === e.role && !used.has(x.uid) && x.room === e.room); if (e.old) used.add(e.old.uid); });
  // a piece the visitor swapped earlier carries forward in its place
  ents.forEach(e => { if (!e.old) { e.old = prev.find(x => x.role === e.role && x.pid !== e.pid && !used.has(x.uid) && x.room === e.room && !ents.some(f => f.pid === x.pid && f.room === x.room)); if (e.old) { used.add(e.old.uid); e.pid = e.old.pid; } } });
  ents.forEach(e => { if (!e.old) { e.old = prev.find(x => x.pid === e.pid && !used.has(x.uid)); if (e.old) used.add(e.old.uid); } });
  ents.sort((a, b) => (b.old && b.old.room === b.room) - (a.old && a.old.room === a.room));
  ents.forEach(e => {
    const pid = e.pid, p = BYID[pid]; if (!p) return; const old = e.old, moved = old && old.room !== e.room;
    const it = { uid: old ? base(old.uid) : uid(), pid, floor: F.id, room: e.room, x: 0, y: 0, rot: 0, qty: e.qty || 1, need: e.need || 1, why: e.why || '', later: false, role: e.role || '', tier: e.t };
    if (old) { it.own = true; it.from = old.room; it.moved = moved; it.why = moved ? (e.why || jobFor('', p, (roomAny(e.room) || { r: { name: '' } }).r)) : ''; }
    it.st = !old ? 'add' : moved ? 'adapt' : 'keep';
    const R = MPOS[e.room] || {}, fix = (R[RS[e.room] + ':' + e.role] || R[e.role] || [])[e.n];
    if (drawn(p) && fix) Object.assign(it, fix); else if (drawn(p)) { if (old && !moved && old.x) Object.assign(it, { x: old.x, y: old.y, rot: old.rot || 0 }); else { S.items = U; place(it); } if (old && U.some(y => y.uid === it.uid)) it.uid = uid(); }
    U.push(it);
  });
  const L = [], G = {}; U.forEach(x => { if (drawn(P(x))) return L.push(x); const k = [x.pid, x.room, x.st, x.own ? (x.from || '') : 'new'].join('|'); if (G[k]) { G[k].qty += x.qty; if (!G[k].why) G[k].why = x.why; } else L.push(G[k] = x); });
  const gone = {}; prev.filter(x => !used.has(x.uid)).forEach(x => { const b = base(x.uid); if (gone[b]) gone[b].qty += x.qty; else gone[b] = { ...x, uid: b }; });
  const sold = Object.values(gone).map(x => ({ ...x, own: true, st: 'resell', why: x.role === 't2' || x.role === 't4' ? 'The bigger table replaces it.' : x.role === 'flat' ? 'No dog now, so the rug can go.' : SOLD[x.role] || 'No longer needed.' }));
  return { L, sold, spend: L.filter(x => !x.own).reduce((a, x) => a + price(x), 0) };
}
function planMichelle(i) {
  const st = MST.includes(S.answers.style) ? S.answers.style : (S.answers.style = 'natural'), keep = S.items, host = S.hosting; S.hosting = false;
  const prev = i ? S.plans[i - 1].items.filter(x => !x.later) : [], t0 = i ? S.plans[i - 1].tier : 1, A = answersFor(S.stages[i]);
  // the most complete level the budget covers; never below what is already owned
  let t = 3, r = planAt(i, 3, st, prev); while (t > t0 && r.spend > A.budget) { t--; r = planAt(i, t, st, prev); }
  const L = r.L, notes = [], tot = () => L.filter(x => !x.own && !x.later).reduce((a, x) => a + price(x), 0);
  if (tot() > A.budget) for (const n of [3, 2]) { const G = L.filter(x => !x.own && x.need === n).sort((a, b) => price(b) - price(a)); for (const x of G) { if (tot() <= A.budget) break; x.later = true; x.cut = true; } }
  if (tot() > A.budget) notes.push(`The essentials come to ${money(tot())}, over your ${money(A.budget)} budget.`);
  if (t < 3) { const up = planAt(i, t + 1, st, prev); notes.push(`About ${money(up.spend)} would cover the ${TIERS[t + 1].toLowerCase()} level, with more pieces in every room.`); }
  const R = mRooms(i, t);
  S.items = keep; S.hosting = host; return { items: L, sold: r.sold, tier: t, purpose: { bed2: { R: 'roommate', O: 'office', G: 'guest', GO: 'officeguest', N: 'nursery', Pa: 'guest' }[R.bed2], den: R.den === 'Nook' ? 'lounge' : 'office' }, why: notes, budget: A.budget, people: A.people };
}
/* exact difference between a photo and the list */
function mDiff(room, k) { const want = new Set(window.LOOKITEMS[k] || []), L = S.items.filter(x => x.room === room), now = new Set(L.filter(x => !x.later).map(x => x.pid)), lat = new Set(L.filter(x => x.later).map(x => x.pid)), nm = id => `${BYID[id].n} ${low(BYID[id].t)}`; return { later: [...want].filter(x => !now.has(x) && lat.has(x)).map(nm), extra: [...want].filter(x => !now.has(x) && !lat.has(x)).map(nm), missing: [...now].filter(x => !want.has(x)).map(nm) }; }
