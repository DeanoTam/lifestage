/* LifeStage over time: life changes -> a plan per year -> keep / adapt / add / resell. */
const SCEN = {
  first: ['Living on my own', 'Affordable, space-saving basics'], partner: ['A partner moves in', 'Two people, shared storage'], roommate: ['Sharing with a roommate', 'A private room for each person'],
  wfh: ['Working from home', 'A proper desk'], study: ['Studying', 'A desk and shelves'], business: ['A side business', 'A desk and room for stock'],
  baby: ['A baby', 'A nursery and safer furniture'], kids: ['Kids growing up', 'Bed, desk and toy storage'], pet: ['A dog', 'Easy-clean, a spot to sleep'],
  host: ['Hosting big dinners', 'A table that opens up'], cat: ['A cat', 'A cat house and somewhere to play'], garden: ['A balcony garden', 'Plants and a rug outside'], guests: ['Family staying over', 'A bed for guests'], parent: ['A parent moves in', 'Their own bed, clear paths'], save: ['Saving money', 'Reuse first, spend less']
};
const CLASH = { first: ['partner', 'roommate', 'parent'], partner: ['first'], roommate: ['first'], parent: ['first'] };
const stageTitle = sc => { const h = k => sc.includes(k); return h('baby') || h('kids') || h('parent') || (h('partner') && h('business')) ? 'Flexible household' : h('partner') || h('roommate') ? 'Shared living' : h('business') ? 'Home and business' : h('first') ? 'First apartment' : h('wfh') || h('study') ? 'Work and home' : 'Everyday living'; };
const STAGE0 = () => [{ y: 2027, sc: ['first'], budget: 1500 }, { y: 2030, sc: ['partner', 'wfh'], budget: 2500 }, { y: 2033, sc: ['partner', 'wfh', 'guests'], budget: 2000 }];
const SELLBACK = .3;

function answersFor(st) {
  const A = { use: ['live'], adults: 1, kids: 0, shared: false, pets: [], home: 'evenings', storage: ['winter'], sit: {}, notes: '', style: S.answers.style, budget: st.budget }, h = k => st.sc.includes(k), base = (demoOf() || {}).base;
  if (base) A.storage = [...base.storage];
  if (h('partner')) A.adults++; if (h('roommate')) { A.adults++; A.shared = true; } if (h('parent')) A.adults++;
  if (h('wfh')) { A.home = 'hybrid'; A.sit.wfhdays = 3; A.use.push('wfh'); } if (h('business')) A.storage.push('stock'); if (h('study')) A.storage.push('books');
  if (h('kids')) A.kids = 1; if (h('kids') || h('baby')) A.storage.push('toys'); if (h('pet')) A.pets.push('dog'); if (h('host')) { A.sit.hostbig = 10; A.use.push('host'); } if (h('guests') || h('parent')) A.sit.guests = 14;
  if (h('save')) A.budget = Math.round(st.budget * .6 / 50) * 50;
  return Object.assign(A, { heard: [], hostN: +A.sit.hostbig || 0, guests: A.sit.guests != null, wfh: h('wfh'), desk: h('wfh') || h('study') || h('business'), business: h('business'), baby: h('baby'), parent: h('parent'), grow: h('baby'), access: h('parent'), meetN: 0, people: A.adults + A.kids, rent: false, share: A.adults > 1, tier: A.budget < 3000 ? 0 : A.budget < 8000 ? 1 : 2 });
}
function futureX(A, own) {
  const B2 = bedsBySize(), den = B2.some(b => b.r.den), bed = B2[1] && (own || []).some(o => o.room === B2[1].r.id && ['guestbed', 'bed'].includes(P(o).cat));
  return {
    table: A.hostN >= 8 ? 'max' : '', open: A.access, sofa: () => A.guests && (bedsBySize().length < 2 || A.hostN >= 8) ? 'sofabed' : 'sofa',
    spare: () => {
      const busy = A.baby ? 'nursery' : A.kids ? 'kids' : A.parent ? 'guest' : A.shared ? 'roommate' : '';
      if (busy) { const third = A.desk && A.guests ? 'officeguest' : A.desk ? 'office' : A.kids && A.baby ? 'kids' : A.guests ? 'guest' : 'lounge'; return den || !['nursery', 'kids'].includes(busy) ? [busy, third] : [third, busy]; }
      return [A.guests && A.desk ? (den ? 'officeguest' : 'guest') : A.desk && !A.guests ? (bed && den ? 'officeguest' : 'office') : 'guest', A.business ? 'store' : A.desk ? (den && !A.share && !A.guests ? 'lounge' : 'office') : 'lounge'];
    }
  };
}
/* what may stay in a spare room, by what the room becomes */
const ALWAYS = ['rug', 'flamp', 'tlamp', 'plant', 'textile', 'night', 'shelf', 'picture', 'mirrorw', 'box', 'curtain', 'bedding', 'cart', 'rack', 'dresser'];
const ALLOW = {
  guest: [...ALWAYS, 'guestbed', 'sofabed', 'bed', 'wardrobe', 'desk', 'armchair'], officeguest: [...ALWAYS, 'guestbed', 'sofabed', 'bed', 'desk', 'ochair', 'cabinet'], office: [...ALWAYS, 'desk', 'ochair', 'cabinet', 'sofabed'],
  nursery: [...ALWAYS.filter(x => x !== 'rack'), 'crib', 'kidstore', 'armchair', 'wardrobe'], kids: [...ALWAYS, 'kidbed', 'guestbed', 'kidstore', 'desk', 'wardrobe'], roommate: [...ALWAYS, 'bed', 'guestbed', 'desk', 'wardrobe', 'ochair'],
  lounge: [...ALWAYS, 'sofabed', 'guestbed', 'armchair', 'desk', 'ochair', 'cabinet', 'wardrobe', 'side'], store: [...ALWAYS, 'wardrobe', 'cabinet', 'bshelf', 'desk', 'ochair'], main: [...ALWAYS, 'bed', 'wardrobe', 'armchair', 'desk', 'ochair', 'crib', 'cabinet', 'bench']
};
const TAKES = { sofa: ['sofa', 'sofabed'], sofabed: ['sofabed', 'sofa'], guestbed: ['guestbed', 'sofabed', 'kidbed'], kidbed: ['kidbed', 'guestbed'], night: ['night', 'side'], kidstore: ['kidstore', 'cart', 'shelf'], rack: ['rack'], wardrobe: ['wardrobe', 'rack'] };
/* can owned piece q do the job of p? */
function serves(q, p, c) {
  const L = p.cat === 'bed' && p.w < 150 ? ['bed', 'guestbed', 'kidbed'] : TAKES[p.cat] || [p.cat]; if (!L.includes(q.cat)) return false;
  if (p.cat === 'bed' && p.w >= 150 && q.w < 135) return false;
  if (isTable(p)) return seats(q, true) >= (c.need || 1);
  if (p.cat === 'wardrobe' && q.cat === 'rack' && q.w < 80) return false;
  return true;
}
const JOB = { nursery: { armchair: 'Becomes the nursing chair.', dresser: 'Its top becomes the changing table.', cart: 'Holds diapers and wipes by the crib.', shelf: 'Books and baskets, anchored to the wall.', night: 'Beside the nursing chair.' }, kids: { guestbed: "Becomes a child's bed.", cart: 'Toy storage on wheels.', shelf: 'Toys and books, anchored to the wall.' }, office: { shelf: 'Files and supplies.', armchair: 'A seat for calls and reading.', cart: 'Printer and supplies.' }, officeguest: { sofabed: 'A sofa on work days, a bed for guests.', guestbed: 'Makes the office a guest room too.' }, roommate: { guestbed: 'Their bed, so there is no need for a new one.' }, main: { armchair: 'A quiet seat by the window.', rack: 'Overflow for a shared closet.' }, balcony: { dtable: 'Moves outside for coffee in the summer.' }, lounge: {}, guest: { sofabed: 'A bed for guests.', armchair: 'A seat for guests.' }, store: {} };
const jobFor = (role, p, room) => (JOB[role] || {})[p.cat] || `Moves to ${/\d$/.test(room.name) ? '' : 'the '}${low(room.name)}${room.name === 'Living' ? ' room' : ''}.`;
const CARE = {
  shelf: ['baby', 'kids', 'Anchor it to the wall.'], sofa: ['baby', 'pet', 'Add a washable throw.'], dresser: ['baby', 'kids', 'Anchor it to the wall.'], tvbench: ['baby', '', 'Add drawer locks.']
};

/* one year's plan, starting from what the customer already owns */
function planYear(i) {
  if (isM()) return planMichelle(i);
  const st = S.stages[i], A = answersFor(st), prev = i ? S.plans[i - 1] : null, sp = S.space;
  const own = (prev ? prev.items.filter(x => !x.later) : copy(sp.existing || [])).map(x => ({ ...copy(x), uid: x.uid || uid(), own: true, why: '', later: false, cut: false, claim: false, moved: false, role0: prev ? (prev.purpose[x.room] || '') : ((sp.purpose0 || {})[x.room] || ''), from: x.room }));
  const d = makeDesign('future', S.answers.style, { A, own, first: !i });
  d.items.forEach(x => {
    const r = (roomAny(x.room) || { r: { name: '', type: '' } }).r;
    if (!x.own) x.st = 'add';
    else if (x.moved) x.st = 'adapt';
    else { const c = r.type === 'bath' ? null : CARE[P(x).cat]; if (c && c.slice(0, 2).some(k => k && st.sc.includes(k) && !(i && S.stages[i - 1].sc.includes(k)))) { x.st = 'adapt'; x.why = c[2]; } else x.st = 'keep'; }
    delete x.claim;
  });
  const there = (...k) => d.items.some(x => !x.later && k.includes(P(x).cat)), cutk = (...k) => d.items.some(x => x.later && k.includes(P(x).cat)), why = [...d.why], gap = (need, name, ...k) => { if (need && !there(...k)) why.push(cutk(...k) ? `A ${name} does not fit this budget, so it is saved for later.` : `There is no free space for a ${name} yet. Move or resell something first.`); };
  gap(A.baby, 'crib', 'crib'); gap(A.desk, 'desk', 'desk'); gap(A.guests, 'guest bed', 'guestbed', 'sofabed', 'kidbed'); const tb = d.items.find(x => P(x).cat === 'dtable' && !x.later && (roomAny(x.room) || { r: {} }).r.type !== 'balcony'); if (tb && seats(P(tb), true) < Math.min(A.people, 6)) why.push(`The table seats ${seats(P(tb), true)}. A bigger one does not fit this space or budget.`);
  return { items: d.items, sold: d.sold, purpose: d.purpose, why: [...new Set(why)], budget: A.budget, people: A.people };
}
function buildPlans(from = 0) { for (let i = from; i < S.stages.length; i++) S.plans[i] = planYear(i); useYear(S.yi); }
function useYear(i) { S.yi = clamp(i, 0, S.stages.length - 1); const p = S.plans[S.yi]; S.items = p.items; S.purpose = p.purpose; S.why = p.why; S.answers.budget = p.budget; S.answers.adults = p.people; S.answers.kids = 0; S.sel = null; S.undo = []; S.redo = []; S.hosting = false; }
/* a change by hand in one year reshapes the years after it */
function later_(i = S.yi) { S.plans[i].items = S.items; if (i < S.stages.length - 1) { for (let k = i + 1; k < S.stages.length; k++) S.plans[k] = planYear(k); } }
const credit = x => BYID[x.pid] && !BYID[x.pid].own && (drawn(BYID[x.pid]) || ['ochair', 'dchair', 'fchair', 'cchair'].includes(BYID[x.pid].cat)) && BYID[x.pid].cat !== 'flamp' ? Math.round(BYID[x.pid].p * (x.qty || 1) * SELLBACK) : 0;
function costs(i) { const p = S.plans[i], add = p.items.filter(x => !x.own && !x.later), spend = add.reduce((a, x) => a + price(x), 0), back = p.sold.reduce((a, x) => a + credit(x), 0); return { spend, back, net: spend - back, later: p.items.filter(x => x.later).reduce((a, x) => a + price(x), 0), n: k => k === 'resell' ? p.sold.length : p.items.filter(x => x.st === k && !x.later).length, budget: p.budget }; }
const allCosts = () => S.plans.map((_, i) => costs(i)).reduce((a, c) => ({ spend: a.spend + c.spend, back: a.back + c.back, net: a.net + c.net }), { spend: 0, back: 0, net: 0 });

/* the letter: a story from the choices made, different wording on each rewrite */
function letterText() {
  const n = !S.name || S.name === 'Me' ? 'me' : S.name.trim(), k = S.letterSeed || 0, P1 = S.plans, sc = S.stages.map(s => s.sc), yrs = S.stages.map(s => s.y), T = allCosts(), v = (...a) => a[k % a.length], h = (i, x) => sc[i].includes(x);
  const kept = P1[0].items.filter(x => P1.every(p => p.items.some(y => y.uid === x.uid && !y.later && y.room === x.room)) && drawn(P(x)) && P(x).cat !== 'rug'), moved = P1.slice(1).flatMap((p, i) => p.items.filter(x => x.st === 'adapt' && x.moved).map(x => ({ x, i: i + 1 }))).sort((a, b) => /^Becomes/.test(b.x.why) - /^Becomes/.test(a.x.why)), nm = x => P(x).own ? 'the ' + low(P(x).n) : `the ${P(x).n} ${low(P(x).t)}`;
  const open = v(`I'm writing from ${yrs[2]}, ${demoOf() === DEMO2 ? 'at the table in the apartment' : 'in the same home'} you moved into in ${yrs[0]}.`, `It's ${yrs[2]} and I'm still in the place you were unpacking in ${yrs[0]}.`);
  const y1 = h(0, 'roommate') ? v(`You moved in with a roommate to split the rent. The apartment was empty, and the first plan came to ${money(costs(0).net)}.`, `You and a roommate split the rent, and you furnished an empty apartment for ${money(costs(0).net)}.`) : h(0, 'first') ? v(`You were on your own then, counting every dollar, and you were right to buy only what you needed. The first plan came to ${money(costs(0).net)}.`, `That first year you spent ${money(costs(0).net)} and made do with what you already had. It was enough.`) : `The first plan came to ${money(costs(0).net)}, and it got you started.`;
  const nur = i => { const id = Object.keys(P1[i].purpose).find(k => P1[i].purpose[k] === 'nursery'), q = id && roomAny(id); return q ? `${/2$/.test(q.r.name) ? 'the second bedroom' : (/\d$/.test(q.r.name) ? '' : 'the ') + low(q.r.name)} became the nursery` : 'the crib went in beside the bed'; };
  const line = i => { const s = []; const y = yrs[i];
    if (h(i, 'partner') && h(i - 1, 'roommate')) s.push(`The roommate moved out in ${y}, and the second bedroom became ours to use.`);
    if (h(i, 'partner') && !h(i - 1, 'partner')) s.push(v(`By ${y} there were two of us. Half the closet went overnight, and the shared storage saved a lot of arguments.`, `In ${y} we moved in together. Making room for someone else's things was easier than I expected.`));
    if (h(i, 'roommate') && !h(i - 1, 'roommate')) s.push(`In ${y} a roommate took the second bedroom, and having two proper rooms kept us friends.`);
    if (h(i, 'wfh') && !h(i - 1, 'wfh')) s.push(v(`Work came home too, so a real desk went in.`, `We both started working from home some days, and the desk by the wall earned its keep.`));
    if (h(i, 'study') && !h(i - 1, 'study')) s.push('I went back to studying, and the desk finally had a purpose.');
    if (h(i, 'business') && !h(i - 1, 'business')) s.push('The side business started on one shelf and stayed organized because it had a place.');
    if (h(i, 'baby') && !h(i - 1, 'baby')) s.push(v(`Then the baby came in ${y}, and ${nur(i)}.`, `The baby arrived, and ${nur(i)}. You would not believe how small the socks are.`));
    if (h(i, 'kids') && !h(i - 1, 'kids')) s.push(`By ${y} there was homework at the table and toys in every basket.`);
    if (h(i, 'pet') && !h(i - 1, 'pet')) s.push(`We got the dog in ${y}. Choosing a rug that washes was the best decision we made.`);
    if (h(i, 'cat') && !h(i - 1, 'cat')) s.push(v(`The cat arrived in ${y} and claimed the house by the window on day one.`, `In ${y} we adopted a cat. She ignores the expensive toys and loves the tunnel.`));
    if (h(i, 'garden') && !h(i - 1, 'garden')) s.push('The balcony turned into a small garden, and we eat breakfast out there all summer.');
    if (h(i, 'host') && !h(i - 1, 'host')) s.push('Everyone comes to us for the holidays now, because the table opens up.');
    if (h(i, 'guests') && !h(i - 1, 'guests')) s.push('When family stays over there is a proper bed for them.');
    if (h(i, 'parent') && !h(i - 1, 'parent')) s.push('Mom lives with us now, with her own bed and a clear path to it.');
    if (!s.length) s.push(`${y} didn't change much, and that was nice too.`); return s.join(' '); };
  const keep = kept.length ? v(`Some of what you ${demoOf() === DEMO2 ? 'bought that first year' : 'started with'} is still here. ${cap(nm(kept[0]))}${kept[1] ? ` and ${nm(kept[1])}` : ''} never left.`, `${cap(nm(kept[0]))} made it through all of it${kept[1] ? `, and so did ${nm(kept[1])}` : ''}.`) : '';
  const past = s => s.replace(/^Becomes/, 'became').replace(/^Moves/, 'moved').replace(/^Makes/, 'made').replace(/^Holds/, 'now holds').replace(/^(A|Beside|Their|Toy|Files|Books|Overflow|Printer) /, m => 'is now ' + m.toLowerCase()), mv = moved.length ? `${cap(nm(moved[0].x))} ${past(moved[0].x.why)}` : '';
  const cash = `Across the three plans we spent about ${money(T.spend)}${T.back ? `, and selling back what we outgrew returned around ${money(T.back)}` : ''}.`;
  const close = v(`You couldn't have known any of this. You just left room for it.`, `You didn't need to know how it would turn out. You only needed a home that could change.`);
  return `Dear ${n},\n\n${open} ${y1}\n\n${line(1)}\n\n${line(2)}\n\n${[keep, mv].filter(Boolean).join(' ')} ${cash}\n\n${close}\n\nLove,\n${cap(n)}, ${yrs[2]}`;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
