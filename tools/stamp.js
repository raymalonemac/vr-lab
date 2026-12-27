/* node tools/stamp.js   (run at every push, last thing before the commit)
   Writes into index.html the fingerprint of every code file, in its import map and its preloads: './x.js' is asked for as './x.js?h=1a2b3c4d5e'.
   A page can then only ever run with the very files it was published with: an old copy of one of them, kept by the phone or by the host for a few
   minutes after a push, has another address. An unchanged file keeps its address, so it is not fetched again. sw.js checks the fingerprint too. */
const { readFileSync, writeFileSync } = require('fs'), { execSync } = require('child_process'), { createHash } = require('crypto'), { join } = require('path');
const root = join(__dirname, '..'), files = execSync('git ls-files -co --exclude-standard', { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(f => /\.m?js$/.test(f) && !/^(server|tools)\/|^sw\.js$/.test(f));
const H = {}; for (const f of files) { try { H['./' + f] = './' + f + '?h=' + createHash('sha256').update(readFileSync(join(root, f))).digest('hex').slice(0, 10); } catch {} }
const p = join(root, 'index.html'); let s = readFileSync(p, 'utf8');
s = s.replace(/<script type="importmap">.*?<\/script>/s, () => '<script type="importmap">' + JSON.stringify({ imports: { three: H['./lib/three.module.js'], ...H,
  /* the rack is loaded from its own site: there it speaks with the lab's languages and minds the lab's mute key */ '/doubled-musical-octo-computing-machine/lang.js': H['./lang.js'], '/doubled-musical-octo-computing-machine/room-radio.js': H['./room-radio.js'] } }) + '</script>');
s = s.replace(/(<link rel="modulepreload" href=")(\.\/[^"?]+)(?:\?[^"]*)?"/g, (m, a, f) => a + (H[f] || f) + '"');
writeFileSync(p, s); console.log('stamped', Object.keys(H).length);
