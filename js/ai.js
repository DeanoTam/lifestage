/* Two optional connections:
   AI     = Google Gemini (free key, kept in this browser) reads photos and answers chat.
   HELPER = the local helper (server/lifestage_server.py) makes room photos through Higgsfield. */
const AI = {
  MODELS: ['gemini-flash-latest', 'gemini-2.5-flash'],
  key() { try { return localStorage.getItem('ls_gemini_key') || ''; } catch (e) { return ''; } },
  ready() { return !!AI.key(); },
  settings() { modal(`<h2>Connect</h2><p>Photo reading and open-ended chat use a Google Gemini key. It stays in this browser.</p><label class="fld">Gemini key<input id="gk" type="password" autocomplete="off" placeholder="${AI.ready() ? 'A key is saved' : 'Paste a key'}"></label><div class="row"><button class="btn sm blue" onclick="AI.save()">Save</button>${AI.ready() ? '<button class="btn sm sec" onclick="AI.save(true)">Remove the key</button>' : ''}</div><p class="small" style="margin-top:18px">Room photos: ${HELPER.on ? `helper connected, ${HELPER.left} left today` : 'start <b>start-lifestage.bat</b> to make new room photos'}.</p>`); },
  save(rm) { const v = rm ? '' : $('#gk').value.trim(); if (!rm && !v) return modal(); try { v ? localStorage.setItem('ls_gemini_key', v) : localStorage.removeItem('ls_gemini_key'); } catch (e) { } modal(); toast(v ? 'Connected' : 'Key removed'); },
  async call(parts, schema, sys, temp) {
    let last; for (const m of AI.MODELS) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(75000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': AI.key() }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: temp } }) });
      const j = await r.json().catch(() => ({})); if (r.status === 404) { last = new Error('That model is not available.'); continue; } if (!r.ok) throw new Error(r.status === 429 ? 'The free limit was reached. Wait a minute and try again.' : (j.error && j.error.message) || 'Connection problem.');
      const t = ((j.candidates || [])[0] || {}).content; if (!t) throw new Error('No answer came back.'); return JSON.parse(t.parts.map(p => p.text || '').join(''));
    } throw last;
  },
  async data(src) { if (src.startsWith('data:')) return src; const b = await (await fetch(src)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); },
  async analyze(photos) {
    const O = (p, q) => ({ type: 'OBJECT', properties: p, required: q }), N = { type: 'NUMBER' }, T = { type: 'STRING' }, E = e => ({ type: 'STRING', enum: e }), Ar = items => ({ type: 'ARRAY', items });
    const parts = [{ text: `${photos.length} images of one property.` }]; for (let i = 0; i < photos.length; i++) { const m = (await AI.data(photos[i].src)).match(/^data:(.*?);base64,(.*)$/); if (m) parts.push({ text: `Image ${i}${photos[i].fp ? ' (FLOOR PLAN)' : ''}` }, { inlineData: { mimeType: m[1], data: m[2] } }); }
    return AI.call(parts, O({ address: T, floors: Ar(O({ id: T, name: T, rooms: Ar(O({ name: T, type: E(['living', 'dining', 'kitchen', 'bedroom', 'bath', 'office', 'storage', 'utility', 'hall', 'foyer', 'closet', 'other']), x: N, y: N, w: N, h: N }, ['name', 'type', 'x', 'y', 'w', 'h'])), openings: Ar(O({ type: E(['window', 'door', 'slider', 'open']), x1: N, y1: N, x2: N, y2: N }, ['type', 'x1', 'y1', 'x2', 'y2'])), fixtures: Ar(O({ type: E(['stairs', 'counter', 'fridge', 'washer', 'dryer', 'furnace', 'closet', 'other']), x: N, y: N, w: N, h: N }, ['type', 'x', 'y', 'w', 'h'])) }, ['id', 'name', 'rooms'])), photos: Ar(O({ i: { type: 'INTEGER' }, room: T }, ['i', 'room'])) }, ['floors', 'photos']),
      'Turn these images into a measured floor plan. Units are centimetres; each floor has its own origin at its top-left inside corner, x right, y down. If a floor plan image is given, copy its room sizes and arrangement exactly, leaving 10 cm between rooms for walls. If not, estimate sizes from doors (80 cm wide), counters (60 cm deep) and beds. With one photo of one room, return one floor with that one room; the far wall in the photo is the top wall. Rooms are axis-aligned rectangles that do not overlap. Merge an open kitchen and dining area into one room called "Kitchen + dining" of type dining. Openings are straight segments lying on room edges. Fixtures do not move. For every photo that is not a floor plan, give its index and the exact room name.', .2);
  },
  async chat(text) {
    const plan = S.items.map(i => `${i.uid}|${P(i).n} ${P(i).t} ${P(i).cl || ''}|${(roomAny(i.room) || { r: { name: '' } }).r.name}|$${P(i).p} x${i.qty}${i.later ? '|later' : ''}`).join('\n'), cat = ALL.filter(p => p.cur).map(p => `${p.id}|${p.cat}|${p.n} ${p.t}|${p.cl || ''}|$${p.p}${p.w ? `|${Math.round(p.w)}x${Math.round(p.d)}` : ''}`).join('\n');
    return AI.call([{ text: S.chat.slice(-7, -1).map(m => (m.r === 'u' ? 'Customer: ' : 'You: ') + m.t).join('\n') + '\nCustomer: ' + text }], { type: 'OBJECT', properties: { reply: { type: 'STRING' }, actions: { type: 'ARRAY', items: { type: 'OBJECT', properties: { op: { type: 'STRING', enum: ['add', 'remove', 'swap', 'qty', 'budget', 'style', 'hosting'] }, pid: { type: 'STRING' }, uid: { type: 'STRING' }, room: { type: 'STRING' }, qty: { type: 'INTEGER' }, value: { type: 'NUMBER' }, style: { type: 'STRING' }, on: { type: 'BOOLEAN' }, why: { type: 'STRING' } }, required: ['op'] } } }, required: ['reply', 'actions'] },
      `You help a customer adapt an IKEA room design. Reply in one to three short plain sentences, no em dashes. Only use product ids from the catalogue, swap within the same category, and respect room sizes. Do not state a new total.\nROOMS: ${S.space.floors.flatMap(F => F.rooms.map(r => `${r.id}=${r.name} ${r.w}x${r.h}`)).join(', ')}\nCUSTOMER: ${JSON.stringify(S.answers)}\nSTYLES: ${Object.keys(STYLES).join(', ')}\nDESIGN (uid|product|room|price), total ${money(totals().total)}:\n${plan}\nCATALOGUE (id|category|name|colour|price|size):\n${cat}`, .4);
  }
};
const LIVEJOBS = {};
const HELPER = {
  on: false, left: 0,
  async check() { if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(location.href)) return; try { const j = await (await fetch('/api/status')).json(); HELPER.on = !!j.ok; HELPER.left = j.left; if (HELPER.on) drawStudio(); } catch (e) { } }
};
async function makePhoto(id) {
  const x = roomAny(id), ph = photoOf(id); if (!x || !ph || LIVEJOBS[id]) return; const k = id + '|' + S.yi + '|' + S.answers.style; LIVEJOBS[id] = 1; drawStudio();
  try {
    const its = S.items.filter(i => i.room === id && !i.later && !P(i).own && (drawn(P(i)) || ['dchair', 'ochair'].includes(P(i).cat))).sort((a, b) => price(b) - price(a)).slice(0, 6);
    const r = await fetch('/api/render', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photo: ph.startsWith('data:') ? ph : 'asset:' + ph, room: x.r.type, style: S.answers.style, purpose: (S.purpose || {})[id] || '', hosting: S.hosting, keep: S.items.filter(i => i.room === id && P(i).own && !i.later).map(i => P(i).n), products: its.map(i => [i.pid, i.qty]) }) }), j = await r.json(); if (!r.ok) throw new Error(j.error);
    for (let n = 0; n < 120; n++) { await new Promise(q => setTimeout(q, 2500)); const s = await (await fetch('/api/job?id=' + encodeURIComponent(j.id))).json(); if (s.state === 'done') { S.made[k] = s.url; HELPER.left = s.left; break; } if (s.state === 'error') throw new Error(s.error); if (n === 119) throw new Error('It took too long.'); }
  } catch (e) { toast('The photo could not be made. ' + (e.message || '')); }
  delete LIVEJOBS[id]; drawStudio();
}
