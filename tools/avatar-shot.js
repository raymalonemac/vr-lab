// Screenshots of tools/avatar-sheet.html: node tools/avatar-shot.js "m%3Dhair=/tmp/h.png" (serve on 8777 first)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
 const e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => m.type()==='error' && e.push(m.text()));
 for (const [q, f] of process.argv.slice(2).map(a => a.split('='))) { await p.goto('http://127.0.0.1:8777/tools/avatar-sheet.html?' + decodeURIComponent(q)); await p.waitForFunction(() => window.DONE || 0, null, { timeout: 30000 }).catch(()=>{}); await p.screenshot({ path: f }); }
 console.log('errors', e); await b.close(); })();
