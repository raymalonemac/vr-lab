/* what the rooms' games say, in every language, put in the list the Mac mini says (voix/lignes.json): the lines of tools/lang/18-jeux.txt
   that hold no number. Run by tools/lang-build.js */
import fs from 'fs';
const F = new URL('../voix/lignes.json', import.meta.url), a = JSON.parse(fs.readFileSync(F, 'utf8')), L = ['fr', 'en', 'es', 'zh', 'ja'], have = new Set(a.map(x => typeof x === 'string' ? 'fr' + x : x.l + x.t)); let n = 0;
const sweep = (file, K) => { let src; try { src = fs.readFileSync(new URL(file, import.meta.url), 'utf8'); } catch { return; }
  for (const r of src.split('\n')) { if (!r.includes(' ¦ ') || /[#{}·]|1er|2e |3e |4e /.test(r)) continue; r.split('¦').map(s => s.trim()).forEach((t, i) => { const l = K[i]; if (!l || !t || have.has(l + t)) return; have.add(l + t); a.push(l === 'fr' ? t : { t, l }); n++; }); } };
sweep('./lang/18-jeux.txt', L); sweep('./lang2/18-jeux.txt', ['fr', 'ru', 'pl', 'tr']);
fs.writeFileSync(F, JSON.stringify(a, null, 1) + '\n'); console.log(n, 'game lines added,', a.length, 'in all');
