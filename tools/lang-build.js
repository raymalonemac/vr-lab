/* tools/lang/*.txt → lang/<l>.json.  One line: French ¦ English ¦ Español ¦ 中文 ¦ 日本語.  '#' in a line is a number, '{}' anything. Lines starting with // are notes.
   tools/lang2/*.txt does the same for the three later languages, keyed on the same French: French ¦ Русский ¦ Polski ¦ Türkçe. A file may be
   missing there, or hold only some of the lines: whatever is not translated stays in French. The six classrooms are not shown in these
   three languages, so 15, 16 and 17 have no second file at all.
   Also writes the spoken lines in the other languages into voix/lignes.json (the Mac mini says them). */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), L = ['en', 'es', 'zh', 'ja', 'ru', 'pl', 'tr'], T = L.map(() => ({})), P = L.map(() => []); let n = 0;
const read = (dir, wide, cols) => { const here = path.join(__dirname, dir); if (!fs.existsSync(here)) return; for (const f of fs.readdirSync(here).sort()) { if (!f.endsWith('.txt')) continue; fs.readFileSync(path.join(here, f), 'utf8').split('\n').forEach((l, i) => { if (!l.trim() || l.startsWith('//')) return; const a = l.split('¦').map(s => s.trim()); if (a.length !== wide) return console.log('!', dir + '/' + f, i + 1, a.length, l.slice(0, 60)); n++; cols.forEach((k, j) => { if (!a[j + 1]) return; if (a[0].includes('{}')) P[k].push([a[0], a[j + 1]]); else T[k][a[0]] = a[j + 1]; }); }); } };
read('lang', 5, [0, 1, 2, 3]); read('lang2', 4, [4, 5, 6]);
/* the six classrooms show in French, English and Spanish only: what is theirs alone (in 15, 16 and 17, or naming the room, and not needed by the later languages) is left out of Chinese and Japanese as well */
const room = new Set(); for (const f of ['15-quiz', '16-quiz4e', '17-quiz6e']) for (const r of fs.readFileSync(path.join(__dirname, 'lang', f + '.txt'), 'utf8').split('\n')) room.add(r.split('¦')[0].trim());
for (const k of [2, 3]) { for (const s of Object.keys(T[k])) if (T[4][s] === undefined && (room.has(s) || /salle de \de/i.test(s))) delete T[k][s]; P[k] = P[k].filter(([a]) => !room.has(a) || P[4].some(q => q[0] === a)); }
fs.mkdirSync(path.join(R, 'lang'), { recursive: true }); L.forEach((l, k) => fs.writeFileSync(path.join(R, 'lang', l + '.json'), JSON.stringify({ t: T[k], p: P[k] }))); console.log(n, 'lines');
const V = path.join(R, 'voix/lignes.json'), all = JSON.parse(fs.readFileSync(V, 'utf8')), fr = all.filter(x => typeof x === 'string'), tr = (s, k) => { if (T[k][s] !== undefined) return T[k][s]; for (const [a, b] of P[k]) { const m = new RegExp('^' + a.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$').exec(s); if (m) return b.replace('{}', T[k][m[1]] ?? m[1]); } return null; };
const quiz = new Set(); for (const f of ['15-quiz', '16-quiz4e', '17-quiz6e']) for (const r of fs.readFileSync(path.join(__dirname, 'lang', f + '.txt'), 'utf8').split('\n')) quiz.add(r.split('¦')[0].trim());
const out = fr.filter(s => !/^[\p{L}’' -]+$/u.test(s) || quiz.has(s) || T[0][s] !== undefined || T[0][s + '.'] !== undefined || /[.!?…]$/.test(s)); for (const s of fr) for (const k of L.map((_, i) => i)) { const t = tr(s, k) ?? (s.endsWith('.') ? tr(s.slice(0, -1), k) : null); if (t) out.push({ t, l: L[k] }); else if (!quiz.has(s)) console.log('? voice', L[k], s); } fs.writeFileSync(V, JSON.stringify(out, null, 1) + '\n');

require('child_process').execSync('node ' + JSON.stringify(path.join(__dirname, 'pluuume-voix.mjs')), { stdio: 'inherit' });   /* Pluuume's own sentences */
require('child_process').execSync('node ' + JSON.stringify(path.join(__dirname, 'quiz-voix.mjs')), { stdio: 'inherit' });
require('child_process').execSync('node ' + JSON.stringify(path.join(__dirname, 'jeux-voix.mjs')), { stdio: 'inherit' });   /* the rooms' games */
