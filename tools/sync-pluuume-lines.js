// Copies pluuume-lines.js into the Pluuume app (index.html, between the PLUUUME-LINES markers).
// usage: node tools/sync-pluuume-lines.js ../pluuume/index.html
const fs = require('fs'), path = require('path');
const app = process.argv[2] || path.join(__dirname, '../../pluuume/index.html');
const src = fs.readFileSync(path.join(__dirname, '../pluuume-lines.js'), 'utf8').replace(/^export /gm, '');
const A = '/* PLUUUME-LINES */', B = '/* /PLUUUME-LINES */';
let html = fs.readFileSync(app, 'utf8');
const i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) throw new Error('markers not found in ' + app);
html = html.slice(0, i + A.length) + '\n' + src.trim() + '\n' + html.slice(j);
fs.writeFileSync(app, html);
console.log('synced', src.length, 'chars into', app);
