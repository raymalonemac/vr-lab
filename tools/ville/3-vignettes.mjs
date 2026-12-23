import sharp from 'sharp'; import fs from 'fs';
const F=fs.readdirSync('/tmp/bk/lay').sort(), L=[]; for(const [i,f] of F.entries()) L.push({input: await sharp('/tmp/bk/lay/'+f).ensureAlpha().resize(32,32,{fit:'fill'}).png().toBuffer(), left:0, top:i*32});
await sharp({create:{width:32,height:32*F.length,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(L).webp({quality:90,alphaQuality:95,exact:true}).toFile('/tmp/bk/out/vignettes.webp');
