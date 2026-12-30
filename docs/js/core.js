/* Helpers, saved progress, spaced review, levels, quests, sound and speech. */
{
const A = window.A;
A.$ = (s, r = document) => r.querySelector(s);
A.$$ = (s, r = document) => [...r.querySelectorAll(s)];
A.esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.md = t => A.esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
A.clamp = (n, a, b) => Math.max(a, Math.min(b, n));
A.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
A.pick = (a, n) => A.shuffle(a).slice(0, n);
A.one = a => a[Math.floor(Math.random() * a.length)];
A.wait = ms => new Promise(r => setTimeout(r, ms));
A.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
A.date = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

/* ---------- index of everything that can be learned ---------- */
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
A.short = e => e.replace(/\s*\(.*?\)/g, '').split(',')[0].trim();
A.items = {};
const seen = {};
for (const s of A.stops) for (const w of s.words) seen[A.short(w.en)] = (seen[A.short(w.en)] || 0) + 1;
for (const s of A.stops) {
  s.words.forEach(w => {
    const m = w.it.match(/^(il|lo|la|i|gli|le) (.+)$|^(l')(.+)$/);
    Object.assign(w, { id: 'w' + hash(w.it), kind: 'w', n: s.n, art: m ? m[1] || m[3] : '', bare: m ? m[2] || m[4] : w.it, s: seen[A.short(w.en)] > 1 ? w.en : A.short(w.en) });
    A.items[w.id] = w;
  });
  s.sents.forEach(x => { Object.assign(x, { id: 's' + hash(x.it), kind: 's', n: s.n }); A.items[x.id] = x; });
  s.drills.forEach(d => { Object.assign(d, { id: 'd' + hash(s.n + d.pre + d.o[0] + d.post), kind: 'd', n: s.n }); A.items[d.id] = d; });
}
A.words = A.stops.flatMap(s => s.words);
A.full = d => (d.pre + d.o[0] + (d.o[0].endsWith("'") ? d.post.trimStart() : d.post)).trim();
/* words that keep their capital letter anywhere in a sentence */
const proper = new Set('Anna Marco Maria Luca Sofia Dante Romeo Paolo Sara Giulia Giulietta Marta Londra Roma'.split(' '));
A.tokens = t => t.replace(/[.,!?;:"«»]/g, ' ').split(/\s+/).filter(Boolean).map((w, i, a) => {
  const start = i === 0 || new RegExp(`[.!?]\\s+${w}`).test(t); return start && !proper.has(w) ? w[0].toLowerCase() + w.slice(1) : w;
});

/* ---------- saved progress ---------- */
const KEY = 'andiamo.v1';
const fresh = () => ({
  v: 1, r: 0, u: 0, srs: {}, lv: {}, boss: {}, jump: 0, day: {}, coins: 60, own: ['#e8402c', 'helmet'], look: { paint: '#e8402c', hat: 'helmet' },
  bag: { freeze: 1, heart: 1, slow: 1 }, hi: {}, ach: {}, talk: {}, froze: {}, met: false,
  set: { goal: 300, rate: .9, sfx: true, mic: true, auto: true, voice: '', open: false }
});
const fill = (a, b) => { for (const k in b) if (a[k] === undefined) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') fill(a[k], b[k]); return a; };
/* days older than two months keep only what still counts, so the record stays small for years */
const slim = s => { const old = A.date(-60); for (const k in s.day) if (k < old) { const d = s.day[k]; s.day[k] = d.s ? { x: d.x || 0, s: d.s } : { x: d.x || 0 }; } return s; };
const flat = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort((a, b) => (a[0] < b[0] ? -1 : 1))) : x));
let S;
try { S = slim(fill(JSON.parse(localStorage.getItem(KEY)) || {}, fresh())); } catch { S = fresh(); }
Object.defineProperty(A, 'S', { get: () => S });
const merge = (a, b) => {
  if ((a.r || 0) !== (b.r || 0)) return (a.r || 0) > (b.r || 0) ? a : b;
  const [x, y] = (a.u || 0) >= (b.u || 0) ? [a, b] : [b, a], o = JSON.parse(JSON.stringify(x));
  const best = (k, f) => { o[k] ||= {}; for (const i in y[k] || {}) o[k][i] = o[k][i] === undefined ? y[k][i] : f(o[k][i], y[k][i]); };
  best('srs', (p, q) => (p[5] >= q[5] ? p : q)); for (const k of ['lv', 'boss', 'hi', 'talk']) best(k, Math.max);
  best('ach', Math.min); best('froze', Math.max);
  best('day', (p, q) => { const m = { ...p }; for (const i in q) m[i] = Math.max(m[i] || 0, q[i]); return m; });
  o.own = [...new Set([...(x.own || []), ...(y.own || [])])]; o.jump = Math.max(x.jump || 0, y.jump || 0); o.met = x.met || y.met;
  return o;
};
A.merge = merge;
let doc = null, busy = false, again = false, timer = 0;
A.cloud = 'wait';
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: progress lives in this page only */ } };
A.save = now => { S.u = Date.now(); store(); if (now) { clearTimeout(timer); timer = 0; } if (!timer) timer = setTimeout(sync, now ? 400 : 15000); };
const sync = async () => {
  timer = 0; if (!doc) return; if (busy) { again = true; return; }
  busy = true;
  try {
    const snap = await doc.get();
    if (snap.metadata?.fromCache) { again = true; return; }
    const there = snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null; if (there) S = slim(fill(merge(S, there), fresh()));
    store(); if (!there || flat(there) !== flat(S)) await doc.set(JSON.parse(JSON.stringify(S))); A.cloud = 'on';
  } catch (e) { A.cloud = e?.code === 'revoked' || e?.code === 'not_granted' ? 'off' : 'late'; }
  finally { busy = false; if (again) { again = false; clearTimeout(timer); timer = setTimeout(sync, 6000); } }
};
A.reset = () => { const set = S.set; S = fresh(); S.r = Date.now(); S.set = set; A.save(true); };
/* progress as a code that can be copied into another copy of the app. Bringing one in keeps the best of both */
const pump = async (bytes, s) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(s)).arrayBuffer());
A.packUp = async () => { const z = await pump(new TextEncoder().encode(JSON.stringify(S)), new CompressionStream('deflate-raw')); let t = ''; for (const b of z) t += String.fromCharCode(b); return 'andiamo1:' + btoa(t); };
A.unpack = async code => {
  const m = String(code).replace(/\s+/g, '').match(/andiamo1:([A-Za-z0-9+/=]+)/); if (!m) throw new Error('not a code');
  const o = JSON.parse(new TextDecoder().decode(await pump(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')))); if (!o || typeof o !== 'object' || !o.srs || !o.lv) throw new Error('not progress');
  const set = S.set, r = Math.max(o.r || 0, S.r || 0), coins = Math.max(o.coins || 0, S.coins || 0), bag = S.bag; S = slim(fill(merge({ ...S, r: 0 }, { ...o, r: 0 }), fresh())); S.r = r; S.coins = coins; for (const k in bag) S.bag[k] = Math.max(bag[k], o.bag?.[k] || 0); S.set = set; S.met = true; A.save(true);
};
A.connect = async () => {
  const use = async n => { try { return await window.claude?.use(n) || null; } catch { return null; } };
  use('tts').then(t => { A.tts = t; }); A.linking = true; use('sample').then(x => { A.sample = x; A.linking = false; A.changed?.(); });
  const [db, user] = await Promise.all([use('db'), use('user')]);
  const id = db && user ? await user.id().catch(() => null) : null;
  if (!id) { A.cloud = 'off'; return; }
  doc = db.doc(`data/users/${id}/progress`); await sync(); A.changed?.();
};
addEventListener('visibilitychange', () => { if (document.hidden && doc) { clearTimeout(timer); sync(); } });

/* ---------- days, streak, experience ---------- */
A.today = () => (S.day[A.date()] ||= { x: 0, l: 0, g: 0, r: 0, s: 0, c: 0, p: 0, w: 0, m: 0 });
A.bump = (k, n = 1) => { const d = A.today(); d[k] = k === 'c' ? Math.max(d.c || 0, n) : (d[k] || 0) + n; };
A.xp = () => Object.values(S.day).reduce((t, d) => t + (d.x || 0), 0);
const need = l => 100 * (l - 1) + 25 * (l - 1) * (l - 2);
A.level = (x = A.xp()) => { let l = 1; while (x >= need(l + 1)) l++; return { l, from: need(l), to: need(l + 1), part: (x - need(l)) / (need(l + 1) - need(l)) }; };
A.ranks = [[1, 'Turista', 'Tourist'], [4, 'Viaggiatore', 'Traveler'], [8, 'Ospite', 'Guest'], [12, 'Amico di casa', 'Friend of the house'], [16, 'Vicino', 'Neighbour'], [20, 'Buongustaio', 'Food lover'], [25, 'Cittadino', 'Citizen'], [32, 'Cantastorie', 'Storyteller'], [40, 'Maestro', 'Master']];
A.rank = l => A.ranks.filter(r => r[0] <= l).pop();
A.news = [];
A.gain = (x, c = 0) => {
  const a = A.level().l; A.bump('x', x); S.coins += c; const b = A.level().l;
  if (b > a) { S.coins += 50; A.news.push({ kind: 'level', l: b, rank: A.rank(b)[0] > a ? A.rank(b) : null }); }
};
A.streak = () => { const on = k => (S.day[k]?.x || 0) > 0 || S.froze[k]; let n = 0, i = on(A.date()) ? 0 : -1; while (on(A.date(i))) { n++; i--; } return n; };
/* a streak freeze covers missed days by itself */
A.thaw = () => {
  let gap = 0; const on = k => (S.day[k]?.x || 0) > 0 || S.froze[k];
  while (gap < 8 && !on(A.date(-1 - gap))) gap++;
  if (gap && gap <= S.bag.freeze && gap < 8) { for (let i = 0; i < gap; i++) S.froze[A.date(-1 - i)] = 1; S.bag.freeze -= gap; A.save(); return gap; }
  return 0;
};

/* ---------- spaced review: [interval, due day, ease, times right, times wrong, last seen] ---------- */
A.grade = (id, q) => { // q: 0 wrong, 1 right with help, 2 right, 3 easy
  if (!A.items[id]) return;
  const t = dayNo(), isNew = !S.srs[id], c = S.srs[id] || [0, t, 2.3, 0, 0, 0];
  if (q === 0) { c[4]++; c[2] = Math.max(1.4, c[2] - .2); c[0] = c[0] > 7 ? Math.round(c[0] * .25) : 0; c[1] = t; }
  else if (isNew || c[1] <= t) {
    const late = Math.max(0, t - c[1]);
    c[0] = c[3] === 0 ? (q === 3 ? 4 : 1) : c[0] <= 1 ? 3 : Math.round((c[0] + late / 2) * c[2] * (q === 1 ? .6 : 1));
    c[0] = Math.max(1, Math.min(365, c[0])); if (c[0] > 6) c[0] += Math.floor(Math.random() * 3) - 1;
    c[2] = A.clamp(c[2] + (q === 3 ? .1 : q === 1 ? -.1 : 0), 1.4, 2.8); c[3]++; c[1] = t + c[0];
    if (isNew && A.items[id].kind === 'w') A.bump('w');
  }
  c[5] = Math.floor(Date.now() / 1000); S.srs[id] = c;
};
A.seed = ids => ids.forEach((id, i) => { if (!S.srs[id]) { const d = 3 + i % 15; S.srs[id] = [d, dayNo() + d, 2.3, 1, 0, Math.floor(Date.now() / 1000)]; } });
A.learned = k => Object.keys(S.srs).filter(i => A.items[i] && (!k || A.items[i].kind === k));
A.due = () => { const t = dayNo(); return A.learned().filter(i => S.srs[i][1] <= t).sort((a, b) => S.srs[a][1] - S.srs[b][1] || S.srs[a][3] - S.srs[b][3]); };
A.weak = () => A.learned().filter(i => S.srs[i][4] > 0).sort((a, b) => S.srs[b][4] / (S.srs[b][3] + 1) - S.srs[a][4] / (S.srs[a][3] + 1));
A.fuel = () => { const n = A.learned().length; return n ? Math.round(100 * (1 - A.due().length / n)) : 100; };
A.strength = id => { const c = S.srs[id]; return !c ? 0 : c[0] < 1 ? 1 : c[0] < 7 ? 2 : c[0] < 30 ? 3 : 4; };

/* ---------- the road: what is open, what is done ---------- */
A.stages = [
  { t: 'New words', d: 'Guess ten words, then spell them', ic: 'book' }, { t: 'The rule', d: 'One idea at a time, used straight away', ic: 'bulb' },
  { t: 'More words', d: 'Ten more for this stop', ic: 'book' }, { t: 'Build it', d: 'Couple the carriages into sentences', ic: 'bag' },
  { t: 'Listen and speak', d: 'Catch it by ear, then say it', ic: 'mic' }, { t: 'Arcade', d: 'Beat a game with this stop\'s Italian', ic: 'game' }
];
A.stars = (n, k) => S.lv[n + '.' + k] || 0;
A.stopStars = n => A.stages.reduce((t, _, k) => t + A.stars(n, k), 0);
A.done = n => A.stages.every((_, k) => A.stars(n, k) > 0);
A.bossOpen = r => S.set.open || !!S.boss[r] || [0, 1, 2, 3, 4].every(i => A.done(r * 5 + i));
A.open = n => S.set.open || n <= S.jump || (n % 5 ? A.done(n - 1) : !!S.boss[n / 5 - 1]);
A.frontier = () => { for (let n = 0; n < 40; n++) { if (A.open(n) && !A.done(n) && n >= S.jump) return n; } for (let n = 0; n < 40; n++) if (A.open(n) && !A.done(n)) return n; return 39; };
/* next thing to do: a stage, or a boss */
A.next = () => {
  for (let n = Math.max(0, S.jump); n < 40; n++) {
    if (!A.open(n)) return { boss: Math.floor(n / 5) - (n % 5 ? 0 : 1) };
    if (!A.done(n)) return { n, k: A.stages.findIndex((_, k) => !A.stars(n, k)) };
  }
  return S.boss[7] ? { n: 39, k: 5 } : { boss: 7 };
};

/* ---------- quests and stamps ---------- */
const QUESTS = [
  ['x', 200, 'Earn 200 XP'], ['l', 2, 'Finish 2 levels'], ['g', 2, 'Play 2 arcade games'], ['r', 12, 'Review 12 items'], ['c', 10, 'Reach a combo of 10'],
  ['s', 4, 'Say 4 sentences out loud'], ['p', 1, 'Get 3 stars on a level'], ['w', 10, 'Learn 10 new words'], ['l', 3, 'Finish 3 levels'], ['g', 3, 'Play 3 arcade games']
];
A.quests = () => {
  let h = parseInt(hash(A.date()), 36); const o = [], used = new Set();
  while (o.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const q = QUESTS[(h >>> 8) % QUESTS.length]; if (used.has(q[0]) || (q[0] === 's' && !S.set.mic) || (q[0] === 'r' && A.learned().length < 12)) continue; used.add(q[0]); o.push(q); }
  const d = S.day[A.date()] || {};
  return o.map(([k, n, t]) => ({ k, n, t, v: Math.min(n, d[k] || 0), ok: (d[k] || 0) >= n }));
};
const STAMPS = [
  ['first', 'First kilometre', 'Finish a level', () => Object.keys(S.lv).length > 0], ['w50', 'Pocket phrasebook', 'Learn 50 words', () => A.learned('w').length >= 50],
  ['w150', 'Good listener', 'Learn 150 words', () => A.learned('w').length >= 150], ['w400', 'Walking dictionary', 'Learn 400 words', () => A.learned('w').length >= 400], ['w800', 'The full 800', 'Learn every word', () => A.learned('w').length >= 800],
  ['s3', 'Three in a row', '3-day streak', () => A.streak() >= 3], ['s7', 'A full week', '7-day streak', () => A.streak() >= 7], ['s30', 'A month in Italy', '30-day streak', () => A.streak() >= 30],
  ['c20', 'On fire', 'Reach a combo of 20', () => Object.values(S.day).some(d => d.c >= 20)], ['sp', 'Loud and clear', 'Say 50 sentences', () => Object.values(S.day).reduce((t, d) => t + (d.s || 0), 0) >= 50],
  ['gold', 'Golden stop', 'All 18 stars at one stop', () => A.stops.some(s => A.stopStars(s.n) === 18)], ['chef', 'Pizzaiolo', 'Six perfect pizzas in one shift', () => (S.hi.perfect || 0) >= 6],
  ['rain', 'Singing in the rain', 'Catch 40 words in one shower', () => (S.hi.rainCatch || 0) >= 40], ['dash', 'Road ace', 'Pass 30 gates in one ride', () => (S.hi.dashGates || 0) >= 30],
  ['talk', 'First conversation', 'Complete a conversation', () => Object.keys(S.talk).length > 0], ['half', 'Halfway up Italy', 'Beat 4 bosses', () => Object.keys(S.boss).length >= 4]
];
A.stamps = STAMPS;
A.audit = () => { // pays out finished quests and stamps
  const d = A.today(), qs = A.quests();
  qs.forEach((q, i) => { const k = 'q' + i; if (q.ok && !d[k]) { d[k] = 1; S.coins += 25; A.news.push({ kind: 'quest', t: q.t }); } });
  if (qs.every(q => q.ok) && !d.chest) { d.chest = 1; const gift = A.one(['heart', 'slow', 'freeze']); S.bag[gift]++; S.coins += 50; A.news.push({ kind: 'chest', gift }); }
  for (const [id, t, , f] of STAMPS) if (!S.ach[id] && f()) { S.ach[id] = Math.floor(Date.now() / 1000); S.coins += 30; A.news.push({ kind: 'stamp', id, t }); }
};

/* ---------- comparing answers ---------- */
A.norm = t => t.toLowerCase().replace(/[’`´]/g, "'").replace(/[.,!?;:"«»()…]/g, ' ').replace(/\s+/g, ' ').trim();
A.plain = t => A.norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
A.lev = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return d[b.length]; };
A.judge = (ans, w) => {
  const a = A.norm(ans), b = A.norm(w.it), pa = A.plain(ans).replace(/'$/, ''), pb = A.plain(w.it);
  if (a === b) return { ok: true, q: 2 };
  if (pa === pb) return { ok: true, q: 2, note: 'Right. Mind the accent.' };
  if (w.art && pa === A.plain(w.bare)) return { ok: true, q: 1, note: `Right. Learn it with its article: ${w.it}.` };
  if (pb.length > 5 && A.lev(pa, pb) === 1 && pa.slice(-1) === pb.slice(-1) && pa.split(' ')[0] === pb.split(' ')[0]) return { ok: true, q: 1, note: 'Nearly perfect. Check the spelling.' };
  return { ok: false, q: 0 };
};
/* compares what was heard with a target, word by word */
A.compare = (heard, target) => {
  const h = A.plain(heard).replace(/'/g, ' ').split(' ').filter(Boolean), words = target.split(/\s+/); let at = 0, hit = 0;
  const near = (x, y) => x === y || (y.length > 3 && A.lev(x, y) <= (y.length > 6 ? 2 : 1));
  const marks = words.map(w => { const parts = A.plain(w).replace(/'/g, ' ').split(' ').filter(Boolean); if (!parts.length) return { w, ok: true }; const last = parts[parts.length - 1]; let j = -1; for (let i = at; i < Math.min(h.length, at + 4); i++) if (near(h[i], last) || near(h[i], parts.join(''))) { j = i; break; } if (j >= 0) { at = j + 1; hit++; return { w, ok: true }; } return { w, ok: false }; });
  return { marks, score: hit / words.length };
};

/* ---------- sound effects ---------- */
let ac = null;
const tone = (f, at, len, type = 'triangle', vol = .16, to) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); };
const FX = {
  good: c => { const k = Math.pow(1.059, Math.min(12, c || 0)); tone(587 * k, 0, .12); tone(880 * k, .08, .2); }, bad: () => { tone(220, 0, .18, 'sawtooth', .07, 150); tone(165, .12, .22, 'sawtooth', .06, 110); },
  tap: () => tone(420, 0, .05, 'sine', .08), coin: () => { tone(988, 0, .08, 'square', .05); tone(1319, .07, .25, 'square', .05); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .3)),
  level: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .14)), horn: () => { tone(440, 0, .12, 'square', .06); tone(440, .17, .2, 'square', .06); }, hit: () => { tone(300, 0, .16, 'square', .09, 80); }, tick: () => tone(1200, 0, .03, 'sine', .04), whoosh: () => tone(200, 0, .25, 'sine', .08, 700)
};
A.fx = (n, v) => { if (!S.set.sfx) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); FX[n](v); } catch { /* no audio here */ } };
A.buzz = ms => { try { if (S.set.sfx) navigator.vibrate?.(ms); } catch { /* not supported */ } };

/* ---------- Italian voice ---------- */
const synth = window.speechSynthesis; let voices = [], keep = null, slip = 0;
const rate = v => (/premium|enhanced|natural|siri|neural/i.test(v.name) ? 3 : 0) + (/google|alice|federica|emma|luca|elsa|isabella/i.test(v.name) ? 2 : 0) - (/eddy|flo|grand|reed|rocko|sandy|shelley/i.test(v.name) ? 4 : 0);
const loadVoices = () => { voices = (synth?.getVoices() || []).filter(v => /^it([-_]|$)/i.test(v.lang)).sort((a, b) => rate(b) - rate(a)); };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
document.addEventListener('click', () => { try { if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'it-IT'; synth.speak(u); } if (S.set.sfx) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } } catch { /* no audio here */ } }, { once: true, capture: true });
A.voices = () => voices;
A.hush = () => { keep = null; try { synth?.cancel(); A.tts?.stop?.(); } catch { /* nothing playing */ } };
A.say = (text, slow = false) => new Promise(res => {
  const t = String(text).replace(/\(.*?\)|[«»"]/g, '').trim(); if (!t) return res();
  let over = false; const end = () => { if (!over) { over = true; clearTimeout(tm); res(); } };
  const r = S.set.rate * (slow ? .62 : 1), len = 1500 + t.length * 110 / r; let tm = setTimeout(end, len);
  /* Claude's voice; if it fails, the phone's own voice gets a turn */
  const cloud = (back = true) => { clearTimeout(tm); tm = setTimeout(end, len + 3000); A.tts.speak(t, { language: 'it', rate: A.clamp(r, .7, 1.5) }).then(end, () => { if (back && v && synth && !over) local(false); else end(); }); };
  /* the phone's voice. Speaking right after a cancel gets dropped in some browsers, so it waits a moment then */
  const local = (back = true) => {
    const busy = synth.speaking || synth.pending; try { A.tts?.stop?.(); } catch { /* nothing playing */ } if (busy) synth.cancel(); try { synth.resume(); } catch { /* not paused */ }
    clearTimeout(tm); tm = setTimeout(end, len + 2500);
    const u = keep = new SpeechSynthesisUtterance(t); u.lang = 'it-IT'; if (v) u.voice = v; u.rate = r;
    /* some browsers list a voice but never start it, so Claude's voice takes over */
    let going = false, handed = false;
    const rescue = () => { if (going || handed || over || keep !== u) return; if (!A.tts || !back) return end(); handed = true; if (navigator.userActivation?.hasBeenActive !== false) slip++; keep = null; synth.cancel(); cloud(false); };
    u.onstart = () => { going = true; slip = 0; }; u.onend = () => { if (!handed) end(); };
    u.onerror = e => { if (!going && !handed && keep === u && !/^(interrupted|canceled)$/.test(e.error)) rescue(); else if (!handed) end(); };
    const go = () => { if (keep !== u || over) return; synth.speak(u); setTimeout(rescue, 2500); };
    if (busy) setTimeout(go, 80); else go();
  };
  const v = voices.find(x => x.voiceURI === S.set.voice) || voices[0];
  if (A.tts && (S.set.voice === 'claude' || !synth || !v || slip > 1)) { keep = null; try { synth?.cancel(); } catch { /* nothing playing */ } return cloud(); }
  if (!synth) return end();
  local();
});

/* ---------- pronunciation check ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
A.mic = SR ? 'ask' : 'none';
let enough = null;
A.listen = onPart => new Promise((res, rej) => {
  A.hush(); const rec = new SR(); let alts = [], got = '', over = false, bad = null, timer = 0;
  const end = () => { if (over) return; over = true; clearTimeout(timer); enough = null; if (bad) return rej(bad); A.mic = 'ok'; res(alts.length ? alts : got ? [got] : []); };
  /* some phones never report that the speaker has finished, so silence or a second tap ends it too */
  const stop = enough = () => { clearTimeout(timer); timer = setTimeout(end, 1200); try { rec.stop(); } catch { end(); } };
  const after = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };
  rec.lang = 'it-IT'; rec.interimResults = true; rec.maxAlternatives = 4;
  rec.onstart = () => after(stop, 12000);
  rec.onresult = e => { if (over) return; const all = [...e.results], last = all[all.length - 1]; got = all.map(x => x[0].transcript).join(' '); alts = all.length === 1 ? [...last].map(x => x.transcript) : [got]; if (last.isFinal) after(end, 700); else after(stop, 2600); onPart?.(got); };
  rec.onerror = e => { if (/^(not-allowed|service-not-allowed|audio-capture)$/.test(e.error)) { A.mic = 'none'; bad = new Error('blocked'); } else if (e.error !== 'no-speech' && e.error !== 'aborted') bad = new Error(e.error); if (bad) end(); };
  rec.onend = end;
  try { rec.start(); } catch (e) { bad = e; end(); }
});
A.stopListening = () => enough?.();
}
