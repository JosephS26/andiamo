/* node build.js: copies ../../andiamo into ../site as an installable app */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), src = path.resolve(__dirname, '../../andiamo'), out = path.resolve(__dirname, '../site');
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(src, out, { recursive: true });
fs.copyFileSync(__dirname + '/home.js', out + '/js/home.js'); fs.cpSync(__dirname + '/icons', out + '/icons', { recursive: true });
let h = fs.readFileSync(out + '/index.html', 'utf8').replace(/<meta name="claude:search"[^>]*>\n/, '');
h = h.replace('</title>', `</title>
<meta name="robots" content="noindex">
<meta name="description" content="Italian learning game for a phone, from first words to upper intermediate.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Andiamo">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15122b" media="(prefers-color-scheme: dark)">`).replace('<script src="js/app.js"></script>', '<script src="js/app.js"></script>\n<script src="js/home.js"></script>').replace('<link rel="stylesheet" href="css/app.css">', '<link rel="stylesheet" href="css/app.css">\n<style>.how { list-style: decimal; padding-left: 22px; display: grid; gap: 8px; }</style>');
fs.writeFileSync(out + '/index.html', h);
fs.writeFileSync(out + '/manifest.webmanifest', JSON.stringify({ name: 'Andiamo', short_name: 'Andiamo', description: 'Learn Italian on a road trip from Palermo to the Alps.', id: './', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#1f45cf', theme_color: '#1f45cf', lang: 'en', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));
fs.writeFileSync(out + '/.nojekyll', '');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : [path.relative(out, path.join(d, f.name))]), all = walk(out).filter(f => !f.startsWith('.')).sort();
const sum = l => { const x = createHash('sha256'); l.forEach(f => x.update(f).update(fs.readFileSync(path.join(out, f)))); return x.digest('hex').slice(0, 10); }, shell = all.filter(f => !f.endsWith('.mp3'));
fs.writeFileSync(out + '/sw.js', fs.readFileSync(__dirname + '/sw.js', 'utf8').replace("'VERSION'", `'${sum(shell)}'`).replace('-AUDIO', '-' + sum(all.filter(f => f.endsWith('.mp3')))).replace('/*FILES*/', ['./', ...shell.filter(f => f !== 'index.html')].map(f => `'${f}'`).join(', ')));
console.log(all.length, 'files,', Math.round(all.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0) / 1e5) / 10, 'MB');
