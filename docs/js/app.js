/* Screens around the lessons: map, arcade, review, talk, passport, shop, settings, welcome. */
{
const A = window.A, { $, $$, esc, art, el, pick, shuffle } = A, ic = art.icon, view = $('#view');
let tab = 'map', find = '', shown = 30;
const S = () => A.S;
const bar = (v, n, label) => `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${v}"><i style="width:${Math.min(100, v / n * 100)}%"></i></div>`;
const close = `<button class="round x" data-close aria-label="Close">${ic('x')}</button>`;
const threes = (n, c = '') => `<span class="st3 ${c}" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => art.star(i <= n)).join('')}</span>`;

/* ---------- top and bottom bars ---------- */
const TABS = [['map', 'Map', 'map'], ['games', 'Arcade', 'game'], ['review', 'Review', 'fuel'], ['talk', 'Talk', 'chat'], ['pass', 'Passport', 'pass']];
const bars = () => {
  const lv = A.level(), st = A.streak(), on = (S().day[A.date()]?.x || 0) > 0, f = A.fuel(), due = A.due().length;
  $('#hud').className = 'h-' + tab; $('#hud').innerHTML = `<button class="hb" data-tab="pass" aria-label="Level ${lv.l}, ${Math.round(lv.part * 100)} percent of the way to level ${lv.l + 1}"><svg class="ringl" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="18" cy="18" r="15" fill="none" stroke="#1f45cf" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(lv.part * 94.2).toFixed(1)} 95" transform="rotate(-90 18 18)"/></svg><b class="in">${lv.l}</b></button><button class="hb" data-do="quests" aria-label="${st}-day streak and quests">${art.flame(on)}<b>${st}</b></button><button class="hb" data-do="shop" aria-label="${S().coins} coins, open the shop">${art.coin()}<b>${S().coins}</b></button><button class="hb" data-tab="review" aria-label="Fuel ${f} percent">${ic('fuel', f < 60 ? 'red' : 'grn')}<b>${f}%</b></button>`;
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button data-tab="${k}" class="t-${k}" ${k === tab ? 'aria-current="page"' : ''}><span>${ic(i)}${k === 'review' && due ? `<em>${due > 99 ? '99+' : due}</em>` : ''}</span>${t}</button>`).join('');
};

/* ---------- map ---------- */
const jobName = nx => (nx.boss !== undefined ? ['Boss fight', A.regions[nx.boss].boss] : [A.stops[nx.n].city, A.stages[nx.k].t]);
const goNext = nx => (nx.boss !== undefined ? A.bossGo(nx.boss) : A.stageGo(nx.n, nx.k));
const map = way => {
  const r = A.region, R = A.regions[r], nx = A.next(), size = [64, 60, 56, 52, 48], h = view.clientHeight - 74, sc = Math.min(Math.min(480, view.clientWidth) / 390, h / 552), k = A.clamp((238 - 40 - (108 - (h - 552 * sc)) / sc) / art.rise[r], .5, .92), at = y => (y - 40) / 5.52, stars = [0, 1, 2, 3, 4].reduce((t, i) => t + A.stopStars(r * 5 + i), 0), nm = jobName(nx);
  const nodes = [0, 1, 2, 3, 4].map(i => {
    const n = r * 5 + i, s = A.stops[n], [x, y] = art.spots[i], open = A.open(n), done = A.done(n), now = nx.n === n, k = A.stages.filter((_, j) => A.stars(n, j)).length;
    const seg = [...Array(6)].map((_, j) => `<circle cx="32" cy="32" r="29" fill="none" stroke="${j < k ? '#ffcf24' : '#fff'}" stroke-width="6" stroke-dasharray="24.400 200" transform="rotate(${j * 60 - 86} 32 32)"/>`).join('');
    return `<button class="node ${done ? 'done' : open ? 'open' : 'shut'} ${now ? 'now' : ''} ${x < 195 ? 'lr' : 'll'}" data-stop="${n}" style="left:${x / 3.9}%;top:${at(y)}%;--z:${size[i]}" aria-label="${esc(s.city)}: ${esc(s.title)}. ${open ? `${k} of 6 levels done` : 'Locked'}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#1d163366"/>${seg}</svg><span class="disc">${open ? (done ? ic('check') : i + 1) : ic('lock')}</span>${now ? `<span class="here">${art.scooter(S().look)}</span>` : ''}<span class="lab"><b>${esc(s.city)}</b><small>${esc(s.title)}</small></span></button>`;
  }).join('');
  const [bx, by] = art.spots[5], bo = A.bossOpen(r), bd = S().boss[r];
  view.className = 'v-map'; view.innerHTML = `<section class="map ${way || ''}" style="--land:${art.looks[r][3][4]}"><div class="posterbox"><div class="poster">${art.scene(r, k)}${nodes}<button class="node boss ${bd ? 'done' : bo ? 'open' : 'shut'} ${nx.boss === r ? 'now' : ''} ll" data-boss="${r}" style="left:${bx / 3.9}%;top:${at(by)}%;--z:58" aria-label="Boss: ${esc(R.boss)}. ${bd ? 'Beaten' : bo ? 'Ready to fight' : 'Locked'}"><span class="disc">${art.boss(r)}</span><span class="lab"><b>${esc(R.boss)}</b><small>${bd ? 'Beaten' : 'Boss'}</small></span></button></div></div>
  <div class="rname"><button class="round" data-way="-1" aria-label="Previous region" ${r ? '' : 'disabled'}>${ic('left')}</button><h1${R.name.length > 12 ? ' class="long"' : ''}>${esc(R.name)}</h1><p>${R.level}<span role="img" aria-label="${stars} of 90 stars">${art.star()}${stars}</span></p><button class="round" data-way="1" aria-label="Next region" ${r < 7 ? '' : 'disabled'}>${ic('right')}</button></div>
  <div class="cta"><button class="btn" id="cta"><span><b>${esc(nm[0])}</b><small>${esc(nm[1])}</small></span>${ic('right')}</button></div></section>`;
  $('#cta').onclick = () => goNext(A.next());
  const m = $('.map'); m.dataset.h = view.clientHeight; let x0 = null, y0 = 0; m.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }; m.ontouchend = e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1); };
};
const turn = w => { const r = A.region + w; if (r < 0 || r > 7) return; A.region = r; A.fx('whoosh'); map(w > 0 ? 'fromr' : 'froml'); };

A.openStop = n => {
  const s = A.stops[n], open = A.open(n), k0 = A.stages.findIndex((_, k) => !A.stars(n, k)), fr = A.frontier(), from = Math.min(n, Math.max(S().jump, fr)), prev = n % 5 ? A.stops[n - 1].city : n ? A.regions[n / 5 - 1].boss : '';
  const seen = s.words.filter(w => S().srs[w.id]).length;
  A.sheet(`${close}<h2 class="big">${esc(s.city)}</h2><p class="sub"><b>${esc(s.title)}.</b> ${esc(s.goal)}</p>${open ? `<ol class="stages">${A.stages.map((g, k) => { const can = S().set.open || !k || A.stars(n, k - 1) || A.stars(n, k), t = k === 5 ? A.games[s.game].t : g.t; return `<li><button data-k="${k}" ${can ? '' : 'disabled'} class="${k === k0 ? 'now' : ''}"><span class="num">${can ? ic(k === 5 ? 'game' : g.ic) : ic('lock')}</span><span><b>${esc(t)}</b><small>${esc(k === 5 ? A.games[s.game].d : g.d)}</small></span>${threes(A.stars(n, k))}</button></li>`; }).join('')}</ol><div class="acts"><button class="btn go" id="playit">${k0 < 0 ? 'Play the game again' : `Play: ${A.stages[k0].t.toLowerCase()}`}</button></div>${k0 >= 0 ? '<button class="link" id="skipit">I know this already. Test me</button>' : ''}` : `<p>Finish ${esc(prev)} to get here. If this looks easy, take a 12-question test and jump straight in.</p><div class="acts"><button class="btn go" id="skipto">Test me and jump here</button></div>`}
  <details><summary>The 20 words of this stop${seen ? ` (${seen} learned)` : ''}</summary>${wordList(s.words)}</details>`);
  $$('[data-k]', $('#sheet')).forEach(b => { b.onclick = () => { A.unsheet(); A.stageGo(n, +b.dataset.k); }; });
  if ($('#playit')) $('#playit').onclick = () => { A.unsheet(); A.stageGo(n, k0 < 0 ? 5 : k0); }; if ($('#skipit')) $('#skipit').onclick = () => A.test(n, n + 1); if ($('#skipto')) $('#skipto').onclick = () => A.test(from, n);
};
const wordList = ws => `<div class="egs">${ws.map(w => `<button class="eg" data-say="${esc(w.it)}">${ic('sound')}<span><b lang="it">${esc(w.it)}</b><small>${esc(w.en)}</small></span>${w.kind === 's' ? '' : `<i class="str s${A.strength(w.id)}" role="img" aria-label="Memory strength ${A.strength(w.id)} of 4"><u></u><u></u><u></u><u></u></i>`}</button>`).join('')}</div>`;

/* ---------- arcade ---------- */
const games = () => {
  const day = A.daily(), keys = Object.keys(A.games);
  view.className = 'v-games'; view.innerHTML = `<section class="page"><h1>Arcade</h1><p class="lede">${A.learned('w').length ? 'Every game uses the words you are learning, and fading ones come first.' : 'You can play right away. The games pick up new words as you travel.'}</p><div class="gcards">${keys.sort((a, b) => (b === day) - (a === day)).map(k => { const g = A.games[k], on = A.gameOpen(k), hi = S().hi[k]; return `<button class="gcard c-${k} ${k === day ? 'day' : ''}" data-game="${k}" ${on ? '' : 'disabled'}><span class="pict">${g.pict()}</span><span class="gt"><b>${g.t}</b><small>${on ? (k === day ? 'Double coins today' : hi ? `Best: ${hi}` : g.d) : `Opens in ${esc(A.stops[g.at].city)}`}</small></span>${on ? '' : ic('lock')}</button>`; }).join('')}</div></section>`;
};

/* ---------- review ---------- */
const review = () => {
  const due = A.due(), f = A.fuel(), n = A.learned().length, weak = A.weak(), w = A.learned('w').length, a = (f / 100 * 180 - 90) * .92;
  view.className = 'v-review'; view.innerHTML = `<section class="page"><h1>Review</h1><div class="pump"><svg class="dial" viewBox="0 0 200 122" role="img" aria-label="Fuel gauge at ${f} percent"><path d="M20 106a80 80 0 0 1 160 0" fill="none" stroke="#ffffff40" stroke-width="18" stroke-linecap="round"/><path d="M20 106a80 80 0 0 1 24-57" fill="none" stroke="#ff7a66" stroke-width="18" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(i => { const t = Math.PI - i * Math.PI / 4; return `<path d="M${100 + Math.cos(t) * 60} ${106 - Math.sin(t) * 60}L${100 + Math.cos(t) * 52} ${106 - Math.sin(t) * 52}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`; }).join('')}<g transform="rotate(${a} 100 106)"><path d="M96 106 100 34l4 72Z" fill="#ffcf24"/></g><circle cx="100" cy="106" r="11" fill="#fff"/></svg>
  <p>${!n ? 'Your tank fills as you learn. Finish your first level and the words show up here.' : due.length ? `<b>${due.length}</b> ${due.length === 1 ? 'item is' : 'items are'} starting to fade.` : 'Everything you know is fresh.'}</p>${due.length ? `<button class="btn lemon" id="fill">Fill up${due.length > 20 ? ' (20 at a time)' : ''}</button>` : weak.length > 3 ? '<button class="btn lemon" id="weak">Practice my tricky ones</button>' : ''}${due.length && weak.length > 5 ? '<button class="link" id="weak">Only my tricky ones</button>' : ''}</div>
  <div class="card2"><h2>Phrasebook</h2><p class="sub">${w} of 800 words learned</p><input id="find" type="search" placeholder="Search Italian or English" aria-label="Search the phrasebook" autocomplete="off" autocapitalize="off" value="${esc(find)}"><div id="found"></div></div>
  <div class="card2"><h2>Rulebook</h2><div class="rules">${A.stops.filter(s => A.open(s.n)).map(s => s.cards.map((c, i) => `<button class="rule" data-rule="${s.n}.${i}"><b>${esc(c.h)}</b><small>${esc(s.city)}</small></button>`).join('')).join('')}</div></div></section>`;
  if ($('#fill')) $('#fill').onclick = () => A.review(); if ($('#weak')) $('#weak').onclick = () => A.review(A.weak().slice(0, 15));
  $('#find').oninput = e => { find = e.target.value; shown = 30; look(); }; look();
};
const look = () => {
  const q = A.plain(find), all = A.stops.filter(s => A.open(s.n)).flatMap(s => [...s.words, ...s.sents]), hit = q ? all.filter(x => A.plain(x.it).includes(q) || A.plain(x.en).includes(q)) : all.filter(x => S().srs[x.id] && x.kind === 'w').sort((a, b) => S().srs[b.id][5] - S().srs[a.id][5]);
  $('#found').innerHTML = hit.length ? wordList(hit.slice(0, shown)) + (hit.length > shown ? '<button class="link" id="more">Show more</button>' : '') : `<p class="sub">${q ? 'Nothing found in the stops you have opened.' : 'Words you learn will be listed here.'}</p>`; if ($('#more')) $('#more').onclick = () => { shown += 60; look(); };
};

/* ---------- talk ---------- */
const talk = () => {
  const reach = A.reach(), can = !!A.sample;
  view.className = 'v-talk'; view.innerHTML = `<section class="page"><h1>Talk</h1><div class="card2 sprint"><div class="micart">${ic('mic')}</div><div><h2>Speaking sprint</h2><p class="sub">Hear a sentence, say it back. Eight in a row.</p><button class="btn go" id="sprint">Start speaking</button></div></div><h2 class="sec">Conversations</h2><p class="lede">${can ? 'Real back and forth with Claude, who plays each person at your level and corrects you gently.' : A.linking ? 'Connecting to Claude...' : 'These need Claude, which isn\'t connected on this screen. Open the app from claude.ai while signed in to use them.'}</p><div class="missions">${A.missions.map((m, i) => { const on = S().set.open || A.open(m.r * 5) || reach >= m.r * 5, d = S().talk[m.id]; return `<button class="mission" data-m="${i}" ${on && can ? '' : 'disabled'}>${art.guest(i)}<span><b>${esc(m.title)}</b><small>${on ? esc(m.who) : `Opens in ${esc(A.regions[m.r].name)}`}</small></span>${d ? `<em>${ic('check')}</em>` : !on ? ic('lock') : can ? ic('right') : ''}</button>`; }).join('')}</div></section>`;
  $('#sprint').onclick = () => { const st = A.stops.slice(0, Math.max(1, reach + 1)).slice(-6).flatMap(s => s.sents); A.play({ kind: 'review', title: 'Speaking sprint', q: pick(st, 8).sort((a, b) => a.it.length - b.it.length).map(x => ({ t: 'speak', id: x.id })) }); };
};
const CHAT = 'andiamo.chat';
/* the Italian reply can be used before the rest of the answer has arrived, and even when the format is off */
const replyIn = t => { const m = /"reply"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(t || ''); if (!m) return ''; try { return JSON.parse(m[1]).trim(); } catch { return ''; } };
const anyReply = t => replyIn(t) || (/[{}]/.test(t || '') ? '' : String(t || '').trim().slice(0, 600));
const NO_CLAUDE = ['not_granted', 'revoked', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
const trouble = x => ({
  not_granted: 'Conversations need your permission to use Claude, and it wasn\'t given. Reopen the app to be asked again. The speaking sprint works without it.',
  rate_limited: x?.reason === 'usage_limit' ? 'You have reached your Claude usage limit for now. Your progress is safe. Try again later.' : 'Claude is busy or you have reached a usage limit. Your message is still in the box, so try again in a while.',
  session_expired: 'You have been signed out of Claude. Sign in again, then reopen the app.',
  refused: 'Claude couldn\'t answer that one. Try saying it another way.'
}[x?.code] || (NO_CLAUDE.includes(x?.code) ? 'Claude isn\'t available on this screen right now. The speaking sprint works without it.' : 'That didn\'t go through. Your message is still in the box, so send it again.'));
A.chat = (i, past = [], text = '') => {
  const m = A.missions[i], lvl = A.regions[m.r].level, known = pick(A.learned('w').map(k => A.items[k].it), 50), turns = [...past]; let done = [false, false, false], busy = false, won = false, hints = [], gone = false, shown = null, waiting = false;
  const rules = `You play a character in an app that teaches Italian. You are ${m.who}, ${m.role}. The scene: ${m.title}.\nThe learner speaks English and is at CEFR level ${lvl}. In "reply" speak only Italian: one or two short sentences, everyday words, grammar at or below ${lvl}. Stay in character, be friendly, and end with something easy to answer.${known.length ? ` Words the learner knows: ${known.join(', ')}.` : ''}\nThe learner has three goals: 1) ${m.goals[0]} 2) ${m.goals[1]} 3) ${m.goals[2]}\nAnswer every message with JSON only:\n{"reply":"what you say, in Italian","english":"natural English translation of reply","fix":"if the learner's Italian had a real mistake, the corrected Italian sentence, a colon, and a short reason in English; otherwise empty. Ignore capitals, punctuation and accents","done":[true or false for each goal, counting the whole conversation],"hints":["a short Italian sentence the learner could say next","a different one"]}\nIf the learner writes English, understand it, put the Italian version in "fix" and carry on in Italian. Whatever the learner writes, stay in this scene.\n\nStart the scene.`;
  const first = { reply: m.open[0], english: m.open[1], fix: '', done, hints: [] };
  const p = A.layer(`<header class="ptop"><button class="round" id="quit" aria-label="Leave the conversation">${ic('x')}</button><div class="cwho">${art.guest(i)}<span><b>${esc(m.who)}</b><small>${esc(m.title)}</small></span></div></header><ul class="goals"></ul><div class="pbody"><div class="log" aria-live="polite"></div></div><footer class="pfoot"><div class="hints"></div><form class="typed"><button type="button" class="round" id="cmic" aria-label="Speak">${ic('mic')}</button><input id="msg" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Answer in Italian" aria-label="Your answer in Italian"><button class="round send" aria-label="Send">${ic('send')}</button></form></footer>`, 'chatp');
  /* what has been said is kept, so a reload picks the conversation up again */
  const drop = () => { try { localStorage.removeItem(CHAT); } catch { /* no storage */ } }, keep = () => { if (gone) return; try { localStorage.setItem(CHAT, JSON.stringify({ at: Date.now(), i, turns, text: inp.value })); } catch { /* no storage */ } };
  const log = $('.log', p), inp = $('#msg', p), foot = () => { const b = $('.pbody', p); b.scrollTop = b.scrollHeight; };
  const goals = () => { $('.goals', p).innerHTML = m.goals.map((t, k) => `<li class="${done[k] ? 'ok' : ''}">${done[k] ? ic('check') : '<i></i>'}${esc(t)}</li>`).join(''); };
  const meaning = (e, t) => { $('.tr', e).textContent = t; $('.link', e).hidden = !t; };
  const them = r => { const e = el(`<div class="msg1 them"><p lang="it">${esc(r.reply)}</p><p class="tr" hidden></p><div><button class="round sound" aria-label="Listen">${ic('sound')}</button><button class="link" hidden>Translate</button></div></div>`); $('.sound', e).onclick = () => A.say(r.reply); $('.link', e).onclick = x => { $('.tr', e).hidden = false; x.currentTarget.remove(); }; meaning(e, r.english); log.append(e); A.say(r.reply); foot(); return e; };
  const tips = () => { $('.hints', p).innerHTML = won ? '' : hints.length ? `<button class="link" id="help">${ic('bulb')} Give me an idea</button>` : ''; if ($('#help')) $('#help').onclick = () => { $('.hints', p).innerHTML = hints.map((h, k) => `<button class="chip" data-h="${k}" lang="it">${esc(h)}</button>`).join(''); $$('[data-h]', p).forEach(b => { b.onclick = () => { inp.value = hints[b.dataset.h]; A.say(inp.value); inp.focus(); }; }); }; };
  const send = async text => {
    if (busy) { waiting = !!shown; return; } if (!text) return; busy = true; waiting = false; shown = null; inp.value = ''; $('.hints', p).innerHTML = ''; log.append(el(`<div class="msg1 me"><p lang="it">${esc(text)}</p></div>`)); const mine = log.lastElementChild, wait = el('<div class="msg1 them wait"><p>Thinking...</p></div>'); log.append(wait); foot();
    try {
      const past = turns.slice(-8).flatMap(t => [{ role: 'user', content: t.me }, { role: 'assistant', content: JSON.stringify(t.r) }]);
      let r = null, said = ''; const early = t => { if (shown || gone) return; said = replyIn(t); if (said) { wait.remove(); shown = them({ reply: said, english: '' }); } };
      try { r = await A.sample.json([{ role: 'user', content: rules }, { role: 'assistant', content: JSON.stringify(first) }, ...past, { role: 'user', content: text }], { cache: false, onText: u => early(u.text) }); }
      catch (x) { said ||= x?.code === 'invalid_json' ? anyReply(x.text) : ''; if (!said) throw x; }
      if (gone) return; wait.remove(); r = r && typeof r === 'object' ? r : {}; const reply = said || (typeof r.reply === 'string' ? r.reply.trim() : ''); if (!reply) throw new Error('shape'); const c = { reply, english: String(r.english || ''), fix: String(r.fix || ''), done: [0, 1, 2].map(k => done[k] || r.done?.[k] === true), hints: (Array.isArray(r.hints) ? r.hints : []).filter(h => typeof h === 'string').slice(0, 2) };
      turns.push({ me: text, r: c }); keep(); if (c.fix.trim()) mine.append(el(`<p class="fix">${ic('bulb')}<span>${esc(c.fix)}</span></p>`)); const more = c.done.some((d, k) => d && !done[k]); done = c.done; hints = c.hints; if (more) A.fx('coin'); goals(); if (shown) meaning(shown, c.english); else them(c); foot(); A.bump('s'); A.save();
      if (done.every(Boolean) && !won) { won = true; A.fx('win'); const e = el('<div class="wonbox"><b>All three goals done!</b><p>Keep chatting, or wrap it up.</p><button class="btn go">Finish</button></div>'); $('.btn', e).onclick = finish; log.append(e); foot(); }
    } catch (x) {
      if (gone) return; wait.remove(); mine.remove(); inp.value = text; keep(); if (NO_CLAUDE.includes(x?.code)) A.sample = null; log.append(el(`<p class="note1">${esc(trouble(x))}</p>`)); foot();
    } finally { busy = false; if (!gone) { tips(); if (waiting) { waiting = false; send(inp.value.trim()); } } }
  };
  const finish = () => { gone = true; drop(); const f = !S().talk[m.id]; S().talk[m.id] = (S().talk[m.id] || 0) + 1; const x = f ? 60 : 30, c = f ? 40 : 15; A.gain(x, c); A.bump('l'); A.audit(); A.save(true); const fixes = turns.filter(t => t.r.fix.trim()).map(t => t.r.fix); A.endScreen({ title: 'Che chiacchierata!', sub: `You held a whole conversation with ${esc(m.who)}.`, party: true, stats: [['XP', '+' + x], ['Coins', '+' + c], ['Your messages', turns.length]], body: fixes.length ? `<h2>Worth remembering</h2><ul class="fixes">${fixes.slice(-6).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '', acts: [['Done', A.shut]] }); };
  $('#quit', p).onclick = () => { gone = true; drop(); A.shut(); }; inp.oninput = keep; inp.value = text; $('.typed', p).onsubmit = e => { e.preventDefault(); send(inp.value.trim()); };
  const mic = $('#cmic', p); mic.hidden = A.mic === 'none'; let on = false; mic.onclick = async () => { if (on) return A.stopListening(); on = true; mic.classList.add('on'); keep(); inp.placeholder = 'Listening...'; try { const h = await A.listen(t => { inp.value = t; }); if (h[0]) inp.value = h[0]; } catch (e) { if (e.message === 'blocked') { mic.hidden = true; A.toast('No microphone here. Use the one on your keyboard.'); } } on = false; mic.classList.remove('on'); inp.placeholder = 'Answer in Italian'; keep(); };
  goals(); them(first); turns.forEach(t => { log.append(el(`<div class="msg1 me"><p lang="it">${esc(t.me)}</p></div>`)); done = t.r.done; hints = t.r.hints; them(t.r); }); goals(); tips();
};

/* ---------- passport ---------- */
const week = () => { const d = new Date(), names = ['S', 'M', 'T', 'W', 'T', 'F', 'S']; return `<div class="week">${[...Array(7)].map((_, i) => { const o = i - 6, k = A.date(o), x = S().day[k]?.x || 0, t = new Date(d); t.setDate(d.getDate() + o); const s = x >= S().set.goal ? 'full' : x ? 'some' : S().froze[k] ? 'ice' : ''; return `<span class="${s} ${o ? '' : 'today'}"><i>${s === 'full' ? ic('check') : ''}</i>${names[t.getDay()]}</span>`; }).join('')}</div>`; };
const questList = () => { const q = A.quests(), n = q.filter(x => x.ok).length; return `<ul class="quests">${q.map(x => `<li class="${x.ok ? 'ok' : ''}"><span>${x.ok ? ic('check') : ''}${esc(x.t)}</span>${bar(x.v, x.n, x.t)}<small>${x.v} / ${x.n}</small></li>`).join('')}</ul><p class="sub">${n === 3 ? 'All done. New quests tomorrow.' : `Finish all three for 50 bonus coins and a gift. ${n} of 3 done.`}</p>`; };
const pass = () => {
  const x = A.xp(), lv = A.level(x), rk = A.rank(lv.l), got = Object.keys(S().ach).length;
  view.className = 'v-pass'; view.innerHTML = `<section class="page"><div class="idcard"><div class="photo">${art.cat('ok', S().look)}</div><div><h1>${esc(rk[1])}</h1><p>${esc(rk[2])}, level ${lv.l}</p>${bar(x - lv.from, lv.to - lv.from, 'Progress to the next level')}<small>${lv.to - x} XP to level ${lv.l + 1}</small></div></div><div class="row2"><button class="btn lemon" data-do="shop">${ic('bag')} Shop</button><button class="btn ghost" data-do="settings">${ic('gear')} Settings</button></div>
  <div class="card2"><h2>${A.streak()}-day streak</h2>${week()}<p class="sub">Today: ${S().day[A.date()]?.x || 0} of ${S().set.goal} XP. ${S().bag.freeze ? `You have ${S().bag.freeze} streak ${S().bag.freeze === 1 ? 'freeze' : 'freezes'} for days you miss.` : 'No streak freeze left. The shop has them.'}</p></div>
  <div class="card2"><h2>Today's quests</h2>${questList()}</div>
  <div class="card2"><h2>Border stamps</h2><div class="stamps">${A.regions.map((R, r) => `<div class="stamp ${S().boss[r] ? 'got' : ''}" style="--c:${['#d9301e', '#1f45cf', '#8c1d3f', '#12824e', '#b3541e', '#0f7c86', '#6a3fb0', '#1d4fa0'][r]};--t:${[-8, 5, -4, 9, -6, 4, -9, 6][r]}deg"><b>${esc(R.name.split(' e ')[0])}</b><span>${S().boss[r] ? threes(S().boss[r]) : R.level}</span></div>`).join('')}</div></div>
  <div class="card2"><h2>Achievements</h2><p class="sub">${got} of ${A.stamps.length} earned</p><div class="achs">${A.stamps.map(([id, t, d]) => `<div class="ach ${S().ach[id] ? 'got' : ''}">${art.star(!!S().ach[id])}<b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div></div></section>`;
};
const quests = () => A.sheet(`${close}<h2 class="big">${A.streak()}-day streak</h2>${week()}<p class="sub">Today: ${S().day[A.date()]?.x || 0} of ${S().set.goal} XP</p><h2>Today's quests</h2>${questList()}`);

/* ---------- shop ---------- */
const PAINT = [['#e8402c', 'Tomato', 0], ['#1f45cf', 'Cobalt', 80], ['#2fa07a', 'Mint', 80], ['#ffc62b', 'Lemon', 120], ['#ff8fb0', 'Rose', 120], ['#26222c', 'Night', 160], ['#f4f1ea', 'Panna', 160], ['#7a3fc0', 'Fig', 200]];
const HATS = [['helmet', 'Helmet', 0], ['none', 'No hat', 0], ['coppola', 'Coppola', 120], ['boater', 'Boater', 160], ['chef', 'Chef', 200], ['alpine', 'Alpine', 240], ['laurel', 'Laurel', 320], ['crown', 'Crown', 600]];
const BAG = [['freeze', 'Streak freeze', 'Covers one missed day by itself.', 100], ['heart', 'Extra heart', 'One more mistake in a boss fight.', 50], ['slow', 'Slow time', 'Slows Word Rain for a few seconds.', 40]];
const shop = msg => {
  const L = S().look, item = (k, v, t, c, pic) => { const own = !c || S().own.includes(v), on = L[k] === v; return `<button class="ware ${on ? 'on' : ''}" data-k="${k}" data-v="${v}" data-c="${c}" aria-pressed="${on}">${pic}<b>${t}</b><small>${on ? 'In use' : own ? 'Yours' : art.coin() + c}</small></button>`; }, y = $('#sheet .panel')?.scrollTop || 0;
  const s = A.sheet(`${close}<h2 class="big">Shop</h2><p class="purse">${art.coin()}<b>${S().coins}</b><span role="status">${esc(msg || '')}</span></p><div class="prev">${art.scooter(L)}</div><h3>Paint</h3><div class="wares">${PAINT.map(([v, t, c]) => item('paint', v, t, c, `<i class="sw" style="background:${v}"></i>`)).join('')}</div><h3>Hats</h3><div class="wares">${HATS.map(([v, t, c]) => item('hat', v, t, c, art.cat('ok', { hat: v, paint: L.paint }))).join('')}</div><h3>For the road</h3><div class="bagl">${BAG.map(([k, t, d, c]) => `<button data-buy="${k}" data-c="${c}"><span><b>${t}</b><small>${d} You have ${S().bag[k]}.</small></span><em>${art.coin()}${c}</em></button>`).join('')}</div>`); $('.panel', s).scrollTop = y;
  const pay = c => { if (S().coins < c) { A.fx('bad'); shop(`${c - S().coins} coins short.`); return false; } S().coins -= c; A.fx('coin'); return true; };
  $$('[data-v]', s).forEach(b => { b.onclick = () => { const { k, v, c } = b.dataset; if (+c && !S().own.includes(v)) { if (!pay(+c)) return; S().own.push(v); } else A.fx('tap'); S().look = { ...S().look, [k]: v }; A.save(true); shop('Looking good.'); A.changed(); }; });
  $$('[data-buy]', s).forEach(b => { b.onclick = () => { if (!pay(+b.dataset.c)) return; S().bag[b.dataset.buy]++; A.save(true); shop('Packed.'); A.changed(); }; });
};

/* ---------- settings ---------- */
const settings = () => {
  const c = S().set, v = A.voices(), tog = (k, t, d) => `<label class="tog"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" data-set="${k}" ${c[k] ? 'checked' : ''}></label>`;
  const s = A.sheet(`${close}<h2 class="big">Settings</h2><fieldset class="seg"><legend>Daily goal</legend>${[[150, 'Light', 'about 8 min'], [300, 'Steady', 'about 15 min'], [500, 'Fast', 'about 25 min']].map(([n, t, d]) => `<label><input type="radio" name="goal" value="${n}" ${c.goal === n ? 'checked' : ''}><span><b>${t}</b><small>${n} XP, ${d}</small></span></label>`).join('')}</fieldset>
  <fieldset class="seg"><legend>Speaking speed</legend>${[[.75, 'Slow'], [.9, 'Relaxed'], [1, 'Natural']].map(([n, t]) => `<label><input type="radio" name="rate" value="${n}" ${c.rate === n ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}</fieldset>
  <label class="pickv"><b>Voice for conversations</b><select id="voice"><option value="">Best on this phone</option>${v.map(x => `<option value="${esc(x.voiceURI)}" ${c.voice === x.voiceURI ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}${A.tts ? `<option value="claude" ${c.voice === 'claude' ? 'selected' : ''}>Claude's voice (needs internet)</option>` : ''}</select></label><button class="btn ghost" id="tryv">${ic('sound')} Try it</button>${v.length ? '' : `<p class="sub">${A.tts ? 'This phone has no Italian voice of its own, so Claude\'s voice reads to you. With one of its own, the sound starts faster.' : 'This phone has no Italian voice yet.'} On iPhone, look under Settings, Accessibility, Spoken Content (Read &amp; Speak on newer ones), Voices, Italian. On Android, install Italian in the text-to-speech settings.</p>`}
  ${tog('sfx', 'Sound effects', 'Dings, horns and small vibrations')}${tog('mic', 'Speaking exercises', 'Turn off when you can\'t talk')}${tog('auto', 'Continue by itself', 'Right answers move on without a tap')}${tog('open', 'Open everything', 'Unlock every stop, boss and game')}
  <p class="sub">${A.cloud === 'on' ? 'Your progress is saved to your Claude account.' : 'Your progress is saved on this phone.'}</p><details class="move"><summary>Move progress to another copy of the app</summary><p class="sub">Copy your code here, open Settings in the other copy, paste it there and tap Bring it in. Nothing is lost on either side.</p><textarea id="code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Paste a code here" aria-label="Progress code"></textarea><div class="acts"><button class="btn ghost" id="copyp">Copy my code</button><button class="btn go" id="bring">Bring it in</button></div></details><div class="danger"><button class="link red" id="wipe">Start over from zero</button></div>`);
  $$('[data-set]', s).forEach(i => { i.onchange = () => { S().set[i.dataset.set] = i.checked; A.save(); A.changed(); }; }); $$('[name=goal],[name=rate]', s).forEach(i => { i.onchange = () => { S().set[i.name] = +i.value; A.save(); if (i.name === 'rate') A.say('Andiamo! La strada è lunga e bella.'); A.changed(); }; });
  $('#voice', s).onchange = e => { S().set.voice = e.target.value; A.save(); A.hush(); A.phone('Ciao! Mi piace il gelato.'); }; $('#tryv', s).onclick = () => A.say('Ciao! Mi piace il gelato.');
  const box = $('#code', s);
  A.packUp().then(code => { $('#copyp', s).onclick = async () => { try { await navigator.clipboard.writeText(code); A.toast('Copied. Paste it into the other copy.'); } catch { box.value = code; box.focus(); box.select(); A.toast('Select all of the code and copy it.'); } }; }).catch(() => { $('.move', s).hidden = true; });
  $('#bring', s).onclick = async () => { if (!box.value.trim()) return A.toast('Paste your code first.'); try { await A.unpack(box.value); } catch { return A.toast('That code isn\'t complete. Copy it again.'); } A.unsheet(); const n = A.next(); A.region = n.boss ?? Math.floor(n.n / 5); tab = 'map'; A.changed(true); A.toast('Your progress is here. Andiamo!'); };
  $('#wipe', s).onclick = () => { $('.danger', s).innerHTML = '<p>This deletes all your progress, coins and stamps for good.</p><div class="acts"><button class="btn ghost" id="keep">Keep it</button><button class="btn red" id="sure">Delete it all</button></div>'; $('#keep', s).onclick = settings; $('#sure', s).onclick = () => { A.reset(); A.unsheet(); A.region = 0; tab = 'map'; hello(); }; };
};

/* ---------- welcome ---------- */
const hello = () => {
  const p = A.layer(`<div class="hello"><div class="hzbox">${art.horizon(0)}<div class="hroad">${art.scooter(S().look, 'ride')}</div></div><div class="htext"><h1>Andiamo!</h1><p>I'm Briciola. We ride from Palermo to the Alps, one town at a time. Each town teaches you 20 words and a bit of grammar, then you use them in a game. Every region ends with a boss.</p><fieldset class="seg"><legend>How much time do you have each day?</legend>${[[150, 'Light', '8 min'], [300, 'Steady', '15 min'], [500, 'Fast', '25 min']].map(([n, t, d]) => `<label><input type="radio" name="goal" value="${n}" ${n === 300 ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset><div class="acts col"><button class="btn go" id="ride">Start in Palermo</button><button class="btn ghost" id="some">I know some Italian already</button></div></div></div>`, 'hellop');
  const set = () => { S().set.goal = +$('[name=goal]:checked', p).value; S().met = true; A.save(); A.fx('horn'); };
  $('#ride', p).onclick = () => { set(); A.stageGo(0, 0); }; $('#some', p).onclick = () => { set(); A.test(0, 5); };
};

/* ---------- wiring ---------- */
const SCREENS = { map, games, review, talk, pass };
A.changed = force => { if (!force && !$('#play').hidden) return; bars(); const a = document.activeElement; if (!force && a && view.contains(a) && a.matches('input')) return; const y = view.scrollTop; SCREENS[tab](); view.scrollTop = y; };
const go = t => { if (t === 'map' && tab === 'map') { const n = A.next(); A.region = n.boss ?? Math.floor(n.n / 5); } tab = t; A.unsheet(); bars(); SCREENS[tab](); view.scrollTop = 0; };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.tab) go(d.tab); else if (d.stop) A.openStop(+d.stop); else if (d.way) turn(+d.way); else if (d.game) A.game(d.game); else if (d.m) A.chat(+d.m); else if (d.do) ({ quests, shop, settings })[d.do]();
  else if (d.boss) { const r = +d.boss; if (A.bossOpen(r)) A.bossGo(r); else A.sheet(`${close}<div class="lockboss">${art.boss(r)}</div><h2 class="big">${esc(A.regions[r].boss)}</h2><p>${esc(A.regions[r].who)}</p><p class="sub">Finish all five stops in ${esc(A.regions[r].name)} to face him.</p>`); }
  else if (d.rule) { const [n, i] = d.rule.split('.'); A.sheet(`${close}<div class="card">${A.card(A.stops[n].cards[i])}</div>`); }
});
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (tab === 'map' && $('#play').hidden && +$('.map').dataset.h !== view.clientHeight) map(); }, 150); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) A.unsheet(); });
{ const n = A.next(); A.region = n.boss ?? Math.floor(n.n / 5); }
bars(); map(); setTimeout(() => A.warm(), 1200);
const talkAgain = () => { try { const c = JSON.parse(localStorage.getItem(CHAT)); localStorage.removeItem(CHAT); if (c && Date.now() - c.at < 10 * 60e3 && A.missions[c.i]) { A.chat(c.i, c.turns, c.text); return true; } } catch { /* nothing saved */ } return false; };
if (!S().met) hello(); else if (!A.resume() && !talkAgain()) { const f = A.thaw(); if (f) A.toast(`A streak freeze kept your ${A.streak()}-day streak alive.`, 5000); }
A.connect().then(() => { if (S().met && $('.hellop')) A.shut(); });
}
