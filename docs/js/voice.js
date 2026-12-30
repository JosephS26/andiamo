/* The Italian voice. Every fixed word and sentence has a recording (audio/*.mp3, listed in audio/clips.js).
   Anything else, such as Claude's replies, is read by the phone's own voice or Claude's (A.phone, in core.js). */
{
const A = window.A, { $ } = A, phone = A.say, hushPhone = A.hush;
A.phone = phone;

/* ---------- finding a recording ---------- */
A.clipKey = t => { t = String(t).replace(/\(.*?\)|[«»"*]/g, '').replace(/[’`]/g, "'").toLowerCase().trim(); const q = /\?$/.test(t); t = t.replace(/[.,!?;:…]/g, ' ').replace(/\s+/g, ' ').trim(); return t && q ? t + '?' : t; };
const clips = new Map();
for (const [pack, list] of Object.entries(A.clips || {})) { let at = 0; for (const x of list.split('|')) { const i = x.lastIndexOf('='), n = +x.slice(i + 1); clips.set(x.slice(0, i), { pack, at, n }); at += n; } }
const PRO = ['io', 'tu', 'lei', 'noi', 'voi', 'loro'];
A.clip = t => {
  const k = A.clipKey(t); if (!k) return null; const bare = k.replace(/\?$/, '');
  for (const x of [k, bare, bare + '?', bare.replace(/^'|'$/g, '')]) if (clips.has(x)) return clips.get(x);
  if (!bare.includes(' ')) for (const p of PRO) if (clips.has(p + ' ' + bare)) return clips.get(p + ' ' + bare);
  return null;
};

/* ---------- loading: recordings come in packs, one per stop ---------- */
const packs = {}, got = {};
const load = p => packs[p] ||= fetch(`audio/${p}.mp3`).then(r => { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); }).then(b => (got[p] = b)).catch(e => { delete packs[p]; throw e; });
const twice = p => load(p).catch(() => A.wait(500).then(() => load(p)));
/* the stops in reach are fetched ahead of time, nearest first */
A.warm = async () => {
  const r = A.reach(), id = n => 's' + String(n).padStart(2, '0'), near = [r, r + 1].filter(n => n < 40), old = [...Array(r).keys()].reverse();
  for (const p of [...near.map(id), 'x', ...old.map(id), 'p', 'n', ...(r > 5 ? ['v0'] : []), ...(r > 20 ? ['v1'] : []), ...(r > 22 ? ['v2'] : []), ...(r > 25 ? ['v3'] : [])]) { if (!got[p] && A.clips?.[p]) try { await load(p); } catch { return; } }
};

/* ---------- playing ---------- */
const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
/* a tenth of a second of silence; played inside a tap, it lets the phone play sound later on */
const HUSH = (() => { const n = 800, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); })();
let turn = 0, cut = null, open = false, ctx = null, src = null, url = '', btn = null, tapped = 0;
const wake = () => {
  if (!open) { el.src = HUSH; el.play().then(() => { open = true; }, () => { /* a later tap tries again */ }); }
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { /* the audio element is enough */ }
};
const BTN = '.sound,.slow,.again,[data-say],#again,#slowly,#tryv,#hint';
document.addEventListener('click', e => { btn = e.target.closest?.(BTN); tapped = Date.now(); if (!open || ctx?.state !== 'running') wake(); }, true);

const viaElement = (bytes, r, mine) => new Promise((ok, no) => {
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
  let t = setTimeout(() => no(new Error('silent')), 2500);
  el.onplaying = () => { if (mine !== turn) return; open = true; clearTimeout(t); t = setTimeout(ok, ((el.duration || 6) / r) * 1000 + 1200); };
  el.onended = () => { clearTimeout(t); ok(); }; el.onerror = () => { clearTimeout(t); no(new Error('media')); };
  el.preservesPitch = el.webkitPreservesPitch = true; el.src = url; el.defaultPlaybackRate = el.playbackRate = r;
  el.play().catch(e => { clearTimeout(t); no(e); });
});
const viaContext = async (bytes, r, mine) => {
  if (!ctx) throw new Error('no context'); if (ctx.state !== 'running') await Promise.race([ctx.resume(), A.wait(400)]); if (ctx.state !== 'running') throw new Error('asleep');
  const buf = await ctx.decodeAudioData(bytes.slice(0)); if (mine !== turn) return; src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = r; src.connect(ctx.destination);
  await new Promise(ok => { src.onended = ok; src.start(); });
};
const stop = () => { turn++; try { if (open) el.pause(); } catch { /* not playing */ } try { src?.stop(); } catch { /* not started */ } src = null; const c = cut; cut = null; c?.(); };
A.hush = () => { stop(); hushPhone(); };

let told = 0;
const silent = () => { if (Date.now() - told > 15000 && Date.now() - tapped < 9000) { told = Date.now(); A.toast('No sound came out. Check your volume and connection, then tap again.', 3600); } };
A.say = (text, slow = false) => {
  A.hush(); const mine = turn, hit = A.clip(text), byTap = Date.now() - tapped < 400;
  const b = byTap && btn?.isConnected ? btn : $('#play:not([hidden]) .sound'); b?.classList.add('talking');
  const work = async () => {
    if (!hit) return phone(text, slow);
    const r = A.clamp(A.S.set.rate * 1.07 * (slow ? .68 : 1), .5, 1.3); let bytes;
    try { const pack = got[hit.pack] || await twice(hit.pack); if (mine !== turn) return; bytes = pack.slice(hit.at, hit.at + hit.n); } catch { if (mine === turn) { if (!navigator.onLine) silent(); return phone(text, slow); } return; }
    try { await viaElement(bytes, r, mine); } catch (e) {
      if (mine !== turn) return;
      if (e.name === 'NotAllowedError' && Date.now() - tapped > 5000) { b?.classList.add('tapme'); return; } /* the phone wants a tap first */
      try { await viaContext(bytes, r, mine); } catch { if (mine !== turn) return; silent(); return phone(text, slow); }
    }
  };
  /* with the recording at hand, play() has to run inside the tap itself, so nothing is awaited before it */
  return Promise.race([work(), new Promise(ok => { cut = ok; })]).finally(() => { b?.classList.remove('talking'); });
};
addEventListener('visibilitychange', () => { if (document.hidden) A.hush(); });

/* ---------- tapping any Italian word reads it ---------- */
const glow = q => { const g = document.createElement('i'); g.className = 'glow'; g.style.cssText = `left:${q.left - 3}px;top:${q.top - 1}px;width:${q.width + 6}px;height:${q.height + 2}px`; document.body.append(g); setTimeout(() => g.remove(), 700); };
const wordAt = (box, x, y) => {
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), all = []; let n, text = '';
  while ((n = walk.nextNode())) { all.push([n, text.length]); text += n.data; }
  const at = i => { let k = all.length - 1; while (k > 0 && all[k][1] > i) k--; return [all[k][0], i - all[k][1]]; };
  let best = null, far = 14;
  for (const m of text.matchAll(/[\p{L}'’]+/gu)) {
    const r = document.createRange(), a = at(m.index), z = at(m.index + m[0].length - 1); r.setStart(...a); r.setEnd(z[0], z[1] + 1);
    for (const q of r.getClientRects()) { const d = Math.max(q.left - x, x - q.right, 0) + Math.max(q.top - y, y - q.bottom, 0); if (d < far) { far = d; best = { w: m[0], q }; } }
  }
  return best;
};
document.addEventListener('click', e => {
  if (e.target.closest('button,a,input,textarea,label,summary,[data-say]')) return; const box = e.target.closest('[lang="it"]'); if (!box) return;
  const whole = box.textContent.trim(), few = whole.split(/\s+/).length <= 3 && !box.querySelector('small') && A.clip(whole);
  const f = few ? { w: whole, q: box.getBoundingClientRect() } : wordAt(box, e.clientX, e.clientY); if (!f) return;
  if (!few) glow(f.q); A.say(f.w);
});

/* ---------- rule cards: Italian in bold and in tables can be tapped ---------- */
const plain = t => t.replace(/\*\*/g, '').trim(), tap = (t, inner) => `<b class="tap" role="button" tabindex="0" lang="it" data-say="${A.esc(t)}">${inner}</b>`;
A.mdSay = t => A.esc(t).replace(/\*\*(.+?)\*\*/g, (m, x) => { const it = x.replace(/&#39;/g, "'"); return A.clip(it) && !/^-/.test(x) ? tap(it, x) : `<b>${x}</b>`; });
A.cellSay = (c, row) => {
  const p = plain(c), two = p.match(/^(?:nation|city|possible|famous), (.+)$/), t = two ? two[1] : p;
  return p && !/^-|\+|→/.test(p) && !row.includes('go') && A.clip(t) ? `<td class="tap" role="button" tabindex="0" data-say="${A.esc(t)}">${A.md(c)}</td>` : `<td>${A.mdSay(c)}</td>`;
};
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.tap')) { e.preventDefault(); e.target.click(); } });
}
