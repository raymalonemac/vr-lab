/* node tools/preload.js : writes into index.html the list of every module the page needs, so that a browser asks for them all at once
   instead of finding them one layer at a time. Run it when a module is added; one that is missing from the list still works, only later. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), F = path.join(R, 'index.html'); let html = fs.readFileSync(F, 'utf8'); const seen = new Set();
const imps = s => [...s.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"]([^'"]+)['"]/g)].map(m => m[1]).filter(x => x[0] === '.');
const q = imps(html).map(x => path.normalize(x)); while (q.length) { const f = q.shift(); if (seen.has(f) || !fs.existsSync(path.join(R, f))) continue; seen.add(f); for (const i of imps(fs.readFileSync(path.join(R, f), 'utf8'))) q.push(path.normalize(path.join(path.dirname(f), i))); }
html = html.replace(/<!--preload-->[\s\S]*?<!--\/preload-->/, () => '<!--preload-->' + [...seen].map(f => `<link rel="modulepreload" href="./${f}">`).join('') + '<!--/preload-->'); fs.writeFileSync(F, html); console.log(seen.size, 'modules');
