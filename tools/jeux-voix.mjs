/* what the rooms' games say, in the five languages, put in the list the Mac mini says (voix/lignes.json): the lines of tools/lang/18-jeux.txt
   that hold no number. Run by tools/lang-build.js */
import fs from 'fs';
const F = new URL('../voix/lignes.json', import.meta.url), a = JSON.parse(fs.readFileSync(F, 'utf8')), L = ['fr', 'en', 'es', 'zh', 'ja'], have = new Set(a.map(x => typeof x === 'string' ? 'fr' + x : x.l + x.t)); let n = 0;
for (const r of fs.readFileSync(new URL('./lang/18-jeux.txt', import.meta.url), 'utf8').split('\n')) { if (!r.includes(' ¦ ') || /[#{}·]|1er|2e |3e |4e /.test(r)) continue; r.split('¦').map(s => s.trim()).forEach((t, i) => { if (!t || have.has(L[i] + t)) return; have.add(L[i] + t); a.push(i ? { t, l: L[i] } : t); n++; }); }
fs.writeFileSync(F, JSON.stringify(a, null, 1) + '\n'); console.log(n, 'game lines added,', a.length, 'in all');
