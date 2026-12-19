/* after adding recordings to voix/: node tools/voix-ids.js (writes the list the lab reads) */
const fs = require('fs'), d = __dirname + '/../voix/'; const a = fs.readdirSync(d).filter(f => f.endsWith('.m4a')).map(f => f.slice(0, -4)).sort(); fs.writeFileSync(d + 'ids.json', JSON.stringify(a)); console.log(a.length);
