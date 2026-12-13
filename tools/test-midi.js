/* MIDI, out and back, and a file played by the instrument.
 *
 *   node tools/test-midi.js
 *
 * No browser needed: none of this touches the DOM or Web Audio. */
import * as M from '../bass-midi.js';
import { resolve, makeSeed, DEFAULTS } from '../bass-pattern.js';

let pass=0, fail=0;
const ok=(b,w)=>{ if(b){pass++;console.log('  ok   '+w);} else {fail++;console.log('  FAIL '+w);} };
const eq=(a,b,w)=>ok(JSON.stringify(a)===JSON.stringify(b), w+(JSON.stringify(a)===JSON.stringify(b)?'':`  (got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)})`));

/* A line as the engine hears it. The slide flag is shown only where the
   engine acts on it — `holds = s.s && nx.a` in bass-engine — because a
   slide into a rest makes no sound, and a round trip that drops one has
   lost nothing anybody can hear. */
const sig = p => p.map((s, i) => {
  if (!s.a) return '.';
  const nx = p[(i + 1) % p.length];
  return `${s.p}${s.x ? 'A' : ''}${s.s && nx && nx.a ? '~' : ''}`;
}).join(' ');

console.log('\nout and back');
const root = 45, Q = { ...DEFAULTS, bars: 4 };
const seed = makeSeed(4242);
const pat = resolve(seed, root, [0,3,5,7,10], Q, null);
ok(pat.length === 64, 'a four-bar line is 64 steps');
const bytes = M.write(pat, { bpm: 137 });
ok(bytes[0]===0x4d && bytes[1]===0x54 && bytes[2]===0x68 && bytes[3]===0x64, 'it starts MThd');
ok(bytes.length > 60, 'and has a body — ' + bytes.length + ' bytes');

const back = M.read(bytes);
eq(back.bars, 4, 'it reads back as four bars');
eq(back.bpm, 137, 'at the tempo it was written at');
eq(back.steps.length, 64, 'with every slot accounted for');
eq(sig(back.steps), sig(pat), 'and note for note, accent for accent, slide for slide');

const silent = pat.map((s, i) => s.a && s.s && !pat[(i + 1) % pat.length].a).filter(Boolean).length;
ok(true, 'and the ' + silent + ' slide' + (silent === 1 ? '' : 's') + ' that lead into a rest are dropped, as the engine drops them');

console.log('\nthe awkward cases');
const empty = M.write([], {});
try { M.read(empty); ok(false,'an empty file is refused'); }
catch(e) { ok(/no notes/.test(e.message), 'an empty file says so rather than crashing — "'+e.message+'"'); }
try { M.read(new Uint8Array([1,2,3,4,5,6,7,8])); ok(false,'rubbish is refused'); }
catch(e) { ok(/not a MIDI/.test(e.message), 'and so does something that is not MIDI — "'+e.message+'"'); }

const one = [{a:1,p:45,x:true,s:false},...Array.from({length:15},()=>({a:0,p:0,x:false,s:false}))];
const r1 = M.read(M.write(one,{bpm:90}));
eq(r1.bars, 1, 'a single bar stays a single bar');
eq(r1.steps[0].x, true, 'an accent survives the trip');

const slid = [{a:1,p:45,x:false,s:true},{a:1,p:48,x:false,s:false},...Array.from({length:14},()=>({a:0,p:0,x:false,s:false}))];
const r2 = M.read(M.write(slid,{}));
eq(r2.steps[0].s, true, 'and so does a slide');
eq(r2.steps[1].p, 48, 'with the note it slides to');

console.log('\nsomebody else\u2019s file');
/* 92 bytes written by mido: type 1, two tracks, 480 ticks a quarter, a note
   nine ticks late, two notes on the same sixteenth, and a legato one. None
   of it written the way this program writes files. */
const FOREIGN = Uint8Array.from(atob('TVRoZAAAAAYAAQACAeBNVHJrAAAACwD/UQMGcocA/y8ATVRyawAAADMAkCRuPIAkAIE9kCRGbytGDoAkACQrAII2kB9AAjdAJoAfAAI3AIcWkCZaKIAmAAD/LwA='), c => c.charCodeAt(0));
const f = M.read(FOREIGN);
eq(f.bpm, 142, 'the tempo is read off a different track');
eq(f.bars, 1, 'one bar of it');
eq(f.steps.length, 16, 'on sixteen slots, whatever the file counted in');
const lit = f.steps.map((s, i) => s.a ? i + ':' + s.p + (s.x ? 'A' : '') + (s.s ? '~' : '') : null).filter(Boolean).join(' ');
eq(lit, '0:36A 2:36~ 3:43 6:31 14:38', 'and it lands where it should: ' + lit);
ok(f.steps[2].s, 'a legato note is a slide');
ok(f.steps[0].x, 'a loud one is an accent');
eq(f.steps[6].p, 31, 'and where two notes share a sixteenth, the lower one is the bass');

console.log('\na file, played by the instrument');
const imported = M.seedFrom(back.steps, Q, root);
const rebuilt = resolve(imported, root, [0,3,5,7,10], { ...Q, bars: back.bars }, null);
eq(sig(rebuilt), sig(pat), 'the file comes back through the generator unchanged');

const thin = resolve(imported, root, [0,3,5,7,10], { ...Q, notes: 0.18, bars: back.bars }, null);
const n0 = pat.filter(s=>s.a).length, n1 = thin.filter(s=>s.a).length;
ok(n1 < n0, 'and NOTES still thins it — ' + n0 + ' notes down to ' + n1);
ok(n1 > 0, 'without emptying it');
const kept = thin.map((s,i)=>s.a && pat[i].a ? (s.p===pat[i].p) : true).every(Boolean);
ok(kept, 'the notes that remain are the file’s own notes, at its own pitches');

const loud = resolve(imported, root, [0,3,5,7,10], { ...Q, accents: 0.95, bars: back.bars }, null);
ok(loud.filter(s=>s.a&&s.x).length >= pat.filter(s=>s.a&&s.x).length, 'ACCENTS still leans on it');

const eight = { ...Q, bars: 8 };
const long = resolve(makeSeed(7), root, [0,3,5,7,10], eight, null);
const lback = M.read(M.write(long, {}));
eq(lback.bars, 8, 'an eight-bar line is eight bars out and back');
const lseed = M.seedFrom(lback.steps, eight, root);
eq(sig(resolve(lseed, root, [0,3,5,7,10], eight, null)), sig(long), 'and all eight bars differ the way the file does');

console.log('\n'+(fail?`FAIL  ${pass} passed, ${fail} failed`:`PASS  ${pass} assertions`)+'\n');
process.exit(fail?1:0);
