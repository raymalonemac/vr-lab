/* what the quiz halls say, in the five languages, put in the list the Mac mini says (voix/lignes.json): every line of tools/lang/15, 16, 17
   cut the way quiz-voix.js cuts it, and every number word. Run by tools/lang-build.js */
import fs from 'fs'; import { parts, every } from '../quiz-voix.js';
const F = new URL('../voix/lignes.json', import.meta.url), a = JSON.parse(fs.readFileSync(F, 'utf8')), L = ['fr', 'en', 'es', 'zh', 'ja'], have = new Set(a.map(x => typeof x === 'string' ? 'fr' + x : x.l + x.t)); let n = 0;
const add = (t, l) => { if (!t || have.has(l + t)) return; have.add(l + t); a.push(l === 'fr' ? t : { t, l }); n++; };
for (const f of ['15-quiz', '16-quiz4e', '17-quiz6e']) for (const r of fs.readFileSync(new URL(`./lang/${f}.txt`, import.meta.url), 'utf8').split('\n')) { if (!r.trim() || r.startsWith('//') || /^[A-ZÉ· 4e]+ ¦/.test(r)) continue; r.split('¦').map(s => s.trim()).forEach((t, i) => { const q = t.replace(/#/g, '7'); for (const p of parts(q, L[i])) if (!/^\d/.test(p)) add(p, L[i]); }); }
for (const l of L) for (const w of every(l)) add(w, l); fs.writeFileSync(F, JSON.stringify(a, null, 1) + '\n'); console.log(n, 'quiz lines added,', a.length, 'in all');
