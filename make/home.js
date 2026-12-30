/* Only in the Home Screen version: offline copy, and help with adding the app to the Home Screen */
{
const A = window.A, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* works online without it */ });
navigator.storage?.persist?.().catch(() => { /* the phone decides */ });
/* every recording is fetched once in the background, so the whole app then works without internet */
const all = async () => { for (const p of Object.keys(A.clips || {})) { try { const u = `audio/${p}.mp3`; if (!('caches' in window) || !await caches.match(u)) await fetch(u); } catch { return; } await A.wait(150); } };
setTimeout(all, 9000);
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
const KEY = 'andiamo.home', seen = () => { try { return localStorage.getItem(KEY); } catch { return '1'; } };
if (!app && !seen()) setTimeout(() => {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const s = A.sheet(`<h2 class="big">Put me on your Home Screen</h2>${ios ? '<ol class="how"><li>Tap the <b>Share</b> button in Safari. On newer iPhones it is behind the three dots.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>From then on, open Andiamo from its icon.</li></ol>' : '<ol class="how"><li>Tap <b>Add it now</b>. If nothing happens, open the browser menu and choose <b>Add to Home screen</b> or <b>Install app</b>.</li><li>From then on, open Andiamo from its icon.</li></ol>'}<p class="sub">Do this before you start playing, because the icon keeps its own progress. To bring progress from the Claude version, open Settings inside the new icon.</p><div class="acts">${ios ? '' : '<button class="btn go" id="addit">Add it now</button>'}<button class="btn ${ios ? 'go' : 'ghost'}" id="later">${ios ? 'Got it' : 'Not now'}</button></div>`);
  const done = () => { try { localStorage.setItem(KEY, '1'); } catch { /* asks again next time */ } A.unsheet(); };
  s.querySelector('#later').onclick = done; const b = s.querySelector('#addit'); if (b) b.onclick = async () => { if (!ask) return A.toast('Open the browser menu and choose Add to Home screen.'); ask.prompt(); await ask.userChoice; done(); };
}, 600);
}
