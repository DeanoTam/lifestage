/* Michelle's story: a guided tour of the path that shows the most. Each step sets up a screen and points at one thing.
   Start it with the "Watch Michelle's story" button or by opening index.html#/tour */
const TOUR = [
  { t: 'Michelle is 24 and just got the keys. Every room is empty on move-in day.', at: '.pstrip', run: () => tourOpen('space') },
  { t: '2027: she lives alone, works from home and starts a small balcony garden.', at: '.tlc:nth-child(1)', to: '.tlc:nth-child(1) .who', run: () => tourOpen('futures') },
  { t: '2030: her partner and their cat move in. They host dinners, and family stays over. Pick any mix like this for any year.', at: '.tlc:nth-child(2)', to: '.tlc:nth-child(2) .who', run: () => tourOpen('futures') },
  { t: '2033: a baby arrives.', at: '.tlc:nth-child(3)', to: '.tlc:nth-child(3) .who', left: 1, run: () => tourOpen('futures') },
  { t: 'The budget sets how complete each room gets: Essentials, Comfortable or Complete. Her 2027 budget covers Comfortable.', at: '.tlc:nth-child(1) .lvl', run: () => tourOpen('futures') },
  { t: 'Every photo is made from the exact IKEA products in her cart. Drag the slider to compare with move-in day.', at: '.shot', run: () => tourPlan(0, 'liv', 'photo') },
  { t: 'Her kitchen gets counter stools, a dish rack and storage. A bigger budget adds pendant lights, a rail and more.', at: '.shot', run: () => tourPlan(0, 'kit', 'photo', null, 6) },
  { t: '2030: the small table is sold and a table for six comes in. The cat gets a house, a tunnel and a cushion.', at: '.shot', run: () => tourPlan(1, 'liv', 'photo', null, 6) },
  { t: 'Her first double bed moves into the second bedroom, next to her desk, so family has somewhere to sleep.', at: '.shot', run: () => tourPlan(1, 'bed2', 'photo', null, 4) },
  { t: '2033: the second bedroom becomes the nursery. The armchair from the living room becomes the nursing chair.', at: '.shot', run: () => tourPlan(2, 'bed2', 'photo', null, 4) },
  { t: 'Her desk, chair, lamp and monitor move to the den, which becomes her office.', at: '.shot', run: () => tourPlan(2, 'den', 'photo', null, 4) },
  { t: 'Furniture Evolution lists what she keeps, moves, buys and sells back, with a reason for each piece.', at: '.evo', run: () => tourPlan(2, 'bed2', 'photo', () => { S.filter = 'adapt'; drawSide(); }) },
  { t: 'Compare years puts the same room side by side for 2027, 2030 and 2033.', at: '#cv', run: () => tourPlan(2, 'liv', 'years') },
  { t: 'The Budget Planner shows each year against its budget, with sell-back credit.', at: '#side', run: () => tourPlan(1, 'liv', 'photo', () => { S.filter = ''; S.tab = 'bud'; drawSide(); }) },
  { t: 'The plan is a real 3D layout. Drag any piece and it snaps into place. IKEA could hand this to installers to furnish the home.', at: '#cv', run: () => tourPlan(1, 'liv', '3d', () => { S.tab = 'fur'; drawSide(); }) },
  { t: 'Then a letter from 2033, written from her plan.', at: '.paper', run: () => { tourOpen('letter'); setTimeout(() => window.writeLetter && writeLetter(), 300); } },
  { t: 'The summary has a shopping list for every year. Save it to her IKEA account and it shows on the LifeStage page.', at: '.ysec', run: () => tourOpen('summary') }
];
let tourI = -1;
function tourSetup() {
  if (!(S.space && isM())) { const d = DEMO2; S.mode = 'example'; S.ex = d.id; S.photos = d.photos.map(p => ({ ...p })); openDemo(d); }
  S.mpick = { 0: { who: 'alone', ex: [] }, 1: { who: 'alone', ex: [] }, 2: { who: 'alone', ex: [] } }; S.stages.forEach((s, i) => s.budget = MBUD[i]); S.answers.style = 'natural'; mSync(); S.plans = []; S.yi = 0; buildPlans(); S.letterDone = false; persist();
}
function tourOpen(r) { if (location.hash !== '#/' + r) go(r); else route(); }
function tourPlan(i, room, v, after, pos) {
  if (location.hash !== '#/studio') go('studio');
  setTimeout(() => { useYear(i); S.photoRoom = room; S.view = v; S.sel = null; drawStudio(); if (after) after(); const ba = document.querySelector('.ba'); if (ba && pos != null) { ba.style.setProperty('--p', pos + '%'); const r = ba.querySelector('input'); if (r) r.value = pos; } }, 60);
}
function tourStart() { tourSetup(); tourI = -1; tourGo(1); }
/* steps 2 to 4 start blank and are clicked live; Next fills in anything missed so the rest of the story still matches */
function tourFill(y) { const p = S.mpick[y] || {}, m = MDEF[y]; if (p.who === m.who && (p.ex || []).length === m.ex.length && m.ex.every(e => p.ex.includes(e))) return; S.mpick[y] = { who: m.who, ex: [...m.ex] }; mSync(); S.plans = []; S.letterDone = false; persist(); }
function tourHL() { if (tourI < 0) return; document.querySelectorAll('.tourhl').forEach(e => e.classList.remove('tourhl')); const el = document.querySelector(TOUR[tourI].at); if (el) el.classList.add('tourhl'); }
function tourGo(d) {
  if (d > 0 && tourI >= 1 && tourI <= 3) tourFill(tourI - 1);
  const cb = document.getElementById('chatBtn'); if (cb) cb.hidden = true;
  tourI = Math.max(0, Math.min(TOUR.length - 1, tourI + d)); const s = TOUR[tourI]; s.run();
  setTimeout(() => {
    document.querySelectorAll('.tourhl').forEach(e => e.classList.remove('tourhl'));
    const el = document.querySelector(s.at), sc = (s.to && document.querySelector(s.to)) || el; if (el) { el.classList.add('tourhl'); sc.scrollIntoView({ behavior: 'smooth', block: innerWidth < 700 ? 'start' : 'center' }); }
    let c = document.getElementById('tourc'); if (!c) { c = document.createElement('div'); c.id = 'tourc'; document.body.appendChild(c); }
    c.className = s.left ? 'l' : ''; c.innerHTML = `<div class="tch"><span>Michelle's story · ${tourI + 1} of ${TOUR.length}</span><button aria-label="Close the tour" onclick="tourEnd()">×</button></div><p>${esc(s.t)}</p><div class="tcb"><button class="btn sm sec" ${tourI ? '' : 'disabled'} onclick="tourGo(-1)">Back</button>${tourI < TOUR.length - 1 ? '<button class="btn sm blue" onclick="tourGo(1)">Next</button>' : '<button class="btn sm blue" onclick="tourEnd()">Explore on your own</button>'}</div><i style="width:${(tourI + 1) / TOUR.length * 100}%"></i>`;
  }, 450);
}
function tourEnd() { tourI = -1; const cb = document.getElementById('chatBtn'); if (cb) cb.hidden = false; const c = document.getElementById('tourc'); if (c) c.remove(); document.querySelectorAll('.tourhl').forEach(e => e.classList.remove('tourhl')); }
document.addEventListener('keydown', e => { if (tourI < 0 || S.view === '3d' || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return; if (e.key === 'ArrowRight') tourGo(1); if (e.key === 'ArrowLeft') tourGo(-1); if (e.key === 'Escape') tourEnd(); });
window.addEventListener('load', () => { if (location.hash === '#/tour') setTimeout(tourStart, 300); });
window.addEventListener('hashchange', () => { if (location.hash === '#/tour') setTimeout(tourStart, 200); });
