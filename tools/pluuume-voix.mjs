/* every sentence of Pluuume's game in the other languages, put in the list that the Mac mini says (voix/lignes.json).
   After a change in pluuume-langues.js or tools/lang/13-pluuume.txt:  node tools/lang-build.js && node tools/pluuume-voix.mjs */
import fs from 'fs'; import { allOf } from '../pluuume-langues.js';
const F = new URL('../voix/lignes.json', import.meta.url), a = JSON.parse(fs.readFileSync(F, 'utf8')), L = ['en', 'es', 'zh', 'ja'], have = new Set(a.filter(x => x.l).map(x => x.l + x.t)); let n = 0;
const add = (t, l) => { if (!have.has(l + t)) { have.add(l + t); a.push({ t, l }); n++; } };
const spoken = file => { let src; try { src = fs.readFileSync(new URL(file, import.meta.url), 'utf8'); } catch { return []; } return src.split('// written')[0].split('\n').filter(x => x && !x.startsWith('//')).map(x => x.split('¦').map(s => s.trim()).slice(1)); };
const sweep = (file, K) => { const rows = spoken(file); K.forEach((l, i) => { for (const r of rows) add(r[i], l); for (const t of allOf(l) || []) add(t, l); }); };
sweep('./lang/13-pluuume.txt', L); sweep('./lang2/13-pluuume.txt', ['ru', 'pl', 'tr']);
fs.writeFileSync(F, JSON.stringify(a, null, 1) + '\n'); console.log(n, 'added,', a.length, 'in all');
