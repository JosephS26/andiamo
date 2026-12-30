/* The level player: builds a queue of small exercises, runs them, and celebrates. */
{
const A = window.A, { $, $$, esc, md, art, shuffle, pick, one } = A;
const ic = art.icon;
const PLAY = 'andiamo.play';
let X = null, tidy = [], token = 0;
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
A.el = el;

/* ---------- the full-screen layer shared by levels and games ---------- */
A.layer = (html, cls = '') => { const p = $('#play'); p.className = 'play ' + cls; p.innerHTML = html; p.hidden = false; $('#app').inert = true; return p; };
A.onLeave = f => tidy.push(f);
A.sweep = () => { tidy.forEach(f => { try { f(); } catch { /* already gone */ } }); tidy = []; };
A.shut = () => { token++; A.sweep(); A.hush(); A.stopListening(); X = null; try { localStorage.removeItem(PLAY); } catch { /* no storage */ } const p = $('#play'); p.hidden = true; p.innerHTML = ''; $('#app').inert = false; A.changed(true); };
A.sheet = (html, cls = '') => {
  const s = $('#sheet'); s.innerHTML = `<div class="dim" data-close></div><section class="panel ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</section>`; s.hidden = false; $('.panel', s).focus({ preventScroll: true });
  s.onclick = e => { if (e.target.closest('[data-close]')) A.unsheet(); }; return s;
};
A.unsheet = () => { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; };
A.toast = (h, ms = 2600) => { const t = el(`<div class="toast">${h}</div>`); $('#toast').append(t); setTimeout(() => t.remove(), ms); };
A.confetti = root => {
  if (A.calm) return; const c = ['#f0402f', '#ffc62b', '#1c48cf', '#2fa07a', '#ff9ab0', '#fff'], b = el('<div class="confetti" aria-hidden="true"></div>');
  for (let i = 0; i < 46; i++) b.append(el(`<i style="left:${Math.random() * 100}%;background:${c[i % 6]};animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.4}s;--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 900 - 450}deg"></i>`));
  root.append(b); setTimeout(() => b.remove(), 3800);
};

/* ---------- grammar cards ---------- */
const table = rows => { const n = Math.max(...rows.map(r => r.length)); return `<div class="scroll"><table class="${n > 3 ? 'wide' : ''}">${rows.map(r => `<tr>${r.map(c => A.cellSay(c, r)).join('')}${'<td></td>'.repeat(n - r.length)}</tr>`).join('')}</table></div>`; };
A.card = c => {
  let h = `<h2>${esc(c.h)}</h2>`, rows = [];
  const flush = () => { if (rows.length) { h += table(rows); rows = []; } };
  for (const l of c.b) {
    if (l[0] === '|') { rows.push(l.slice(1).split('|').map(x => x.trim())); continue; }
    flush();
    if (l[0] === '-') { const i = l.lastIndexOf(' = '), it = l.slice(2, i).replace(/\*\*/g, ''); h += `<button class="eg" data-say="${esc(it)}">${ic('sound')}<span><b lang="it">${md(l.slice(2, i))}</b><small>${esc(l.slice(i + 3))}</small></span></button>`; }
    else h += `<p>${A.mdSay(l)}</p>`;
  }
  flush(); return h;
};

/* ---------- queues ---------- */
const S5 = (a, f) => a.flatMap((_, i) => (i % 5 ? [] : f(a.slice(i, i + 5))));
A.queue = (n, k) => {
  const s = A.stops[n], ids = a => a.map(x => x.id);
  if (k === 0 || k === 2) {
    const w = ids(s.words.slice(k === 0 ? 0 : 10, k === 0 ? 10 : 20));
    return [...S5(w, c => [...c.map(id => ({ t: 'guess', id })), ...shuffle(c).map((id, i) => ({ t: i % 5 === 3 ? 'hear' : 'spell', id }))]), { t: 'match', ids: w.slice(0, 5) }, { t: 'match', ids: w.slice(5) }];
  }
  if (k === 1) return [...s.cards.flatMap((_, c) => [{ t: 'card', n, c }, ...s.drills.filter(d => d.card === c).map(d => ({ t: 'gap', id: d.id }))]), ...ids(pick(s.sents, 2)).map(id => ({ t: 'build', id }))];
  if (k === 3) return [...s.sents].slice(0, 8).sort((a, b) => a.it.length - b.it.length).map(x => ({ t: 'build', id: x.id }));
  const a = shuffle(s.sents.slice(0, 6)), b = s.sents.slice(6);
  return [...a.slice(0, 2).map(x => ({ t: 'mean', id: x.id })), ...b.slice(0, 3).map(x => ({ t: 'dict', id: x.id })), ...a.slice(2, 5).map(x => ({ t: 'speak', id: x.id })), ...b.slice(3, 5).map(x => ({ t: 'dict', id: x.id })), ...b.slice(5).concat(a[5]).map(x => ({ t: 'speak', id: x.id }))];
};
A.reviewQueue = ids => shuffle(ids).map(id => {
  const x = A.items[id], r = A.S.srs[id]?.[3] || 0;
  if (x.kind === 'd') return { t: 'gap', id };
  if (x.kind === 'w') return { t: r < 2 ? one(['spell', 'hear', 'pick']) : one(['type', 'spell', 'type', 'hear']), id };
  return { t: r < 2 ? one(['build', 'mean', 'dict']) : one(['dict', 'speak', 'build']), id };
});
A.testQueue = (from, to) => {
  const st = A.stops.slice(from, to), w = pick(st.flatMap(s => s.words), 5), d = pick(st.flatMap(s => s.drills.filter(x => !x.quiz)), 4), x = pick(st.flatMap(s => s.sents), 3);
  return shuffle([...w.map((i, k) => ({ t: k < 3 ? 'spell' : 'hear', id: i.id })), ...d.map(i => ({ t: 'gap', id: i.id })), ...x.map(i => ({ t: 'build', id: i.id }))]);
};

/* ---------- running a level ---------- */
A.play = cfg => { A.unsheet(); X = { i: 0, right: 0, asked: 0, miss: 0, combo: 0, best: 0, tried: {}, known: {}, t0: Date.now(), xp: 0, ...cfg }; frame(); show(); };
A.resume = () => {
  try { const r = JSON.parse(localStorage.getItem(PLAY)); if (r && Date.now() - r.at < 15 * 60e3 && r.x.i < r.x.q.length) { X = r.x; X.t0 = Date.now() - (r.at - X.t0); frame(); show(); return true; } } catch { /* nothing to resume */ } return false;
};
A.stageGo = (n, k) => {
  if (k === 5) return A.game(A.stops[n].game, { n });
  A.play({ kind: 'stage', n, k, title: `${A.stops[n].city}: ${A.stages[k].t}`, q: A.queue(n, k) });
};
const keepPlace = () => { try { localStorage.setItem(PLAY, JSON.stringify({ at: Date.now(), x: X })); } catch { /* no storage */ } };
const frame = () => {
  const p = A.layer(`<header class="ptop"><button class="round" id="quit" aria-label="Leave this level">${ic('x')}</button><div class="road" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i>${art.scooter(A.S.look)}</div><div class="combo" aria-live="polite"></div></header><div class="pbody"><div class="stagebox"></div></div><footer class="pfoot"></footer>`, X.kind === 'review' ? 'fuel' : '');
  $('#quit', p).onclick = quit;
};
const quit = () => {
  const f = $('.pfoot'); if (X.i === 0) return A.shut();
  if ($('.leave')) return;
  f.append(el(`<div class="leave fb soft"><div class="msg">${art.cat('sad', A.S.look)}<div><b>Leave this level?</b><p>What you answered stays in your review. The level starts over.</p></div></div><div class="acts"><button class="btn ghost" id="bye">Leave</button><button class="btn go" id="stay">Keep playing</button></div></div>`));
  $('#bye').onclick = A.shut; $('#stay').onclick = () => $('.leave').remove();
};
const progress = () => { const v = Math.round(X.i / X.q.length * 100), r = $('.road'); r.style.setProperty('--p', v + '%'); r.setAttribute('aria-valuenow', v); $('.combo').innerHTML = X.combo > 1 ? `${art.flame()}<b>${X.combo}</b>` : ''; };
const show = () => {
  const e = X.q[X.i]; token++; A.stopListening();
  if (!e) return finish(); if (X.kind === 'test' && X.miss > 2) return finish();
  keepPlace(); progress();
  let t = e.t;
  if (X.mute) t = { hear: 'pick', dict: 'build', mean: 'gapless' }[t] || t;
  if (t === 'gapless') t = 'mean';
  if (t === 'speak' && (X.noMic || !A.S.set.mic)) t = X.mute ? 'build' : 'dict';
  const b = $('.stagebox'), f = $('.pfoot'); b.className = 'stagebox ex-' + t; b.innerHTML = ''; f.innerHTML = ''; $('.pbody').scrollTop = 0;
  e.at = Date.now(); EX[t](e, b, f, A.items[e.id]);
};
const go = () => { X.i++; show(); };

const PRAISE = ['Esatto!', 'Perfetto!', 'Ottimo!', 'Benissimo!', 'Fantastico!', 'Evvai!', 'Che bello!'];
/* every exercise ends here */
const answer = (ok, o = {}) => {
  const e = X.q[X.i], first = !X.tried[e.id || 'x' + X.i] && !e.re, my = ++token; $('.stagebox').inert = !o.live;
  if (!o.soft) {
    if (first) { X.asked++; if (ok) X.right++; X.tried[e.id || 'x' + X.i] = 1; if (e.id) A.grade(e.id, ok ? (X.known[e.id] ? 3 : o.q ?? 2) : 0); if (X.kind === 'review') A.bump('r'); }
    if (ok) { X.combo++; X.best = Math.max(X.best, X.combo); A.bump('c', X.combo); const x = (first ? 5 : 2) + Math.min(5, Math.floor(X.combo / 3)); X.xp += x; }
    else { X.miss++; X.combo = 0; if (X.kind !== 'test' && (e.re || 0) < 2) X.q.splice(Math.min(X.q.length, X.i + 4), 0, { ...e, re: (e.re || 0) + 1 }); }
    A.fx(ok ? 'good' : 'bad', X.combo); A.buzz(ok ? 12 : 60); progress(); A.save();
  }
  const f = $('.pfoot'), big = ok && !o.soft && X.combo && X.combo % 5 === 0;
  const title = o.title || (ok ? (big ? `${X.combo} di fila!` : one(PRAISE)) : one(['Quasi!', 'Non proprio.', 'Peccato!']));
  f.innerHTML = `<div class="fb ${o.soft ? 'soft' : ok ? 'yes' : 'no'}" role="status"><div class="msg">${art.cat(ok || o.soft ? 'happy' : 'sad', A.S.look)}<div><b>${title}</b>${o.note ? `<p>${esc(o.note)}</p>` : ''}${o.sol ? `<p>${ok ? '' : '<span class="was">Answer: </span>'}<strong lang="it">${esc(o.sol)}</strong>${o.en ? `<br><small>${esc(o.en)}</small>` : ''}</p>` : ''}<p class="why" hidden></p></div>${o.say ? `<button class="round again" aria-label="Hear it again">${ic('sound')}</button>` : ''}</div>
    <div class="acts">${!ok && o.card !== undefined ? '<button class="btn ghost" id="rule">See the rule</button>' : ''}${!ok && o.mine && A.sample ? '<button class="btn ghost" id="why">Why?</button>' : ''}${!ok && o.fair ? '<button class="btn ghost" id="fair">I was right</button>' : ''}<button class="btn go ${ok ? '' : 'red'}" id="next">Continue</button></div></div>`;
  let gone = false; const leave = () => { if (gone || my !== token) return; gone = true; o.exit?.(); if (o.exit && !A.calm) setTimeout(go, 420); else go(); };
  $('#next').onclick = leave; $('#next').focus({ preventScroll: true });
  if ($('.again', f)) $('.again', f).onclick = () => A.say(o.say, true);
  if ($('#rule')) $('#rule').onclick = () => A.sheet(`<button class="round x" data-close aria-label="Close">${ic('x')}</button><div class="card">${A.card(A.stops[o.n].cards[o.card])}</div>`);
  if ($('#fair')) $('#fair').onclick = () => { X.miss--; X.right++; if (e.id) A.grade(e.id, 2); const j = X.q.findIndex((q, i) => i > X.i && q.id === e.id && q.re); if (j > 0) X.q.splice(j, 1); A.fx('good', 0); leave(); };
  if ($('#why')) $('#why').onclick = b => explain(b.currentTarget, o);
  const spoken = o.say && !X.mute ? A.say(o.say) : A.wait(350);
  if (ok && A.S.set.auto && !o.note && !o.hold) Promise.all([spoken, A.wait(o.soft ? 1200 : 750)]).then(leave);
};
const explain = async (btn, o) => {
  const w = $('.why'); btn.remove(); w.hidden = false; w.textContent = 'Thinking...'; token++; const my = token; $('#next').onclick = () => { if (my === token) go(); };
  try {
    const r = await A.sample(`You are a warm Italian tutor for an English-speaking beginner. Exercise: ${o.en || ''}\nCorrect Italian: ${o.sol}\nThe learner answered: ${o.mine}\nIn at most three short, plain sentences say what went wrong and give one tip to remember it. No headings, no lists, no markdown.`, { onText: ({ text }) => { w.textContent = text; } }); w.textContent = r.text;
  } catch (x) { w.textContent = x?.text || (x?.code === 'rate_limited' ? 'Claude is busy right now. Try again in a little while.' : 'No explanation available right now.'); if (x?.code === 'not_granted') A.sample = null; }
};
A.tutor = explain;

/* ---------- small building blocks ---------- */
const spk = (big) => `<div class="spk ${big ? 'big' : ''}"><button class="round sound" aria-label="Listen">${ic('sound')}</button><button class="round slow" aria-label="Listen slowly">${ic('slow')}<small>slow</small></button></div>`;
const wire = (b, text) => { $$('.sound', b).forEach(x => { x.onclick = () => A.say(text); }); $$('.slow', b).forEach(x => { x.onclick = () => A.say(text, true); }); };
const lead = t => `<h1 class="lead">${t}</h1>`;
/* wrong options: close in the course, never the same meaning */
const decoys = (w, n) => { const pool = A.words.filter(x => x.s !== w.s && x.it !== w.it && x.n <= Math.max(w.n, 1) && x.n > w.n - 4), near = pool.filter(x => !!x.art === !!w.art); return pick(near.length >= n + 3 ? near : pool, n); };
A.decoys = decoys;
const options = (b, list, onPick, cls = '') => {
  const box = el(`<div class="opts ${cls}">${list.map((x, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><span${x.it ? ' lang="it"' : ''}>${esc(x.t)}</span></button>`).join('')}</div>`);
  b.append(box); let over = false;
  const choose = i => { if (!list[i]) return; if (over) { if (list[i].it) A.say(list[i].t); return; } over = true; const bs = $$('.opt', box); bs.forEach((x, j) => { x.setAttribute('aria-disabled', true); if (list[j].ok) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); else x.classList.add('dimmed'); }); onPick(list[i], i); };
  box.onclick = e => { const o = e.target.closest('.opt'); if (o) choose(+o.dataset.i); };
  keys(e => { if (/^[1-4]$/.test(e.key)) choose(e.key - 1); }); return box;
};
let keyFn = null; const keys = f => { keyFn = f; const my = token; keyFn.my = my; };
addEventListener('keydown', e => { if (keyFn && !$('#play').hidden && keyFn.my === token && $('#sheet').hidden && !e.target.closest?.('input')) keyFn(e); });
const quiet = (f, label, key) => { f.append(el(`<button class="link quiet">${label}</button>`)); $('.quiet', f).onclick = () => { X[key] = true; A.hush(); show(); }; };
const example = w => { const stem = A.plain(w.bare).slice(0, Math.max(4, w.bare.length - 1)), re = new RegExp(`(^|[ '])${stem.replace(/[^a-z' ]/g, '.')}`); return A.stops.slice(0, w.n + 1).flatMap(s => s.sents).reverse().find(s => re.test(A.plain(s.it))); };

/* tiles that move between a tray and an answer line; used for letters and words */
const tiles = (b, units, { slots, join, onChange, wagons }) => {
  const line = el(`<div class="line ${wagons ? 'train' : 'slots'}">${wagons ? art.loco() : ''}</div>`), tray = el('<div class="tray"></div>');
  b.append(line, tray); const placed = slots ? slots.map(c => ({ fix: /[ ']/.test(c) ? c : null, u: null })) : [];
  const btns = units.map((u, i) => { const t = el(`<button class="tile ${wagons ? 'word' : ''}" lang="it">${esc(u)}</button>`); t.onclick = () => { if (!t.disabled && wagons && !X?.mute) A.say(u); put(i); }; tray.append(t); return t; });
  const draw = () => {
    $$('.slot,.wagon,.gapw', line).forEach(x => x.remove());
    placed.forEach((p, j) => {
      if (p.fix) return line.append(el(`<span class="gapw ${p.fix === ' ' ? 'sp' : ''}">${p.fix === ' ' ? '' : esc(p.fix)}</span>`));
      const n = el(slots ? `<button class="slot ${p.u === null ? '' : 'on'}" lang="it">${p.u === null ? '' : esc(units[p.u])}</button>` : `<button class="wagon" lang="it">${esc(units[p.u])}</button>`);
      if (p.u !== null) n.onclick = () => { btns[p.u].disabled = false; A.fx('tap'); if (slots) p.u = null; else placed.splice(j, 1); draw(); }; line.append(n);
    });
    onChange(placed.map(p => p.fix || (p.u === null ? '' : units[p.u])).join(join), slots ? placed.every(p => p.fix || p.u !== null) : placed.length > 0, line);
  };
  const put = i => { if (btns[i].disabled) return; const hole = slots ? placed.find(p => !p.fix && p.u === null) : null; if (slots && !hole) return; btns[i].disabled = true; A.fx('tap'); if (slots) hole.u = i; else placed.push({ u: i }); draw(); };
  const undo = () => { const l = placed.filter(p => !p.fix && p.u !== null).pop(); if (!l) return; btns[l.u].disabled = false; if (slots) l.u = null; else placed.pop(); draw(); };
  draw(); return { put, undo, line, letter: c => { const i = units.findIndex((u, j) => !btns[j].disabled && (A.plain(u) === c || u === c)); if (i >= 0) put(i); } };
};
A.tiles = tiles;
A.wordTiles = (x, extra = 2) => { const t = A.tokens(x.it), low = t.map(w => w.toLowerCase()); const more = shuffle([...new Set(A.stops[x.n].sents.flatMap(s => A.tokens(s.it)))].filter(w => !low.includes(w.toLowerCase()) && w.length > 1)).slice(0, extra); return { target: t, units: shuffle([...t, ...more]) }; };

/* ---------- the exercises ---------- */
const EX = {
  card(e, b, f) {
    b.innerHTML = `<div class="card">${A.card(A.stops[e.n].cards[e.c])}</div>`;
    f.innerHTML = '<div class="acts"><button class="btn go" id="next">Got it, let me try</button></div>'; $('#next').onclick = go; $('#next').focus({ preventScroll: true });
  },
  guess(e, b, f, w) {
    b.innerHTML = `${lead('New word. Take a guess')}<div class="wcard">${w.pic ? `<div class="pic" aria-hidden="true">${w.pic}</div>` : ''}<p class="it" lang="it">${esc(w.it)}</p>${spk()}</div>`;
    wire(b, w.it); if (!X.mute) A.say(w.it);
    options(b, shuffle([{ t: w.s, ok: 1 }, ...decoys(w, 3).map(x => ({ t: x.s }))]), o => {
      const ex = example(w); if (o.ok && Date.now() - e.at < 4500) X.known[w.id] = 1;
      $('.wcard', b).append(el(`<p class="mean">${esc(w.en)}</p>`)); if (ex) $('.wcard', b).append(el(`<p class="ex"><span lang="it">${esc(ex.it)}</span><small>${esc(ex.en)}</small></p>`));
      A.fx(o.ok ? 'good' : 'tap', 0); answer(!!o.ok, { soft: true, live: true, title: o.ok ? 'You guessed it!' : 'Now you know it', note: o.ok ? '' : `${w.it} means ${w.s}.`, say: w.it });
    });
  },
  spell(e, b, f, w) {
    const t = w.it.replace(/[?!.]/g, ''), long = t.length > 15 || t.split(' ').length > 3;
    b.innerHTML = `${lead(long ? 'Put it together' : 'Spell it in Italian')}<div class="ask">${w.pic ? `<span class="pic s" aria-hidden="true">${w.pic}</span>` : ''}<p>${esc(w.en)}</p></div>`;
    const letters = long ? t.split(' ') : [...t].filter(c => !/[ ']/.test(c)), extra = long ? pick(A.words.flatMap(x => x.it.split(' ')).filter(x => !letters.includes(x) && x.length > 1 && !/[?!]/.test(x)), 2) : pick([...'aeiolrstnc'].filter(c => !letters.includes(c)), letters.length < 5 ? 3 : letters.length < 11 ? 2 : 0);
    let over = false, T2 = "";
    const T = tiles(b, shuffle([...letters, ...extra]), { slots: long ? null : [...t], join: long ? ' ' : '', wagons: long, onChange: (v, full, line) => {
      if (over) return; if (long) { const k = $('#check'); if (k) k.disabled = !full; T2 = v; return; }
      if (full) { over = true; const ok = v === t; line.classList.add(ok ? 'right' : 'wrong'); answer(ok, { say: w.it, sol: ok ? '' : w.it, en: w.en, mine: v }); }
    } });

    f.innerHTML = `<div class="acts">${long ? '' : '<button class="link" id="show">Show me</button>'}<button class="btn ghost" id="undo">Undo</button>${long ? '<button class="btn go" id="check" disabled>Check</button>' : ''}</div>`;
    $('#undo').onclick = T.undo; if ($('#show')) $('#show').onclick = () => { over = true; answer(false, { title: 'Here it is', say: w.it, sol: w.it, en: w.en }); };
    if (long) $('#check').onclick = () => { over = true; const ok = T2 === t; answer(ok, { say: w.it, sol: ok ? '' : w.it, en: w.en, mine: T2 }); };
    keys(k => { if (k.key === 'Backspace') T.undo(); else if (k.key.length === 1 && !long) T.letter(k.key.toLowerCase()); });
  },
  type(e, b, f, w) {
    b.innerHTML = `${lead('Write it in Italian')}<div class="ask">${w.pic ? `<span class="pic s" aria-hidden="true">${w.pic}</span>` : ''}<p>${esc(w.en)}</p></div><form class="typed"><input id="typed" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Type here" aria-label="Your answer in Italian"><button class="btn go">Check</button></form><div class="acc">${[...'àèéìòù'].map(c => `<button class="tile" type="button">${c}</button>`).join('')}</div>`;
    const i = $('#typed'); i.focus({ preventScroll: true }); $('.acc', b).onclick = k => { const t = k.target.closest('.tile'); if (t) { i.setRangeText(t.textContent, i.selectionStart, i.selectionEnd, 'end'); i.focus(); } };
    $('.typed', b).onsubmit = k => { k.preventDefault(); if (!i.value.trim()) return; const r = A.judge(i.value, w); i.blur(); answer(r.ok, { ...r, say: w.it, sol: r.ok && (!r.note || r.note.includes(w.it)) ? '' : w.it, en: w.en, mine: i.value, fair: true }); };
    f.innerHTML = '<div class="acts"><button class="link" id="show">I don\'t know</button></div>'; $('#show').onclick = () => answer(false, { title: 'Here it is', say: w.it, sol: w.it, en: w.en });
  },
  hear(e, b, f, w) {
    b.innerHTML = `${lead('What did you hear?')}${spk(1)}`; wire(b, w.it); A.say(w.it);
    options(b, shuffle([{ t: w.s, ok: 1 }, ...decoys(w, 3).map(x => ({ t: x.s }))]), o => answer(!!o.ok, { say: w.it, sol: w.it, en: w.en, hold: false }));
    quiet(f, 'Can\'t listen now', 'mute');
  },
  pick(e, b, f, w) {
    b.innerHTML = `${lead('How do you say it?')}<div class="ask">${w.pic ? `<span class="pic s" aria-hidden="true">${w.pic}</span>` : ''}<p>${esc(w.en)}</p></div>`;
    options(b, shuffle([{ t: w.it, ok: 1, it: 1 }, ...decoys(w, 3).map(x => ({ t: x.it, it: 1 }))]), o => answer(!!o.ok, { say: w.it, sol: o.ok ? '' : w.it, en: w.en }));
  },
  match(e, b, f) {
    const ws = e.ids.map(i => A.items[i]); let sel = null, left = ws.length, bad = 0;
    b.innerHTML = `${lead('Match the pairs')}<div class="pairs"><div>${shuffle(ws).map(w => `<button class="opt" data-id="${w.id}" data-side="it" lang="it">${esc(w.it)}</button>`).join('')}</div><div>${shuffle(ws).map(w => `<button class="opt" data-id="${w.id}" data-side="en">${esc(w.s)}</button>`).join('')}</div></div>`;
    $('.pairs', b).onclick = k => {
      const o = k.target.closest('.opt'); if (!o) return; const gone = o.getAttribute('aria-disabled'); if (o.dataset.side === 'it' && (gone || !X.mute)) A.say(A.items[o.dataset.id].it); if (gone) return;
      if (!sel || sel.dataset.side === o.dataset.side) { sel?.classList.remove('sel'); sel = o; o.classList.add('sel'); return; }
      const ok = sel.dataset.id === o.dataset.id, p = [sel, o]; sel.classList.remove('sel'); sel = null;
      if (ok) { p.forEach(x => { x.setAttribute('aria-disabled', true); x.classList.add('right'); }); A.fx('good', ws.length - left); if (!--left) answer(bad < 3, { title: bad ? 'All matched!' : 'Flawless!', q: 2 }); }
      else { bad++; A.fx('bad'); p.forEach(x => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 400); }); }
    };
  },
  gap(e, b, f, d) {
    const full = A.full(d);
    b.innerHTML = d.quiz ? `${lead('Pick the right one')}<div class="ask"><p>${esc(d.pre + d.post)}</p></div>` : `${lead('Fill the gap')}<p class="gapline" lang="it">${esc(d.pre)}<span class="hole"></span>${esc(d.post)}</p><p class="sub">${esc(d.en)}</p>`;
    options(b, shuffle(d.o.map((t, i) => ({ t, ok: i === 0, it: !d.eng }))), o => {
      if (!d.quiz) { const h = $('.hole', b); h.textContent = o.t; if (o.t.endsWith("'")) h.nextSibling.textContent = d.post.trimStart(); h.classList.add(o.ok ? 'right' : 'wrong'); }
      answer(!!o.ok, { say: d.eng ? '' : d.quiz ? d.o[0] : full, sol: o.ok ? '' : d.quiz ? d.o[0] : full, en: d.quiz ? '' : d.en, mine: d.quiz ? '' : d.pre + o.t + d.post, card: d.card, n: d.n });
    });
  },
  build(e, b, f, x, ear) {
    const { target, units } = A.wordTiles(x, x.n < 4 ? 2 : 3); let v = '', L;
    b.innerHTML = ear ? `${lead('Build what you hear')}${spk(1)}` : `${lead('Build the sentence')}<div class="ask"><p>${esc(x.en)}</p></div>`;
    if (ear) { wire(b, x.it); A.say(x.it); }
    const T = tiles(b, units, { join: ' ', wagons: true, onChange: (t, ok, line) => { v = t; L = line; const c = $('#check'); if (c) c.disabled = !ok; } });
    f.innerHTML = `<div class="acts"><button class="btn ghost" id="undo">Undo</button><button class="btn go" id="check" disabled>Check</button></div>`; if (ear) quiet(f, 'Can\'t listen now', 'mute');
    const check = () => { if (!v || $('#check')?.disabled) return; const ok = A.norm(v) === A.norm(target.join(' ')); L.classList.add(ok ? 'right' : 'wrong'); answer(ok, { say: x.it, sol: ok && !ear ? '' : x.it, en: x.en, mine: v, fair: !ear, exit: ok ? () => L.classList.add('leave-left') : null }); };
    $('#undo').onclick = T.undo; $('#check').onclick = check; keys(k => { if (k.key === 'Backspace') T.undo(); else if (k.key === 'Enter' && !k.target.closest?.('button')) check(); });
  },
  dict(e, b, f, x) { EX.build(e, b, f, x, true); },
  mean(e, b, f, x) {
    b.innerHTML = X.mute ? `${lead('What does it mean?')}<div class="ask"><p lang="it">${esc(x.it)}</p></div>` : `${lead('What does it mean?')}${spk(1)}`; if (!X.mute) { wire(b, x.it); A.say(x.it); quiet(f, 'Can\'t listen now', 'mute'); }
    options(b, shuffle([{ t: x.en, ok: 1 }, ...pick(A.stops[x.n].sents.filter(s => s !== x), 2).map(s => ({ t: s.en }))]), o => answer(!!o.ok, { say: x.it, sol: x.it, en: x.en }), 'tall');
  },
  speak(e, b, f, x) {
    b.innerHTML = `${lead('Say it out loud')}<div class="wcard speak"><p class="it line2" lang="it">${esc(x.it)}</p><p class="mean">${esc(x.en)}</p>${spk()}</div><div class="talkbox"></div>`; wire(b, x.it); A.say(x.it);
    const box = $('.talkbox', b), my = token; let tries = 0;
    const won = (q, note) => { A.bump('s'); answer(true, { q, note, say: '' }); };
    const self = () => {
      box.innerHTML = `<p class="hint">Listen, say it, listen again. Were you close?</p><details><summary>Check me with my keyboard's microphone</summary><p class="hint">Switch your phone keyboard to Italian, tap its microphone key and speak.</p><form class="typed"><input id="said" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Speak into here" aria-label="What you said"><button class="btn go">Check</button></form></details>`;
      f.innerHTML = '<div class="acts"><button class="btn ghost" id="no">Not yet</button><button class="btn go" id="yes">I said it well</button></div>'; quiet(f, 'Can\'t speak now', 'noMic');
      $('#yes').onclick = () => won(2); $('#no').onclick = () => { answer(false, { title: 'It will come back', say: x.it }); };
      $('.typed', box).onsubmit = k => { k.preventDefault(); judge([$('#said').value]); };
    };
    const judge = heard => {
      if (my !== token) return; const best = heard.map(h => A.compare(h, x.it)).sort((p, q) => q.score - p.score)[0];
      if (!best || !heard[0]) { const m = $('.hint', box); if (m) m.textContent = 'I didn\'t catch anything. Tap and try again.'; return; }
      $('.it', b).innerHTML = best.marks.map(m => `<span class="${m.ok ? 'hit' : 'off'}">${esc(m.w)}</span>`).join(' '); tries++;
      if (best.score >= .7) return won(best.score > .95 ? 2 : 1, best.score > .95 ? '' : 'Clear enough. The words in red need another try.');
      A.fx('bad'); const m = $('.hint', box); if (m) m.textContent = `Heard: "${heard[0]}". Try the words in red again.`; if (tries >= 2 && !$('#skip')) { f.prepend(el('<div class="acts"><button class="btn ghost" id="skip">Come back to it later</button></div>')); $('#skip').onclick = () => answer(false, { title: 'It will come back', say: x.it }); }
    };
    if (A.mic === 'none') return self();
    box.innerHTML = `<button class="micbtn" aria-label="Start speaking">${ic('mic')}</button><p class="hint" aria-live="polite">Tap, then say the sentence.</p>`; quiet(f, 'Can\'t speak now', 'noMic');
    const btn = $('.micbtn', box); let on = false;
    btn.onclick = async () => {
      if (on) return A.stopListening(); on = true; btn.classList.add('on'); $('.hint', box).textContent = 'Listening... Tap again when you finish.'; keepPlace();
      try { const h = await A.listen(p => { const m = $('.hint', box); if (m && my === token) m.textContent = p; }); on = false; btn.classList.remove('on'); judge(h); }
      catch (err) { on = false; btn.classList.remove('on'); if (my !== token) return; if (err.message === 'blocked') self(); else $('.hint', box).textContent = 'That didn\'t work. Tap to try again.'; }
    };
  }
};

/* ---------- finishing ---------- */
A.newsHtml = () => {
  const n = A.news.splice(0); if (!n.length) return '';
  const gift = { heart: 'an extra heart for boss fights', slow: 'a slow-motion charge', freeze: 'a streak freeze' };
  return `<div class="news">${n.map(x => x.kind === 'level' ? `<div class="nu level"><b>${x.l}</b><span><strong>Level ${x.l}!</strong>${x.rank ? `You are now a ${esc(x.rank[2].toLowerCase())}: ${esc(x.rank[1])}.` : 'Keep rolling.'}</span><em>${art.coin()}50</em></div>` : x.kind === 'quest' ? `<div class="nu">${ic('check')}<span><strong>Quest done</strong>${esc(x.t)}</span><em>${art.coin()}25</em></div>` : x.kind === 'chest' ? `<div class="nu">${ic('bag')}<span><strong>All three quests done</strong>You also get ${gift[x.gift]}.</span><em>${art.coin()}50</em></div>` : `<div class="nu">${ic('pass')}<span><strong>New stamp</strong>${esc(x.t)}</span><em>${art.coin()}30</em></div>`).join('')}</div>`;
};
A.endScreen = ({ title, sub, stars, stats, body = '', acts, mood = 'happy', party }) => {
  A.sweep(); token++; const lv = A.level();
  const p = A.layer(`<div class="pbody end"><div class="stagebox"><div class="hero">${art.scooter({ ...A.S.look, mood }, 'ride')}</div>${stars === undefined ? '' : `<div class="stars3" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(i => `<span style="--d:${i * .22}s">${art.star(i <= stars)}</span>`).join('')}</div>`}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${stats ? `<dl class="stats">${stats.map(([k, v]) => `<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>` : ''}<div class="lvbar"><span>Level ${lv.l}</span><div class="bar"><i style="width:${Math.round(lv.part * 100)}%"></i></div><span>${lv.l + 1}</span></div>${A.newsHtml()}${body}</div></div><footer class="pfoot"><div class="acts">${acts.map((a, i) => `<button class="btn ${i === acts.length - 1 ? 'go' : 'ghost'}" data-act="${i}">${esc(a[0])}</button>`).join('')}</div></footer>`, 'endp');
  $$('[data-act]', p).forEach(b => { b.onclick = () => acts[b.dataset.act][1](); }); $$('.btn.go', p).pop()?.focus({ preventScroll: true });
  if (party) A.confetti(p); A.changed(); return p;
};
const saySome = ids => { const l = [...new Set(ids)].map(i => A.items[i] || i).filter(x => x && (x.it || x.o)).slice(0, 8); return l.length ? `<h2>Worth another look</h2><div class="egs">${l.map(x => `<button class="eg" data-say="${esc(x.it || A.full(x))}">${ic('sound')}<span><b lang="it">${esc(x.it || A.full(x))}</b><small>${esc(x.en || '')}</small></span></button>`).join('')}</div>` : ''; };
A.saySome = saySome;
const finish = () => {
  const x = X, ms = Date.now() - x.t0, acc = x.asked ? x.right / x.asked : 1, S = A.S; A.bump('m', Math.min(ms, 9e5)); try { localStorage.removeItem(PLAY); } catch { /* no storage */ }
  const missed = x.q.filter(q => q.re).map(q => q.id), mins = `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`;
  if (x.kind === 'test') {
    const pass = x.miss <= 2; if (pass) { S.jump = Math.max(S.jump, x.to); A.seed(A.stops.slice(x.from, x.to).flatMap(s => s.words.map(w => w.id))); A.gain(60, 30); }
    A.audit(); A.save(true); A.fx(pass ? 'win' : 'bad');
    const deeper = pass && x.to < 40 ? Math.min(39, (Math.floor(x.to / 5) + 1) * 5) : 0;
    return A.endScreen(pass ? { title: 'You can skip ahead!', sub: `${esc(A.stops[Math.min(39, x.to)].city)} is open. Words you skipped will turn up in review, so nothing slips through.`, party: true, acts: [...(deeper > x.to ? [['Test me further', () => A.test(x.to, deeper)]] : []), ['Go there', () => { A.region = Math.floor(Math.min(39, x.to) / 5); A.shut(); }]] }
      : { title: 'Not quite yet', mood: 'sad', sub: 'Three misses end the test. The road from here will fill those gaps fast.', body: saySome(Object.keys(x.tried)), acts: [['Try the test again', () => A.test(x.from, x.to)], ['Back to the map', A.shut]] });
  }
  if (x.kind === 'review') {
    A.gain(x.xp + 10, 5 + Math.floor(x.right / 2)); A.audit(); A.save(true); A.fx('win'); const left = A.due().length;
    return A.endScreen({ title: left ? 'Tank filling up' : 'Tank full!', sub: left ? `${left} more ${left === 1 ? 'item is' : 'items are'} ready to review.` : 'Everything you know is fresh.', party: !left, stats: [['XP', '+' + (x.xp + 10)], ['Right first time', Math.round(acc * 100) + '%'], ['Best combo', x.best]], body: saySome(missed), acts: [['Done', A.shut], ...(left ? [['Keep filling', () => A.review()]] : [])] });
  }
  A.stageDone(x.n, x.k, acc >= .9 ? 3 : acc >= .7 ? 2 : 1, x.xp, [['Right first time', Math.round(acc * 100) + '%'], ['Time', mins]], saySome(missed));
};
/* shared by exercise levels and arcade levels */
A.stageDone = (n, k, stars, xp, stats, body) => {
  const S = A.S, key = n + '.' + k, was = A.done(n), s = A.stops[n]; S.lv[key] = Math.max(S.lv[key] || 0, stars); A.bump('l'); if (stars === 3) A.bump('p');
  const x = xp + 10 + stars * 5, c = 5 + stars * 5; A.gain(x, c); A.audit(); A.save(true); const full = !was && A.done(n); A.fx(full ? 'level' : 'win'); setTimeout(() => A.fx('horn'), 700);
  const nx = A.next(), last = n % 5 === 4, cheer = one([['Bella corsa!', 'Nice ride!'], ['Ottimo lavoro!', 'Great work!'], ['Avanti così!', 'Keep it up!'], ['Che viaggio!', 'What a trip!']]);
  A.endScreen({ title: full ? `${esc(s.city)} complete!` : cheer[0], sub: full ? (last ? `${esc(A.regions[Math.floor(n / 5)].boss)} is waiting at the end of the road.` : `Next stop: ${esc(A.stops[n + 1].city)}.`) : cheer[1], stars, party: full || stars === 3, stats: [['XP', '+' + x], ['Coins', '+' + c], ...stats], body,
    acts: [['Map', A.shut], ...(k < 5 ? [[`Next: ${A.stages[k + 1].t.toLowerCase()}`, () => A.stageGo(n, k + 1)]] : full && last ? [['Face the boss', () => A.bossGo(Math.floor(n / 5))]] : nx.n !== undefined && nx.n !== n ? [['Drive on', () => { A.region = Math.floor(nx.n / 5); A.shut(); A.openStop(nx.n); }]] : [])] });
};
A.test = (from, to) => A.play({ kind: 'test', from, to, title: 'Skip ahead', q: A.testQueue(from, to) });
A.review = ids => { const q = ids || A.due().slice(0, 20); if (!q.length) return; A.play({ kind: 'review', title: 'Review', q: A.reviewQueue(q) }); };
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) A.say(b.dataset.say); });
}
