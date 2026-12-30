/* Six arcade games and the boss fights. */
{
const A = window.A, { $, $$, esc, art, shuffle, pick, one, clamp, el } = A, ic = art.icon;
let g = null;

/* ---------- the shell every game runs in ---------- */
const uniq = ws => { const s = new Set(); return ws.filter(w => !s.has(w.s) && s.add(w.s)); };
A.reach = () => { let m = Math.max(0, A.S.jump - 1); for (const k in A.S.lv) m = Math.max(m, +k.split('.')[0]); return m; };
const words = n => {
  if (n !== undefined) return uniq(shuffle(A.stops[n].words));
  const l = A.learned('w').map(i => A.items[i]), all = l.length >= 16 ? l : [...new Set([...l, ...A.stops[0].words])], due = new Set(A.due());
  return uniq(shuffle(all).sort((a, b) => due.has(b.id) - due.has(a.id)).slice(0, 80));
};
const mult = () => Math.min(4, 1 + Math.floor(g.combo / 5));
const mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.ceil(Math.max(0, s)) % 60).padStart(2, '0')}`;
const hud = () => {
  $('.score b', g.p).textContent = g.score; $('.mult', g.p).textContent = mult() > 1 ? 'x' + mult() : '';
  $('.lives', g.p).innerHTML = g.max ? `<span role="img" aria-label="${g.lives} of ${g.max} left">${[...Array(g.max)].map((_, i) => (g.icon || art.heart)(i < g.lives)).join('')}</span>` : '';
  const bar = $('.goalbar', g.p); bar.hidden = !g.goal; if (g.goal) { $('i', bar).style.width = Math.min(100, g.done / g.goal * 100) + '%'; $('span', bar).textContent = `${Math.min(g.done, g.goal)} / ${g.goal}`; }
};
let px = 195, py = 300; document.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; }, true);
const plus = t => { if (A.calm) return; const e = el(`<b class="plus" style="left:${clamp(px, 40, innerWidth - 40)}px;top:${py - 30}px" aria-hidden="true">${t}</b>`); g.p.append(e); setTimeout(() => e.remove(), 800); };
const good = (x, pts = 10, q = 1) => { g.combo++; g.right++; g.done++; const won = pts * mult(); g.score += won; if (g.name !== 'boss') plus('+' + won); g.best = Math.max(g.best, g.combo); A.bump('c', g.combo); if (x?.id && !g.bad.has(x.id)) A.grade(x.id, q); A.fx('good', g.combo); A.buzz(12); hud(); };
const miss = (x, life = true) => { g.combo = 0; g.wrong++; if (x && !g.missed.includes(x)) g.missed.push(x); if (x?.id) { g.bad.add(x.id); A.grade(x.id, 0); } if (life && g.max) g.lives--; A.fx('hit'); A.buzz(70); hud(); };
const loop = f => { const me = g; let last = performance.now(), id = 0; const t = now => { if (g !== me || me.over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!me.paused) f(dt); id = requestAnimationFrame(t); }; id = requestAnimationFrame(t); A.onLeave(() => cancelAnimationFrame(id)); };
const clock = dt => { g.clock -= dt; const c = $('.clock', g.p); if (c) { c.textContent = mmss(g.clock); c.classList.toggle('low', g.clock < 10); } if (g.clock <= 0) end(); };
/* a pause that also stops while the game is paused */
const hold = ms => new Promise(res => { const me = g; let left = ms, last = Date.now(); const id = setInterval(() => { if (g !== me) { clearInterval(id); return; } const n = Date.now(); if (!me.paused) left -= n - last; last = n; if (left <= 0) { clearInterval(id); if (!me.over) res(); } }, 40); });
const pause = () => {
  if (!g || g.over || g.paused || $('#play').hidden) return; g.paused = true; A.hush();
  const o = el(`<div class="pausebox"><section class="panel" role="dialog" aria-modal="true" aria-label="Paused"><h2>Paused</h2><p>Your score so far: <b>${g.score}</b></p><div class="acts"><button class="btn ghost" id="leaveg">Leave</button><button class="btn go" id="goon">Resume</button></div></section></div>`); g.p.append(o);
  $('#goon', o).onclick = () => { o.remove(); g.paused = false; }; $('#leaveg', o).onclick = () => { g.over = true; g = null; A.save(); A.shut(); }; $('#goon', o).focus();
};
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
const start = (name, n) => {
  A.sweep(); A.hush();
  const p = A.layer(`<header class="gtop"><button class="round" id="quit" aria-label="Pause">${ic('x')}</button><div class="score"><b>0</b><span class="mult"></span></div><span class="clock"></span><div class="lives"></div></header><div class="goalbar" hidden><i></i><span></span></div><div class="gbody"></div>`, 'game g-' + name);
  g = { name, n, lvl: n !== undefined, p, b: $('.gbody', p), score: 0, combo: 0, best: 0, right: 0, wrong: 0, done: 0, goal: 0, lives: 0, max: 0, clock: 0, missed: [], bad: new Set(), t0: Date.now(), over: false, paused: false, clean: () => g.wrong <= 1 };
  $('#quit', p).onclick = pause; G[name].run(g, g.b); hud();
};
const end = async () => {
  const me = g; if (!me || me.over) return; me.over = true; await A.wait(750); if (g !== me) return; g = null; A.sweep(); A.hush();
  const S = A.S, o = G[me.name], xp = Math.min(120, me.right * 3); A.bump('m', Math.min(9e5, Date.now() - me.t0)); A.bump('g');
  const was = S.hi[me.name] || 0; S.hi[me.name] = Math.max(was, me.score); for (const k in me.extra || {}) S.hi[k] = Math.max(S.hi[k] || 0, me.extra[k]);
  const body = A.saySome(me.missed);
  if (me.lvl) {
    const part = me.done / me.goal, stars = part >= 1 ? (me.clean() ? 3 : 2) : part >= .5 ? 1 : 0;
    if (stars) return A.stageDone(me.n, 5, stars, xp, [['Score', me.score], ['Best combo', me.best]], (part < 1 ? '<p class="sub">You passed at half the goal. Come back for more stars.</p>' : '') + body);
    A.gain(xp); A.audit(); A.save(true); A.fx('bad');
    return A.endScreen({ title: 'So close!', mood: 'sad', sub: `You reached ${me.done} of ${me.goal}. Half the goal is enough to pass.`, stats: [['XP', '+' + xp], ['Score', me.score]], body, acts: [['Map', A.shut], ['Try again', () => start(me.name, me.n)]] });
  }
  const special = A.daily() === me.name, c = (5 + Math.min(40, Math.floor(me.score / 40))) * (special ? 2 : 1), rec = me.score > was;
  A.gain(xp, c); A.audit(); A.save(true); A.fx(rec ? 'level' : 'win');
  A.endScreen({ title: rec ? 'New record!' : one(['Bella partita!', 'Che gara!', 'Ancora una?']), sub: rec ? `${o.t}: ${me.score} points.` : `Your best in ${o.t} is ${S.hi[me.name]}.`, party: rec, stats: [['Score', me.score], ['XP', '+' + xp], [special ? 'Coins, doubled' : 'Coins', '+' + c]], body, acts: [['Done', A.shut], ['Play again', () => start(me.name)]] });
};
A.game = (name, { n } = {}) => {
  A.unsheet(); A.sweep(); const o = G[name], hi = A.S.hi[name] || 0;
  const p = A.layer(`<header class="gtop"><button class="round" id="quit" aria-label="Back">${ic('x')}</button></header><div class="gintro"><div class="pict">${o.pict()}</div><h1>${o.t}</h1><p>${o.how}</p><p class="target">${n !== undefined ? `<b>${esc(A.stops[n].city)}:</b> ${o.goal}` : hi ? `Your best: <b>${hi}</b>` : 'No score yet. Set the first one.'}</p>${n !== undefined && (name === 'radio' || name === 'pizza') ? '<button class="link" id="mutego">Can\'t listen now? Play Word Rain instead</button>' : ''}</div><footer class="pfoot"><div class="acts"><button class="btn go" id="begin">Start</button></div></footer>`, 'game intro g-' + name);
  $('#quit', p).onclick = A.shut; if ($('#mutego', p)) $('#mutego', p).onclick = () => start('rain', n); $('#begin', p).onclick = () => start(name, n); $('#begin', p).focus({ preventScroll: true });
};
A.daily = () => { const k = Object.keys(G).filter(A.gameOpen), d = new Date(); return k[(d.getDate() * 7 + d.getMonth() * 3) % k.length]; };
A.gameOpen = k => G[k].at < 2 || A.S.set.open || A.reach() >= G[k].at || A.open(G[k].at);

/* ---------- Memory ---------- */
const memory = (g, b) => {
  const W = words(g.n); let at = 0, up = [], lock = false, left = 0, slip = 0; const seen = new Set();
  g.goal = g.lvl ? 12 : 0; g.clock = g.lvl ? 130 : 60; g.clean = () => slip <= 8; b.innerHTML = '<div class="mem"></div>'; const box = $('.mem', b);
  const deal = () => {
    const six = []; while (six.length < 6) six.push(W[at++ % W.length]); left = 6; seen.clear(); up = []; lock = false;
    box.innerHTML = shuffle(six.flatMap(w => [[w, 'it'], [w, 'en']])).map(([w, s], i) => { const t = s === 'it' ? w.it : w.s, long = Math.max(...t.split(/[\s']/).map(x => x.length)); return `<button class="mc" data-id="${w.id}" data-s="${s}" aria-label="Tile ${i + 1}" style="--d:${i * 25}ms"><span class="mi"><span class="mb">${art.tile()}</span><span class="mf ${s}">${s === 'en' && w.pic ? `<i aria-hidden="true">${w.pic}</i>` : ''}<b${s === 'it' ? ' lang="it"' : ''} style="font-size:${long > 11 ? 13 : long > 8 || t.length > 16 ? 15 : 18}px">${esc(t)}</b></span></span></button>`; }).join('');
  };
  box.onclick = e => {
    const c = e.target.closest('.mc'); if (!c || lock || c.classList.contains('up') || g.over || g.paused) return;
    c.classList.add('up'); c.setAttribute('aria-label', c.innerText.trim()); const w = A.items[c.dataset.id]; if (c.dataset.s === 'it') A.say(w.it); else A.fx('tap'); up.push(c); if (up.length < 2) return;
    lock = true; const [x, y] = up; up = [];
    if (x.dataset.id === y.dataset.id) { setTimeout(() => { if (g.over) return; x.classList.add('gone'); y.classList.add('gone'); good(w, 20); if (!g.lvl) g.clock += Math.max(1, 5 - g.done * .15); lock = false; if (g.goal && g.done >= g.goal) return end(); if (!--left) setTimeout(deal, 500); }, 380); return; }
    const known = [x, y].some(k => seen.has(k.dataset.id + (k.dataset.s === 'it' ? 'en' : 'it')) || seen.has(k.dataset.id + k.dataset.s)); if (known) { slip++; g.combo = 0; hud(); }
    [x, y].forEach(k => seen.add(k.dataset.id + k.dataset.s)); setTimeout(() => { x.classList.remove('up'); y.classList.remove('up'); [x, y].forEach(k => k.setAttribute('aria-label', 'Face-down tile')); lock = false; }, 950);
  };
  deal(); loop(clock);
};

/* ---------- Word Rain ---------- */
const rain = (g, b) => {
  const W = words(g.n), L = art.looks[g.lvl ? Math.floor(g.n / 5) : 1]; let drops = [], opts = [], next = 0, slow = 0, rev = false, bag = [], side = 0, shut = 0;
  g.goal = g.lvl ? 24 : 0; g.lives = g.max = 3; g.icon = art.umbrella; g.clean = () => g.lives >= 3 && g.wrong <= 2; g.extra = { rainCatch: 0 };
  b.innerHTML = `<div class="sky" style="--a:${L[0]};--b:${L[1]}"><div class="drops"></div><p class="turn" aria-live="polite"></p><svg class="roofs" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V22l24-14 24 14h20V12l22-10 22 10v10h34l20-12 20 12h22V8h30v14h28l24-16 24 16h20l22-12 22 12h34v18Z"/></svg></div><p class="bankask">Catch the lowest word first</p><div class="bank">${[0, 1, 2, 3].map(i => `<button class="opt" data-i="${i}"></button>`).join('')}</div><div class="acts power"></div>`;
  const box = $('.drops', b), bs = $$('.bank .opt', b), ans = w => rev ? w.it : w.s;
  const say = t => { const n = $('.turn', b); n.textContent = t; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); };
  const paint = () => opts.forEach((w, i) => { const t = ans(w); if (bs[i].textContent !== t) { bs[i].textContent = t; bs[i].lang = rev ? 'it' : 'en'; bs[i].classList.remove('pop'); void bs[i].offsetWidth; bs[i].classList.add('pop'); } });
  const other = () => { const used = new Set([...opts, ...drops.map(d => d.w)].filter(Boolean).map(w => w.s)); return one(W.filter(w => !used.has(w.s))) || A.decoys(W[0], 8).find(w => !used.has(w.s)); };
  const refill = i => { const wait = drops.find(d => !opts.includes(d.w)); opts[i] = wait && Math.random() < .5 ? wait.w : other(); const low = drops[0]; if (low && !opts.includes(low.w)) { const j = opts.findIndex(o => !drops.some(d => d.w === o)); opts[j < 0 ? i : j] = low.w; } paint(); };
  const spawn = () => {
    let i = bag.findIndex(w => !drops.some(d => d.w === w)); if (i < 0) { bag = shuffle(W); i = bag.findIndex(w => !drops.some(d => d.w === w)); } const w = bag.splice(i, 1)[0];
    const e = el(`<div class="drop" lang="${rev ? 'en' : 'it'}">${rev && w.pic ? `<i aria-hidden="true">${w.pic}</i>` : ''}${esc(rev ? w.s : w.it)}</div>`); box.append(e); const room = Math.max(0, box.clientWidth - e.offsetWidth - 16); side = 1 - side;
    const d = { w, e, x: 8 + room * (side * .5 + Math.random() * .5), y: -44 }; drops.push(d); e.style.transform = `translate(${d.x}px,-44px)`;
    if (opts.length < 4) { opts = [w]; while (opts.length < 4) opts.push(other()); opts = shuffle(opts); paint(); } else if (!opts.includes(drops[0].w)) refill(opts.findIndex(o => !drops.some(d => d.w === o))); if (!rev) A.say(w.it);
  };
  const clear = () => { drops.forEach(d => d.e.remove()); drops = []; opts = []; next = .9; };
  const drop = (d, cls) => { drops = drops.filter(x => x !== d); d.e.classList.add(cls); setTimeout(() => d.e.remove(), 420); };
  const tap = i => {
    if (g.over || g.paused || shut > 0 || !opts[i]) return; const w = opts[i], d = drops.find(x => x.w === w);
    if (!d) { g.combo = 0; g.wrong++; if (drops[0]) { drops[0].y += box.clientHeight * .09; if (!g.missed.includes(drops[0].w)) g.missed.push(drops[0].w); } shut = .5; A.fx('bad'); bs[i].classList.add('shake'); setTimeout(() => bs[i].classList.remove('shake'), 400); return hud(); }
    if (rev) A.say(w.it); drop(d, 'caught'); good(w, 10, rev ? 2 : 1); g.extra.rainCatch = g.right; if (g.goal && g.done >= g.goal) return end();
    if (g.done % (g.lvl ? 12 : 15) === 0) { rev = !rev; clear(); say(rev ? 'Now pick the Italian!' : 'Back to English!'); $('.bankask', b).textContent = rev ? 'Tap the Italian word' : 'Catch the lowest word first'; return; } refill(i);
  };
  $('.bank', b).onclick = e => { const o = e.target.closest('.opt'); if (o) tap(+o.dataset.i); };
  const power = () => { const n = A.S.bag.slow; $('.power', b).innerHTML = n ? `<button class="btn ghost" id="slowdown">${ic('clock')} Slow time (${n})</button>` : ''; if (n) $('#slowdown').onclick = () => { if (slow > 0 || g.paused) return; A.S.bag.slow--; A.save(); slow = 9; A.fx('whoosh'); say('Slow motion!'); power(); }; };
  power(); say('Tap the meaning before it lands!'); next = .8;
  const key = e => { if (/^[1-4]$/.test(e.key)) tap(e.key - 1); }; addEventListener('keydown', key); A.onLeave(() => removeEventListener('keydown', key));
  loop(dt => {
    shut -= dt; if (slow > 0) { slow -= dt; dt *= .4; } next -= dt; const H = box.clientHeight;
    if (next <= 0 && drops.length < 4 || next < -.2 && !drops.length) { spawn(); next = clamp(3.4 - g.done * .045, 1.4, 3.4); }
    const v = H / clamp(11 - g.done * .13, 4.6, 11);
    for (const d of [...drops]) {
      d.y += v * dt; d.e.style.transform = `translate(${d.x}px,${d.y}px)`; d.e.classList.toggle('near', d === drops[0]);
      if (d.y > H - 52) { drop(d, 'splash'); miss(d.w); say(`${d.w.it} = ${d.w.s}`); if (g.lives <= 0) return end(); const i = opts.indexOf(d.w); if (i >= 0) refill(i); }
    }
  });
};

/* ---------- questions with three answers, for the road and the bosses ---------- */
const PRO = ['io', 'tu', 'lei', 'noi', 'voi', 'loro'], PEN = ['I', 'you', 'she', 'we', 'you all', 'they'];
const fromDrill = d => ({ x: d, id: d.id, pre: d.pre, post: d.post, en: d.en, full: A.full(d), opts: shuffle(d.o.map((t, i) => ({ t, ok: !i }))) });
const fromVerb = (n, t = 0, only) => {
  const v = one(A.verbs.filter(v => v.at <= n && (!only || only.includes(v.inf)))), f = A.conj(v, t), p = Math.floor(Math.random() * 6), o = pick([...new Set(f)].filter(x => x !== f[p]), 2), full = `${PRO[p]} ${f[p]}`;
  const en = t === 0 ? `${PEN[p]}: to ${v.en}` : `${PEN[p]} ${['', 'used to', 'will', 'would'][t]} ${v.en}`; return { x: { it: full, en }, pre: PRO[p] + ' ', post: '', en, full, opts: shuffle([{ t: f[p], ok: true }, ...o.map(t => ({ t }))]) };
};
const fromNoun = w => { const s = ['il', 'lo', 'la', "l'"], pl = ['i', 'gli', 'le'], set = pl.includes(w.art) ? pl : s; return { x: w, id: w.id, pre: '', post: ' ' + w.bare, en: w.en, full: w.it, opts: shuffle([{ t: w.art, ok: true }, ...pick(set.filter(a => a !== w.art), 2).map(t => ({ t }))]) }; };
const gaps = n => A.stops[n].drills.filter(d => !d.quiz && !d.eng && d.o.every(o => o.length < 17));
const distinct = (make, k) => { const o = new Map(); for (let i = 0; i < k * 8 && o.size < k; i++) { const q = make(); if (!o.has(q.full)) o.set(q.full, q); } return [...o.values()]; };
const roadQs = n => {
  if (n !== undefined) {
    const nouns = shuffle(A.stops.slice(0, n + 1).flatMap(s => s.words).filter(w => w.art)), older = [...new Set([1, 2, 3].flatMap(i => gaps(Math.max(0, n - i))))], tense = { 6: 0, 21: 1, 23: 2, 26: 3 }[n];
    const extra = n === 3 ? nouns.slice(0, 7).map(fromNoun) : n === 10 ? distinct(() => fromVerb(n, 0, ['potere', 'volere', 'dovere']), 7) : tense !== undefined ? distinct(() => fromVerb(n, tense), 7) : pick(older, 7).map(fromDrill);
    return [...shuffle(gaps(n)).map(fromDrill), ...extra];
  }
  const r = A.reach(), q = []; const known = shuffle(A.learned('d').map(i => A.items[i]).filter(d => !d.quiz && !d.eng && d.o.every(o => o.length < 17)));
  const due = new Set(A.due()); known.sort((a, b) => due.has(b.id) - due.has(a.id)); q.push(...known.slice(0, 14).map(fromDrill));
  const nouns = shuffle((A.learned('w').length > 8 ? A.learned('w').map(i => A.items[i]) : A.stops[0].words).filter(w => w.art)); for (let i = 0; i < 8; i++) q.push(fromNoun(nouns[i % nouns.length]));
  if (r >= 2) q.push(...distinct(() => fromVerb(r, one([0, 0, ...(r >= 21 ? [1] : []), ...(r >= 23 ? [2] : []), ...(r >= 26 ? [3] : [])])), 10)); return shuffle(q);
};
const gapHtml = (q, fill, cls = '') => `${esc(q.pre)}<span class="hole ${cls}">${fill ? esc(fill) : ''}</span>${esc(fill && fill.endsWith("'") ? q.post.trimStart() : q.post)}`;

/* ---------- Scooter Dash ---------- */
const dash = (g, b) => {
  const r = Math.floor((g.lvl ? g.n : one([...Array(A.reach() + 1).keys()])) / 5), L = art.looks[r][3]; let Q = [], q = null, lane = 1, z = 0, boost = false, rest = .5, off = 0, state = 'rest', mark = null, shake = 0;
  g.goal = g.lvl ? 14 : 0; g.lives = g.max = 3; g.clean = () => g.lives >= 3; g.extra = { dashGates: 0 };
  b.innerHTML = `<div class="sign2" aria-live="polite"><p class="q" lang="it">&nbsp;</p><p class="qe">&nbsp;</p></div><div class="drive">${art.horizon(r)}<canvas></canvas><div class="rider">${art.scooterBack(A.S.look)}</div></div><div class="lanes">${[0, 1, 2].map(i => `<button class="lane" data-l="${i}" lang="it"></button>`).join('')}</div>`;
  const cv = $('canvas', b), c = cv.getContext('2d'), rider = $('.rider', b), ls = $$('.lane', b); let W = 0, H = 0, hy = 0;
  const fit = () => { const R = $('.drive', b).getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = R.width; H = R.height; hy = H * .36; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); $('.horizon', b).style.height = hy + 2 + 'px'; place(); };
  const place = () => { rider.style.setProperty('--x', (lane - 1) * W * .286 + 'px'); ls.forEach((l, i) => l.classList.toggle('sel', i === lane)); };
  const kinds = { 0: ['cactus', 'lemon', 'olive', 'column'], 1: ['lemon', 'olive', 'umbrella'], 2: ['pine', 'column', 'cypress'], 3: ['cypress', 'sunflower', 'vines'], 4: ['wheat', 'cypress', 'cheese'], 5: ['lemon', 'umbrella', 'olive'], 6: ['cypress', 'palina', 'olive'], 7: ['fir', 'hut', 'fir'] }[r].map(art.sprite);
  const things = [...Array(18)].map((_, i) => ({ z: i * 1.6 + 1, s: i % 2 ? 1 : -1, o: 1.24 + Math.random() * .5, i: kinds[i % kinds.length] }));
  const go = l => { if (g.paused || g.over || l < 0 || l > 2) return; if (l === lane) { if (state === 'run') boost = true; return; } rider.style.setProperty('--t', (l > lane ? 9 : -9) + 'deg'); setTimeout(() => rider.style.setProperty('--t', '0deg'), 170); lane = l; A.fx('tap'); place(); };
  $('.lanes', b).onclick = e => { const l = e.target.closest('.lane'); if (l) go(+l.dataset.l); };
  let px = null; const dr = $('.drive', b); dr.onpointerdown = e => { px = e.clientX; }; dr.onpointerup = e => { if (px === null) return; const d = e.clientX - px, R = dr.getBoundingClientRect(); px = null; if (Math.abs(d) > 24) go(clamp(lane + Math.sign(d), 0, 2)); else go(clamp(Math.floor((e.clientX - R.left) / R.width * 3), 0, 2)); };
  const key = e => { if (e.key === 'ArrowLeft') go(lane - 1); else if (e.key === 'ArrowRight') go(lane + 1); else if (e.key === 'ArrowUp') go(lane); else if (/^[1-3]$/.test(e.key)) go(e.key - 1); }; addEventListener('keydown', key); addEventListener('resize', fit); A.onLeave(() => { removeEventListener('keydown', key); removeEventListener('resize', fit); });
  const ask = () => { if (Q.length < 2) Q.push(...roadQs(g.n)); const same = q && q.pre + q.post; q = Q.splice(Math.max(0, Q.findIndex(x => x.pre + x.post !== same)), 1)[0]; z = 17; boost = false; state = 'run'; mark = null; $('.q', b).innerHTML = gapHtml(q); $('.qe', b).textContent = q.en; ls.forEach((l, i) => { l.className = 'lane'; l.textContent = q.opts[i].t; l.style.fontSize = q.opts[i].t.length > 11 ? '14px' : q.opts[i].t.length > 8 ? '16px' : ''; }); place(); };
  const pass = () => {
    const ok = !!q.opts[lane].ok, right = q.opts.findIndex(o => o.ok); mark = { ok, right, lane }; state = 'rest'; $('.q', b).innerHTML = gapHtml(q, q.opts[right].t, ok ? 'right' : 'wrong'); ls[right].classList.add('right'); if (!ok) ls[lane].classList.add('wrong');
    if (ok) { good(q.x, boost ? 15 : 10, 2); g.extra.dashGates = g.right; rest = .55; } else { miss(q.x); shake = .4; rest = 2; if (Q.length < 40) Q.splice(3, 0, { ...q, opts: shuffle(q.opts) }); } A.say(q.full); if (g.lives <= 0 || g.goal && g.done >= g.goal) end();
  };
  const strip = (z0, z1, l, rr, col) => { const a = 1 / (1 + z0), d = 1 / (1 + z1), y0 = hy + (H - hy) * a + .8, y1 = hy + (H - hy) * d; c.fillStyle = col; c.beginPath(); c.moveTo(W / 2 + l * W * a, y0); c.lineTo(W / 2 + rr * W * a, y0); c.lineTo(W / 2 + rr * W * d, y1); c.lineTo(W / 2 + l * W * d, y1); c.fill(); };
  const draw = () => {
    c.clearRect(0, 0, W, H); c.fillStyle = L[1]; c.fillRect(0, hy, W, H - hy);
    for (let i = 22; i >= 0; i--) { const a = Math.max(-.25, i * 1.5 - off % 3), d = i * 1.5 + 1.5 - off % 3; if (d < -.25) continue; const e = i % 2; strip(a, d, -3, 3, e ? L[2] : L[3]); strip(a, d, -.54, .54, e ? '#f0402f' : '#fff'); strip(a, d, -.5, .5, e ? '#4b4856' : '#524f5e'); if (e) { strip(a, d, -.174, -.16, '#fff'); strip(a, d, .16, .174, '#fff'); } }
    const all = [...things.map(t => ({ z: t.z, t })), ...(z > -.4 && q ? [{ z, gate: 1 }] : [])].sort((a, d) => d.z - a.z);
    for (const o of all) {
      const s = 1 / (1 + Math.max(-.5, o.z)), y = hy + (H - hy) * s;
      if (o.t) { if (!o.t.i.complete || s > 2) continue; const w = W * .52 * s, h = w * .917; c.drawImage(o.t.i, W / 2 + o.t.s * o.t.o * W * .5 * s - w / 2, y - h * .945, w, h); continue; }
      const u = W * s, top = y - u * .47; c.fillStyle = '#2a2540'; for (const e of [-.55, .52]) c.fillRect(W / 2 + e * u, top, u * .03, u * .47); c.fillRect(W / 2 - .55 * u, top, 1.1 * u, u * .028);
      q.opts.forEach((p, i) => { const x = W / 2 + (i - 1) * u / 3, w = u * .31, h = u * .17; c.fillStyle = mark ? (i === mark.right ? '#1c9a5b' : i === mark.lane ? '#e23325' : '#7d7a90') : '#1c48cf'; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, top + u * .035, w, h, u * .022) : c.rect(x - w / 2, top + u * .035, w, h); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = u * .009; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.min(.085, .27 / (p.t.length * .56)) * u}px Rubik, sans-serif`; c.fillText(p.t, x, top + u * .035 + h / 2); });
    }
  };
  fit(); $('.q', b).textContent = 'Steer into the right answer'; $('.qe', b).textContent = 'Tap your own lane again to go faster';
  rest = 1.6; loop(dt => {
    const T = clamp(6.6 - g.done * .1, 3.6, 6.6), v = 17 / T * (state === 'run' ? (boost ? 3.4 : 1) : mark && !mark.ok ? .35 : 1.2); off += v * dt; if (q) z -= v * dt;
    for (const t of things) { t.z -= v * dt; if (t.z < -.45) { t.z += 28.8; t.o = 1.24 + Math.random() * .5; } } if (state === 'run' && z <= .12) pass(); if (state === 'rest') { rest -= dt; if (rest <= 0) ask(); }
    shake = Math.max(0, shake - dt); dr.style.transform = shake && !A.calm ? `translate(${Math.sin(shake * 90) * 5}px,0)` : ''; draw();
  });
};

/* ---------- Old Radio ---------- */
const radio = (g, b) => {
  const N = g.lvl ? g.n : A.reach(), W = words(g.n), top = N < 5 ? 20 : N < 10 ? 100 : 999, P = shuffle(A.pairs.filter(p => !A.unclear?.some(w => w === p[0] || w === p[2]))), St = shuffle(g.lvl ? A.stops[g.n].sents : A.stops.slice(0, N + 1).flatMap(s => s.sents)); let q = null, left = 0, full = 1, busy = true, i = 0;
  g.goal = g.lvl ? 12 : 0; g.lives = g.max = 4; g.clean = () => g.lives >= 3;
  b.innerHTML = `<div class="set">${art.radio()}</div><h1 class="lead">&nbsp;</h1><div class="opts tall"></div><div class="acts"><button class="btn ghost" id="again">${ic('sound')} Again</button><button class="btn ghost" id="slowly">${ic('slow')} Slowly</button></div>`;
  const kinds = ['pair', 'num', 'word', 'pair', 'sent', 'num'];
  const make = () => {
    const k = kinds[i++ % kinds.length];
    if (k === 'pair') { const [a, am, c, cm] = P[i % P.length], f = Math.random() < .5; return { say: f ? a : c, ask: 'Which word is it?', x: { it: f ? a : c, en: f ? am : cm }, opts: shuffle([{ t: a, e: am, ok: f }, { t: c, e: cm, ok: !f }]) }; }
    if (k === 'num') { const n = top > 100 && Math.random() < .5 && A.bigNums ? one(A.bigNums) : Math.floor(Math.random() * (Math.min(top, 100) - 1)) + 1, s = new Set([n]), flip = +String(n).split('').reverse().join(''); if (n > 20 && flip !== n && flip > 9) s.add(flip); while (s.size < 4) s.add(clamp(n + one([-10, 10, 1, -1, 2, -2, 3, 7, -7, 5]), 0, top + 12)); return { say: A.num(n), ask: 'Which number is it?', x: { it: A.num(n), en: String(n) }, opts: shuffle([...s].map(t => ({ t: String(t), ok: t === n }))) }; }
    if (k === 'sent') { const x = St[i % St.length]; return { say: x.it, ask: 'What does it mean?', x, long: 1, opts: shuffle([{ t: x.en, ok: 1 }, ...pick(A.stops[x.n].sents.filter(y => y !== x), 2).map(y => ({ t: y.en }))]) }; }
    const w = W[i % W.length]; return { say: w.it, ask: 'What does it mean?', x: w, opts: shuffle([{ t: w.s, ok: 1 }, ...A.decoys(w, 3).map(y => ({ t: y.s }))]) };
  };
  const next = () => { q = make(); full = left = (q.long ? 10 + q.say.length * .13 : 10) - Math.min(3, g.done * .15); busy = false; $('.lead', b).textContent = q.ask; $('.opts', b).className = 'opts tall ' + (q.opts.length === 4 && !q.long ? 'two' : ''); $('.opts', b).innerHTML = q.opts.map((o, j) => `<button class="opt" data-i="${j}"><span${o.e ? ' lang="it"' : ''}>${esc(o.t)}${o.e ? `<small>${esc(o.e)}</small>` : ''}</span></button>`).join(''); play(); };
  const play = slow => { const s = $('.set', b); s.classList.add('on'); A.say(q.say, slow).then(() => s.classList.remove('on')); };
  const done = async j => {
    if (busy || g.over || g.paused) return; busy = true; const ok = j >= 0 && !!q.opts[j].ok; $$('.opt', b).forEach((o, n) => { o.disabled = true; o.classList.add(q.opts[n].ok ? 'right' : n === j ? 'wrong' : 'dimmed'); });
    if (ok) good(q.x, 10 + Math.round(left / full * 10), 2); else { miss(q.x); $('.lead', b).innerHTML = `<span lang="it">${esc(q.x.it)}</span>`; play(true); } if (g.lives <= 0 || g.goal && g.done >= g.goal) return end(); await hold(ok ? 650 : 2300); next();
  };
  $('.opts', b).onclick = e => { const o = e.target.closest('.opt'); if (o) done(+o.dataset.i); }; $('#again', b).onclick = () => play(); $('#slowly', b).onclick = () => play(true);
  const key = e => { if (/^[1-4]$/.test(e.key) && q?.opts[e.key - 1]) done(e.key - 1); }; addEventListener('keydown', key); A.onLeave(() => removeEventListener('keydown', key));
  next(); loop(dt => { if (busy) return; left -= dt; $('.needle', b).style.transform = `translateX(${(1 - left / full) * 77}px)`; if (left <= 0) done(-1); });
};

/* ---------- Express Train ---------- */
const hills = `<svg class="hills" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34c60-30 110-24 170-6 70-34 140-26 220 4v28Z" fill="#8fd0a0"/><path d="M0 60V48c90-20 160-10 230 0 60-14 110-12 160-4v16Z" fill="#5fb37a"/></svg>`;
const train = (g, b) => {
  const src = g.lvl ? A.stops[g.n].sents : A.stops.slice(Math.max(0, A.reach() - 9), A.reach() + 1).flatMap(s => s.sents), due = new Set(A.due()); let list = shuffle(src).sort((a, c) => due.has(c.id) - due.has(a.id)).slice(0, 30); if (g.lvl) list = shuffle(list).sort((a, c) => a.it.length - c.it.length); let busy = false, skips = 0;
  g.goal = g.lvl ? 7 : 0; g.clock = g.lvl ? 130 : 75; g.clean = () => skips === 0; let i = 0;
  const next = () => {
    const x = list[i++ % list.length], { target, units } = A.wordTiles(x, 2), want = target.join(' '); busy = false;
    b.innerHTML = `<h1 class="lead">Build the train</h1><div class="ask"><p>${esc(x.en)}</p></div><div class="yard">${hills}</div><div class="acts"><button class="btn ghost" id="undo">Undo</button><button class="btn ghost" id="hint">${ic('sound')} Hint</button><button class="btn ghost" id="skip">Skip</button></div>`;
    const T = A.tiles($('.yard', b), units, { join: ' ', wagons: true, onChange: async (v, any, line) => {
      if (busy || !any || v.split(' ').length !== target.length) return; if (A.norm(v) !== A.norm(want)) { line.classList.add('shake'); setTimeout(() => line.classList.remove('shake'), 400); A.fx('bad'); return; }
      busy = true; $('.yard', b).inert = true; line.classList.add('right'); good(x, 10 * target.length, 2); if (!g.lvl) g.clock += Math.max(3, 5 + target.length - g.done * .5); A.say(x.it); if (g.goal && g.done >= g.goal) return end(); await hold(650); line.classList.add('leave-left'); A.fx('horn'); await hold(480); next();
    } });
    $('#undo', b).onclick = () => { if (!busy) T.undo(); }; $('#hint', b).onclick = () => { if (busy) return; g.clock -= 5; A.toast('5 seconds for a listen'); A.say(x.it); };
    $('#skip', b).onclick = async () => { if (busy) return; busy = true; skips++; miss(x); const y = $('.yard', b); y.inert = true; y.innerHTML = `${hills}<div class="line train right">${art.loco()}${target.map(w => `<button class="wagon" lang="it">${esc(w)}</button>`).join('')}</div><p class="said" role="status">This is how it goes.${g.lvl ? ' It comes back in a moment.' : ''}</p>`; A.say(x.it); if (g.lvl && list.length < 60) list.splice(i + 2, 0, x); await hold(2400 + target.length * 150); next(); };
  };
  next(); loop(clock);
};

/* ---------- Pizzeria ---------- */
const TOP = { pomodoro: 'tomato', mozzarella: 'mozzarella', funghi: 'mushrooms', prosciutto: 'ham', olive: 'olives', cipolla: 'onion', peperoni: 'peppers', basilico: 'basil', acciughe: 'anchovies', carciofi: 'artichokes', rucola: 'rocket', 'salame piccante': 'spicy salami' };
const DRINKS = [['un\'acqua', 'a water', '💧'], ['una birra', 'a beer', '🍺'], ['un vino rosso', 'a red wine', '🍷'], ['un\'aranciata', 'an orangeade', '🍊']];
const pizza = (g, b) => {
  const base = ['pomodoro', 'mozzarella', 'basilico'], more = art.toppings.filter(t => !base.includes(t)), join = (a, e) => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ` ${e} ` + a[a.length - 1];
  let o = null, on = new Set(), drink = -1, left = 0, full = 1, busy = true, k = 0, read = false, perfect = 0; const had = new Set();
  g.goal = g.lvl ? 6 : 0; g.lives = g.max = 3; g.clean = () => perfect >= 5; g.extra = { perfect: 0 };
  b.innerHTML = `<div class="shop"><div class="who"></div><div class="bubble"><p class="say" lang="it" aria-live="polite"></p><div class="bubs"><button class="round sound" aria-label="Hear the order">${ic('sound')}</button><button class="round slow" aria-label="Hear it slowly">${ic('slow')}<small>slow</small></button><button class="link" id="read">Show text</button></div><div class="bar pat"><i></i></div></div></div><div class="oven"><div class="piebox"></div><div class="drinks" hidden></div></div><div class="tops">${art.toppings.map(t => `<button class="top" data-t="${t}" aria-pressed="false">${art.topping(t)}<span lang="it">${t}</span></button>`).join('')}</div><div class="acts"><button class="btn ghost" id="menu">Menu</button><button class="btn go" id="serve">Serve it</button></div>`;
  const say = $('.say', b), order = () => {
    /* the orders are a fixed list, so each one has its own recording */
    const n = k + (g.lvl ? 0 : 2), size = n < 1 ? 1 : n < 4 ? 2 : 3, less = n > 1 && Math.random() < .7, thirsty = !g.lvl && n > 4 || g.lvl && k > 3 && size === 3;
    const fits = A.orders.filter(q => q[1].length === size && !!q[2] === less && (q[3] >= 0) === thirsty), fresh = fits.filter(q => !had.has(q)), [oi, add, cutx, dr] = one(fresh.length ? fresh : fits), cut = cutx || null, op = [['Vorrei una pizza con', "I'd like a pizza with"], ['Per me una pizza con', 'For me a pizza with'], ['Buonasera! Una pizza con', 'Good evening! A pizza with']][oi];
    had.add(fits.find(q => q[1] === add));
    return { want: new Set([...base.filter(t => t !== cut), ...add]), dr, add, cut, it: `${op[0]} ${join(add, 'e')}${cut ? `, ma senza ${cut}` : ''}${dr >= 0 ? `, e ${DRINKS[dr][0]}` : ''}, per favore.`, en: `${op[1]} ${join(add.map(t => TOP[t]), 'and')}${cut ? `, but without ${TOP[cut]}` : ''}${dr >= 0 ? `, and ${DRINKS[dr][1]}` : ''}, please.` };
  };
  const show = () => { $('.piebox', b).innerHTML = art.pizza(on); $$('.top', b).forEach(t => { const x = on.has(t.dataset.t); t.classList.toggle('on', x); t.setAttribute('aria-pressed', x); }); $$('.drinks button', b).forEach((d, i) => d.classList.toggle('on', i === drink)); };
  const next = () => {
    o = order(); on = new Set(base); drink = -1; read = false; busy = false; full = left = clamp(46 - k * 2.4, 24, 46); say.innerHTML = '<span class="dots">. . .</span>'; $('#read', b).hidden = false; $('.who', b).innerHTML = art.guest(k); $('.who', b).className = 'who in'; $('.tops', b).classList.toggle('blind', k > 2 || !g.lvl && (A.S.hi.pizza || 0) > 150);
    const d = $('.drinks', b); d.hidden = o.dr < 0; d.innerHTML = o.dr < 0 ? '' : DRINKS.map(([t, , p], i) => `<button data-d="${i}" lang="it"><i aria-hidden="true">${p}</i>${t}</button>`).join(''); show(); A.say(o.it);
  };
  $('.tops', b).onclick = e => { const t = e.target.closest('.top'); if (!t || busy || g.paused) return; const n = t.dataset.t; if (on.has(n)) on.delete(n); else on.add(n); A.fx('tap'); show(); };
  $('.drinks', b).onclick = e => { const d = e.target.closest('[data-d]'); if (!d || busy) return; drink = drink === +d.dataset.d ? -1 : +d.dataset.d; A.fx('tap'); show(); };
  $('.sound', b).onclick = () => o && A.say(o.it); $('.slow', b).onclick = () => o && A.say(o.it, true); $('#read', b).onclick = () => { read = true; say.textContent = o.it; $('#read', b).hidden = true; };
  $('#menu', b).onclick = () => { const t = $('.tops', b); t.classList.add('peek'); setTimeout(() => t.classList.remove('peek'), 2600); };
  const serve = async late => {
    if (busy || g.over || g.paused) return; busy = true; const lack = [...o.want].filter(t => !on.has(t)), extra = [...on].filter(t => !o.want.has(t)), dOk = drink === o.dr, ok = !late && !lack.length && !extra.length && dOk; $('#read', b).hidden = true; k++;
    say.innerHTML = `${esc(o.it)}<small>${esc(o.en)}</small>`; const face = $('.who', b);
    if (ok) { if (!read) perfect++; g.extra.perfect = perfect; good({ it: o.it, en: o.en }, read ? 15 : 20 + Math.round(left / full * 15)); face.classList.add('yay'); A.say(one(['Grazie! Che buona!', 'Perfetto, grazie!', 'Mmm, buonissima!'])); await hold(1900); }
    else { miss({ it: o.it, en: o.en }); face.classList.add('nay'); const p = late ? ['Too slow, the customer left.'] : [lack.length ? 'Missing: ' + lack.map(t => `${t} (${TOP[t]})`).join(', ') + '.' : '', extra.length ? 'Not wanted: ' + extra.map(t => `${t} (${TOP[t]})`).join(', ') + '.' : '', !dOk ? (o.dr >= 0 ? `The drink was ${DRINKS[o.dr][0]} (${DRINKS[o.dr][1]}).` : '') : '']; say.innerHTML = `${esc(o.it)}<small class="off">${esc(p.filter(Boolean).join(' '))}</small>`; $$('.top', b).forEach(t => { if (lack.includes(t.dataset.t) || extra.includes(t.dataset.t)) t.classList.add('off'); }); A.say(late ? 'Mi dispiace, devo andare.' : 'Ma no! Non è la mia pizza!'); await hold(4200); $$('.top', b).forEach(t => t.classList.remove('off')); }
    if (g.lives <= 0 || g.goal && (g.done >= g.goal || k >= g.goal + 2)) return end(); face.className = 'who out'; await hold(350); next();
  };
  $('#serve', b).onclick = () => serve(false); next(); loop(dt => { if (busy) return; left -= dt; const i = $('.pat i', b); i.style.width = left / full * 100 + '%'; i.classList.toggle('low', left < full * .3); if (left <= 0) serve(true); });
};

const cloudy = `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M46 74c-26 0-26-34 0-34 0-30 42-38 54-14 18-24 62-14 62 16 28-4 34 32 8 32Z" fill="#fff"/><g fill="#ffd23e"><rect x="26" y="88" width="62" height="24" rx="12"/><rect x="112" y="98" width="66" height="24" rx="12"/></g><path d="M40 100h34M126 110h38" stroke="#1d1633" stroke-width="5" stroke-linecap="round"/></svg>`;
const G = A.games = {
  memory: { t: 'Memory', d: 'Pair words with their meaning', how: 'Turn two tiles at a time and pair each Italian word with its meaning.', goal: 'find 12 pairs before the clock runs out.', at: 0, run: memory, pict: () => `<div class="tilefan">${art.tile()}${art.tile()}${art.tile()}</div>` },
  rain: { t: 'Word Rain', d: 'Catch words before they land', how: 'Words fall from the sky. Tap the meaning before they hit the roofs. Halfway through, it flips.', goal: 'catch 24 words.', at: 1, run: rain, pict: () => cloudy },
  train: { t: 'Express Train', d: 'Couple words into sentences', how: 'Put the carriages in the right order. The train leaves the moment the sentence is right.', goal: 'send off 7 trains.', at: 2, run: train, pict: () => art.loco() },
  dash: { t: 'Scooter Dash', d: 'Steer into the right form', how: 'Steer into the lane with the right answer. Tap your own lane again to go faster.', goal: 'pass 14 gates.', at: 3, run: dash, pict: () => art.scooterBack(A.S.look) },
  radio: { t: 'Old Radio', d: 'Tell similar sounds apart', how: 'Listen closely. Words that sound alike, numbers and whole sentences come over the air.', goal: 'tune in 12 times.', at: 4, run: radio, pict: () => art.radio() },
  pizza: { t: 'Pizzeria', d: 'Take orders by ear', how: 'Every order starts as a margherita: tomato, mozzarella and basil. Listen, then add what they want and take off what they don\'t.', goal: 'serve 6 customers.', at: 5, run: pizza, pict: () => art.pizza(new Set(['pomodoro', 'mozzarella', 'basilico', 'olive'])) }
};

/* ---------- bosses ---------- */
const bossQs = r => {
  const st = A.stops.slice(r * 5, r * 5 + 5), dr = shuffle(st.flatMap(s => s.drills.filter(d => !d.eng))), ws = shuffle(st.flatMap(s => s.words)), sn = shuffle(st.flatMap(s => s.sents)), du = shuffle(A.regions[r].duel), out = []; let i = 0;
  const kinds = [() => { const d = dr[i % dr.length]; return d.quiz ? { x: d, ask: d.pre, opts: shuffle(d.o.map((t, j) => ({ t, it: 1, ok: !j }))), say: d.o[0], t: 13 } : { x: d, ask: 'Fill the gap', gap: fromDrill(d), en: d.en, say: A.full(d), t: 13 }; }, () => { const w = ws[i % ws.length]; return { x: w, ask: 'How do you say it?', big: w.en, pic: w.pic, opts: shuffle([{ t: w.it, it: 1, ok: 1 }, ...A.decoys(w, 2).map(y => ({ t: y.it, it: 1 }))]), say: w.it, t: 10 }; }, () => { const x = sn[i % sn.length]; return { x, ask: 'What did he say?', hear: x.it, opts: shuffle([{ t: x.en, ok: 1 }, ...pick(A.stops[x.n].sents.filter(y => y !== x), 2).map(y => ({ t: y.en }))]), say: '', t: 15 }; }];
  for (let k = 0; k < 40; k++) { i = k; if (k % 3 === 2) { const l = du[Math.floor(k / 3) % du.length]; out.push({ duel: l, x: { it: l.ok, en: l.okEn }, ask: 'Answer him!', opts: shuffle([{ t: l.ok, it: 1, ok: 1 }, ...l.no.map(t => ({ t, it: 1 }))]), say: l.ok, t: 22 }); } else out.push(kinds[(k - Math.floor(k / 3)) % 3]()); }
  return out;
};
A.bossGo = r => {
  A.unsheet(); A.sweep(); const R = A.regions[r], n = A.S.bag.heart; let extra = false;
  const p = A.layer(`<header class="gtop"><button class="round" id="quit" aria-label="Back">${ic('x')}</button></header><div class="gintro">${art.boss(r)}<h1>${esc(R.boss)}</h1><p>${esc(R.who)}</p><p class="target">Beat him with everything you learned in ${esc(R.name)}. You have <b>4 hearts</b>.</p>${n ? `<button class="chip" id="xh" aria-pressed="false">${art.heart()} Take an extra heart (you have ${n})</button>` : ''}</div><footer class="pfoot"><div class="acts"><button class="btn go" id="begin">Face him</button></div></footer>`, 'game intro bossy');
  p.style.setProperty('--sky', art.looks[r][3][3]); $('#quit', p).onclick = A.shut; if (n) $('#xh', p).onclick = e => { extra = !extra; e.currentTarget.setAttribute('aria-pressed', extra); }; $('#begin', p).onclick = () => fight(r, extra); $('#begin', p).focus({ preventScroll: true });
};
const fight = (r, extra) => {
  if (extra) { A.S.bag.heart--; A.save(); } const R = A.regions[r], Q = bossQs(r), HP = 15; let hp = HP, i = 0, q = null, left = 0, full = 1, busy = true;
  const p = A.layer(`<header class="gtop"><button class="round" id="quit" aria-label="Pause">${ic('x')}</button><div class="hp"><span>${esc(R.boss)}</span><div class="bar"><i style="width:100%"></i></div></div><div class="lives"></div><div class="score" hidden><b></b><span class="mult"></span></div></header><div class="goalbar" hidden><i></i><span></span></div><div class="gbody"><div class="ring"><div class="foe">${art.boss(r)}<span class="dmg"></span></div><div class="bubble"><p class="say" lang="it"></p></div></div><div class="bar pat"><i></i></div><div class="round2"></div></div>`, 'game bossy fight');
  p.style.setProperty('--sky', art.looks[r][3][3]);
  g = { name: 'boss', p, b: $('.gbody', p), score: 0, combo: 0, best: 0, right: 0, wrong: 0, done: 0, goal: 0, lives: extra ? 5 : 4, max: extra ? 5 : 4, missed: [], bad: new Set(), t0: Date.now(), over: false, paused: false }; const me = g; $('#quit', p).onclick = pause; hud();
  const say = $('.say', p), foe = $('.foe', p), box = $('.round2', p);
  const next = () => {
    q = Q[i++ % Q.length]; busy = false; full = left = q.t; foe.className = 'foe';
    say.innerHTML = q.duel ? esc(q.duel.it) : q.hear ? `<button class="round sound" aria-label="Listen again">${ic('sound')}</button>` : '<span class="dots">. . .</span>'; if (q.duel) A.say(q.duel.it); if (q.hear) { A.say(q.hear); $('.sound', say).onclick = () => A.say(q.hear); }
    const o = q.gap ? q.gap.opts.map(x => ({ ...x, it: 1 })) : q.opts; q.o = o;
    box.innerHTML = `<h1 class="lead">${esc(q.ask)}</h1>${q.gap ? `<p class="gapline" lang="it">${gapHtml(q.gap)}</p><p class="sub">${esc(q.en)}</p>` : q.big ? `<div class="ask">${q.pic ? `<span class="pic s" aria-hidden="true">${q.pic}</span>` : ''}<p>${esc(q.big)}</p></div>` : ''}<div class="opts">${o.map((x, j) => `<button class="opt" data-i="${j}"><span${x.it ? ' lang="it"' : ''}>${esc(x.t)}</span></button>`).join('')}</div>`; $('.opts', box).onclick = e => { const x = e.target.closest('.opt'); if (x) hit(+x.dataset.i); };
  };
  const hit = async j => {
    if (busy || me.over || me.paused) return; busy = true; const ok = j >= 0 && !!q.o[j].ok; $$('.opt', box).forEach((x, n) => { x.disabled = true; x.classList.add(q.o[n].ok ? 'right' : n === j ? 'wrong' : 'dimmed'); });
    if (ok) {
      good(q.x, 10, 2); const d = (q.duel ? 2 : 1) + (g.combo % 4 === 0 ? 1 : 0); hp = Math.max(0, hp - d); $('.hp i', p).style.width = hp / HP * 100 + '%'; foe.classList.add('ouch'); $('.dmg', p).textContent = '-' + d; A.fx('hit');
      say.innerHTML = `${esc(R.hit[0])}<small>${esc(R.hit[1])}</small>`; if (q.say) A.say(q.say); if (hp <= 0) return win(); await hold(q.duel ? 1700 : 1150);
    } else {
      miss(q.x); foe.classList.add('gloat'); say.innerHTML = `${esc(R.miss[0])}<small>${esc(R.miss[1])}</small>`; if (q.gap) $('.gapline', box).innerHTML = gapHtml(q.gap, q.gap.opts.find(o => o.ok).t, 'wrong'); if (q.hear) box.prepend(el(`<p class="gapline" lang="it">${esc(q.hear)}</p>`)); if (q.duel) box.prepend(el(`<p class="sub">He said: ${esc(q.duel.en)}</p>`)); A.say(q.say || q.hear);
      if (g.lives <= 0) return lose(); await hold(3000);
    } next();
  };
  const leave = async () => { me.over = true; await A.wait(1300); if (g !== me) return false; g = null; A.hush(); A.bump('m', Math.min(9e5, Date.now() - me.t0)); return true; };
  const win = async () => {
    foe.classList.add('down'); say.innerHTML = `${esc(R.end[0])}<small>${esc(R.end[1])}</small>`; setTimeout(() => A.say(R.end[0]), 900); await A.wait(1500); if (!await leave()) return; const S = A.S, first = !S.boss[r], stars = me.lives >= me.max - 1 ? 3 : me.lives > 1 ? 2 : 1; S.boss[r] = Math.max(S.boss[r] || 0, stars); const x = first ? 100 : 40, c = first ? 100 : 25; A.gain(x, c); A.audit(); A.save(true); A.fx('level'); const more = r < 7;
    A.endScreen({ title: more ? `${esc(R.boss)} is beaten!` : 'You crossed Italy!', sub: more ? (first ? `${esc(A.regions[r + 1].name)} is open. New stamp in your passport.` : 'Beaten again, just for fun.') : 'From the first ciao in Palermo to the top of the Alps. Now go and talk to people. You are ready.', stars, party: true, stats: [['XP', '+' + x], ['Coins', '+' + c], ['Best combo', me.best]], body: A.saySome(me.missed), acts: [['Map', A.shut], ...(more ? [[`On to ${A.regions[r + 1].name}`, () => { A.region = r + 1; A.shut(); }]] : [])] });
  };
  const lose = async () => { if (!await leave()) return; const ids = me.missed.map(x => x.id).filter(Boolean); A.gain(me.right * 2); A.audit(); A.save(true); A.fx('bad'); A.endScreen({ title: `${esc(R.boss)} wins this one`, mood: 'sad', sub: `He had ${hp} of ${HP} points left. Try as often as you like.`, body: A.saySome(me.missed), acts: [['Map', A.shut], ...(ids.length > 1 ? [['Practice these', () => A.review(ids)]] : []), ['Fight again', () => A.bossGo(r)]] }); };
  const key = e => { if (/^[1-3]$/.test(e.key) && q?.o[e.key - 1]) hit(e.key - 1); }; addEventListener('keydown', key); A.onLeave(() => removeEventListener('keydown', key));
  next(); loop(dt => { if (busy) return; left -= dt; const t = $('.pat i', p); t.style.width = Math.max(0, left / full * 100) + '%'; t.classList.toggle('low', left < full * .3); if (left <= 0) hit(-1); });
};
}
