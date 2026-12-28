/* ---------------------------------------------------------------------------
   BEATLINER1000 WITHOUT ITS PAGE (Dec 27, 2026): what the app (raymalonemac/beatliner1000)
   knows, for whoever plays it elsewhere: the rack (rack-modules.js, whose sound is worked
   out in rack-dsp.js with the same KIT) and the drum room of VR Lab (native sound: desk()).
   The four kits, the five settings of each drum, the five effects, the way a beat is drawn,
   what is learnt from the beats you keep, the MIDI file, the steps for the TR machines.
   Beats are kept where the app keeps them, in this browser: what is saved here is there too.

   A beat: { genre, kit, variant, pat: 10 x 16 of 0 1 2, tp: 10 x { lvl tune dec drv snd }, fx: { flt dly rev cmp vol }, bpm, swing }
   --------------------------------------------------------------------------- */
import { GEN } from './beat-styles.js';
export { GEN };
export const TRACKS = [['BD', 'Bass drum', 36], ['SD', 'Snare', 38], ['LT', 'Low tom', 43], ['HT', 'High tom', 50], ['RS', 'Rimshot', 37], ['HC', 'Hand clap', 39], ['CH', 'Closed hat', 42], ['OH', 'Open hat', 46], ['CC', 'Crash', 49], ['RC', 'Ride', 51]].map(([id, name, note]) => ({ id, name, note }));
export const IDX = Object.fromEntries(TRACKS.map((t, i) => [t.id, i])), GENRES = Object.keys(GEN), KITS = ['909', '808', '606', '505', '78', '707', 'DMX', 'LINN'];
export const TP_DEF = { lvl: 80, tune: 0, dec: 50, drv: 0, snd: 0 }, FX_DEF = { flt: 0, dly: 0, rev: 15, cmp: 30, vol: 80 };
const all = TRACKS.map(t => t.id); export const DEV = { 'TR-1000': { tracks: all, fold: {} }, 'TR-8S': { tracks: all, fold: {} }, 'TR-6S': { tracks: ['BD', 'SD', 'LT', 'HC', 'CH', 'OH'], fold: { HT: 'LT', RS: 'SD', CC: 'OH', RC: 'CH' } } };
export const KIT = {
 '606':{lp:13000,BD:{f0:130,f1:55,sw:.03,dec:.22,click:.08},SD:{tones:[240],tl:.25,td:.06,nhp:1200,nl:.85,nd:.14},LT:{f:120,dec:.2},HT:{f:180,dec:.18},RS:{f:[900,2200],dec:.018},HC:{bp:1400,n:2,tail:.1},
   CH:{type:'noise',hp:8000,bp:9500,dec:.035},OH:{type:'noise',hp:7500,bp:9000,dec:.28},CC:{type:'noise',hp:6000,bp:7500,dec:.9,metal:.3},RC:{type:'metal',base:55,bp:7000,dec:.6}},
 '505':{lp:9000,BD:{f0:110,f1:50,sw:.04,dec:.28,click:.3},SD:{tones:[220,400],tl:.6,td:.08,nhp:1600,nbp:2200,nl:.55,nd:.12},LT:{f:110,dec:.25,sq:1},HT:{f:170,dec:.22,sq:1},RS:{f:[1200,2600],dec:.02},HC:{bp:1500,n:1,tail:.12},
   CH:{type:'noise',hp:6000,bp:8000,dec:.05},OH:{type:'noise',hp:6000,bp:8000,dec:.3},CC:{type:'noise',hp:5000,bp:7000,dec:1,metal:.1},RC:{type:'bell',f:[1500,2370],dec:.5}},
 '909':{lp:20000,BD:{f0:240,f1:52,sw:.045,dec:.5,click:.45},SD:{tones:[190,335],tl:.55,td:.09,nhp:2400,nl:.8,nd:.22},LT:{f:125,dec:.32,sw:1.6},HT:{f:185,dec:.28,sw:1.6},RS:{f:[500,2000],dec:.025},HC:{bp:1250,n:3,tail:.16},
   CH:{type:'noise',hp:7500,bp:10500,dec:.06},OH:{type:'noise',hp:7000,bp:10000,dec:.4},CC:{type:'noise',hp:5000,bp:8000,dec:1.4,metal:.15},RC:{type:'metal',base:72,bp:8500,dec:1}},
 '808':{lp:20000,BD:{f0:150,f1:48,sw:.09,dec:.9,click:.15},SD:{tones:[180,330],tl:.5,td:.11,nhp:1800,nl:.55,nd:.17},LT:{f:100,dec:.45},HT:{f:165,dec:.4},RS:{f:[480,1700],dec:.03},HC:{bp:1100,n:4,tail:.2},
   CH:{type:'metal',base:40,bp:10000,dec:.04},OH:{type:'metal',base:40,bp:10000,dec:.45},CC:{type:'metal',base:47,bp:10000,dec:1.2,noise:.25},RC:{type:'bell',f:[540,800],dec:.35}},
 /* four more in the same spirit, not in the app yet: a preset box with a tiny kick, hissing metal and a tick for a rim; three early digital ones, dry and punchy */
 '78':{lp:11000,BD:{f0:95,f1:62,sw:.02,dec:.16,click:.05},SD:{tones:[260],tl:.3,td:.04,nhp:2600,nl:.55,nd:.11},LT:{f:200,dec:.09,sw:1.05},HT:{f:400,dec:.07,sw:1.05},RS:{f:[1700,2500],dec:.014},HC:{bp:2600,n:2,tail:.06},
   CH:{type:'metal',base:62,bp:9000,dec:.03},OH:{type:'metal',base:62,bp:8500,dec:.2},CC:{type:'noise',hp:7000,bp:9000,dec:.55,metal:.4},RC:{type:'bell',f:[835,1205],dec:.12}},
 '707':{lp:12000,BD:{f0:170,f1:58,sw:.028,dec:.24,click:.55},SD:{tones:[205,310],tl:.65,td:.08,nhp:1900,nl:.75,nd:.15},LT:{f:105,dec:.3,sw:1.25},HT:{f:175,dec:.24,sw:1.25},RS:{f:[1050,2100],dec:.022},HC:{bp:1350,n:3,tail:.13},
   CH:{type:'metal',base:58,bp:9000,dec:.05},OH:{type:'metal',base:58,bp:8800,dec:.36},CC:{type:'noise',hp:4500,bp:7000,dec:1.2,metal:.3},RC:{type:'metal',base:80,bp:7600,dec:.8}},
 'DMX':{lp:10000,BD:{f0:210,f1:60,sw:.03,dec:.2,click:.8},SD:{tones:[175,265],tl:.7,td:.1,nhp:1300,nbp:2600,nl:.95,nd:.19},LT:{f:92,dec:.38,sw:1.5},HT:{f:150,dec:.32,sw:1.5},RS:{f:[620,1500],dec:.03},HC:{bp:1050,n:4,tail:.15},
   CH:{type:'noise',hp:6200,bp:8200,dec:.045},OH:{type:'noise',hp:5800,bp:7800,dec:.33},CC:{type:'noise',hp:3800,bp:6200,dec:1.3,metal:.12},RC:{type:'metal',base:66,bp:7000,dec:.9}},
 'LINN':{lp:14000,BD:{f0:140,f1:64,sw:.022,dec:.17,click:.65},SD:{tones:[185,280],tl:.6,td:.07,nhp:1700,nl:.9,nd:.17},LT:{f:98,dec:.36,sw:1.4},HT:{f:160,dec:.3,sw:1.4},RS:{f:[820,1850],dec:.026},HC:{bp:1500,n:3,tail:.1},
   CH:{type:'noise',hp:7800,bp:9800,dec:.04},OH:{type:'noise',hp:7000,bp:9300,dec:.42},CC:{type:'noise',hp:5200,bp:8400,dec:1.5,metal:.2},RC:{type:'metal',base:76,bp:9000,dec:1.1}}
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), KEY = 'beatliner1000.v1';

/* ---- the beats you keep: the app's own drawer ---- */
export const shelf = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.profiles && o.profiles[o.active]) return o; } catch (_) {} return { active: 'My style', profiles: { 'My style': { saves: [] } } }; };
export const keepShelf = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (_) { return false; } };
export const save = s => { const o = shelf(); o.profiles[o.active].saves.push({ genre: s.genre, kit: s.kit, variant: s.variant || '', pat: s.pat.map(r => [...r]), tp: s.tp.map(p => ({ ...p })), fx: { ...s.fx }, bpm: s.bpm, swing: s.swing, ts: Date.now() }); return keepShelf(o) ? o.profiles[o.active].saves.filter(q => q.genre === s.genre).length : 0; };
export const nextStyle = () => { const o = shelf(), n = Object.keys(o.profiles); o.active = n[(n.indexOf(o.active) + 1) % n.length]; keepShelf(o); return o.active; };
export const newStyle = (name, saves = []) => { const o = shelf(); let k = String(name || 'Style').slice(0, 40), i = 2; const b = k; while (Object.hasOwn(o.profiles, k)) k = b + ' ' + i++; o.profiles[k] = { saves }; o.active = k; keepShelf(o); return k; };
const styleOf = genre => { const o = shelf(), sv = o.profiles[o.active].saves.filter(s => s.genre === genre), n = sv.length; if (!n) return { n: 0, w: 0 }; const avg = f => sv.reduce((a, s) => a + f(s), 0) / n;
  return { n, w: Math.min(.85, n / (n + 5)), hit: TRACKS.map((_, r) => Array.from({ length: 16 }, (_, c) => avg(s => s.pat[r][c] ? 1 : 0))), acc: TRACKS.map((_, r) => Array.from({ length: 16 }, (_, c) => { const h = sv.filter(s => s.pat[r][c]); return h.length ? h.filter(s => s.pat[r][c] === 2).length / h.length : 0; })), tp: TRACKS.map((_, r) => Object.fromEntries(Object.keys(TP_DEF).map(k => [k, avg(s => s.tp[r][k])]))), fx: Object.fromEntries(Object.keys(FX_DEF).map(k => [k, avg(s => s.fx[k])])), bpm: avg(s => s.bpm), sw: avg(s => s.swing) }; };
export const learnt = genre => { const s = styleOf(genre); return { n: s.n, w: Math.round(s.w * 100) }; };

/* ---- a new beat, the app's own way ---- */
const line = (r, sty, tpl = '................') => Array.from({ length: 16 }, (_, c) => { const ch = tpl[c]; let d = 0, acc = 0; if (ch >= '1' && ch <= '9') d = +ch / 9; else if (ch >= 'A' && ch <= 'I') { d = (ch.charCodeAt(0) - 64) / 9; acc = 1; } if (Math.random() >= (sty.w ? (1 - sty.w) * d + sty.w * sty.hit[r][c] : d)) return 0; return Math.random() < (sty.w ? (1 - sty.w) * acc + sty.w * sty.acc[r][c] : acc) ? 2 : 1; });
const choke = (s, lock) => { for (let c = 0; c < 16; c++) if (s.pat[IDX.OH][c] && s.pat[IDX.CH][c] && !lock[IDX.CH]) s.pat[IDX.CH][c] = 0; };
export const bestKit = s => { const g = GEN[s.genre]; return (g.v.find(v => v.n === s.variant) || g.v[0]).kit || g.kit; };
/* s: the beat as it stands, changed in place. lock: the drums left as they are. auto: the kit follows the genre */
export const generate = (s, lock = [], auto = true) => { const g = GEN[s.genre], sty = styleOf(s.genre), mix = (a, b) => sty.w ? Math.round((1 - sty.w) * a + sty.w * b) : a; let r0 = Math.random() * g.v.reduce((a, v) => a + v.w, 0), v = g.v[0]; for (const q of g.v) if ((r0 -= q.w) < 0) { v = q; break; } s.variant = v.n; if (auto) s.kit = v.kit || g.kit;
  TRACKS.forEach((t, r) => { if (lock[r]) return; s.pat[r] = line(r, sty, v.t[t.id]); const b = { ...TP_DEF, ...((g.snd || {})[t.id] || {}) }; for (const k in TP_DEF) s.tp[r][k] = mix(b[k], sty.w && sty.tp[r][k]); }); choke(s, lock);
  s.bpm = mix(Math.round(rnd(...(v.bpm || g.bpm))), sty.bpm); s.swing = mix(Math.round(rnd(...(v.sw || g.sw))), sty.sw); const f = { ...FX_DEF, ...(g.fx || {}) }; for (const k in FX_DEF) s.fx[k] = mix(f[k], sty.w && sty.fx[k]); return s; };
/* one drum drawn again, from any sub-style of the genre */
export const dice = (s, r, lock = []) => { const g = GEN[s.genre], id = TRACKS[r].id, L = g.v.filter(v => v.t[id]).map(v => v.t[id]), sty = styleOf(s.genre); if (g.dice && g.dice[id]) L.push(g.dice[id], g.dice[id]); for (let n = 0; n < 2; n++) { s.pat[r] = line(r, sty, L[Math.floor(Math.random() * L.length)]); if (s.pat[r].some(Boolean)) break; } choke(s, lock); return s; };

/* ---- the steps for a machine, and the MIDI file ---- */
export const stepsFor = (s, dev) => { const d = DEV[dev], out = {}; for (const id of d.tracks) out[id] = { hits: Array(16).fill(0), from: [] }; TRACKS.forEach((t, r) => { if (!s.pat[r].some(Boolean)) return; const host = d.tracks.includes(t.id) ? t.id : d.fold[t.id]; if (host !== t.id) out[host].from.push(t.id); s.pat[r].forEach((v, c) => { if (v) out[host].hits[c] = Math.max(out[host].hits[c], v); }); }); return out; };
export const midiFile = (s, dev) => { const vlq = n => { const b = [n & 127]; while (n >>= 7) b.unshift((n & 127) | 128); return b; }, PPQ = 96, six = 24, ev = []; for (const [id, v] of Object.entries(stepsFor(s, dev))) for (let b = 0; b < 4; b++) v.hits.forEach((h, c) => { if (!h) return; const t = (b * 16 + c) * six + (c % 2 ? Math.round(s.swing / 100 * six * .66) : 0), note = TRACKS[IDX[id]].note; ev.push([t, 0x99, note, h === 2 ? 127 : 96], [t + six / 2, 0x89, note, 0]); });
  ev.sort((a, b) => a[0] - b[0] || (a[1] === 0x89 ? -1 : 1)); const tempo = Math.round(6e7 / s.bpm), name = [...`BEATLINER1000 ${s.genre}`].map(c => c.charCodeAt(0) & 127), data = [0, 0xFF, 3, name.length, ...name, 0, 0xFF, 0x51, 3, tempo >> 16 & 255, tempo >> 8 & 255, tempo & 255, 0, 0xFF, 0x58, 4, 4, 2, 24, 8]; let last = 0; for (const e of ev) { data.push(...vlq(e[0] - last), e[1], e[2], e[3]); last = e[0]; } data.push(...vlq(64 * six - last), 0xFF, 0x2F, 0); const L = data.length;
  return new Uint8Array([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, PPQ, 0x4D, 0x54, 0x72, 0x6B, L >>> 24 & 255, L >> 16 & 255, L >> 8 & 255, L & 255, ...data]); };
export const styleFile = () => { const o = shelf(); return JSON.stringify({ app: 'BEATLINER1000', v: 1, name: o.active, saves: o.profiles[o.active].saves }); };
export const give = (name, data, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
const NOTE_IN={36:'BD',35:'BD',99:'BD',38:'SD',40:'SD',104:'SD',43:'LT',41:'LT',45:'LT',105:'LT',47:'HT',48:'HT',50:'HT',112:'HT',
  37:'RS',56:'RS',39:'HC',54:'HC',42:'CH',44:'CH',46:'OH',58:'OH',49:'CC',57:'CC',61:'CC',51:'RC',59:'RC',63:'RC',53:'RC'};
function parseMidi(buf){
  const d=new DataView(buf),u=new Uint8Array(buf),n=u.length;let p=0;
  const tag=()=>String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]);
  const vl=()=>{let v=0,b;do{b=u[p++];v=(v<<7)|(b&127);}while(b&128&&p<n);return v;};
  if(n<14||tag()!=='MThd')throw new Error('That is not a MIDI file');
  const div=d.getUint16(12);if(div&0x8000)throw new Error('SMPTE-timed MIDI is not supported');
  p=8+d.getUint32(4);const notes=[];let tempo=null;
  while(p+8<=n){const id=tag(),L=d.getUint32(p+4);p+=8;const end=Math.min(n,p+L);if(id!=='MTrk'){p=end;continue;}
    let t=0,rs=0;
    while(p<end){t+=vl();let st=u[p];if(st>=0x80)p++;else st=rs;
      if(st===0xFF){const ty=u[p++],len=vl();if(ty===0x51&&tempo===null&&len===3)tempo=(u[p]<<16)|(u[p+1]<<8)|u[p+2];p+=len;}
      else if(st===0xF0||st===0xF7){p+=vl();}
      else if(st>=0x80){rs=st;const hi=st&0xF0;if(hi===0xC0||hi===0xD0)p+=1;else{const a=u[p],b=u[p+1];p+=2;if(hi===0x90&&b>0)notes.push({t,n:a,v:b});}}
      else p++;}
    p=end;}
  return{div,notes,tempo};
}

/* a file chosen by hand: a MIDI beat goes into s, a style of the app goes on the shelf. done(what was done) */
export const open = (s, done) => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.mid,.midi,.json'; f.onchange = async () => { const q = f.files[0]; if (!q) return; try { if (/\.json$/i.test(q.name)) { const o = JSON.parse(await q.text()); if (o.app !== 'BEATLINER1000' || !Array.isArray(o.saves)) throw new Error('NOT A STYLE'); const ok = o.saves.filter(x => GEN[x.genre] && Array.isArray(x.pat) && x.pat.length === 10 && x.pat.every(r => Array.isArray(r) && r.length === 16) && Array.isArray(x.tp) && x.tp.length === 10 && x.fx).map(x => ({ genre: x.genre, kit: KIT[x.kit] ? x.kit : '606', variant: '', pat: x.pat.map(r => r.map(v => clamp(+v | 0, 0, 2))), tp: x.tp.map(p => Object.fromEntries(Object.keys(TP_DEF).map(k => [k, +p[k] || TP_DEF[k]]))), fx: Object.fromEntries(Object.keys(FX_DEF).map(k => [k, +x.fx[k] || FX_DEF[k]])), bpm: clamp(+x.bpm | 0, 60, 200), swing: clamp(+x.swing | 0, 0, 75), ts: +x.ts || Date.now() })); return done('STYLE ' + newStyle(o.name || 'Imported', ok), false); }
      const m = parseMidi(await q.arrayBuffer()), six = m.div / 4, hits = m.notes.filter(x => NOTE_IN[x.n]).map(x => ({ r: IDX[NOTE_IN[x.n]], s: Math.round(x.t / six), v: x.v })); if (!hits.length) throw new Error('NO DRUMS IN IT'); const bar = Math.floor(Math.min(...hits.map(h => h.s)) / 16) * 16; s.pat = TRACKS.map(() => Array(16).fill(0)); for (const h of hits) { const c = h.s - bar; if (c >= 0 && c < 16) s.pat[h.r][c] = Math.max(s.pat[h.r][c], h.v >= 110 ? 2 : 1); } if (m.tempo) s.bpm = clamp(Math.round(6e7 / m.tempo), 60, 200); done(q.name, true); } catch (e) { done(String(e.message || 'CANNOT READ IT').toUpperCase(), false); } }; f.click(); };

/* ---- the master effects, node for node as in the app: { bus, send, out, set(beat) }. Both the rack and the room go through them ---- */
export const effects = ac => { const G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, F = (type, f) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; return b; }, bus = G(1), send = G(1), klp = F('lowpass', 20000), lp = F('lowpass', 20000), hp = F('highpass', 10), cmp = ac.createDynamicsCompressor(), out = G(.8), dl = ac.createDelay(2), fb = G(.38), dret = G(0), cv = ac.createConvolver(), rret = G(0); klp.Q.value = .5; bus.connect(klp).connect(lp).connect(hp).connect(cmp).connect(out); send.connect(dl); dl.connect(fb).connect(dl); dl.connect(dret).connect(bus);
  const len = Math.floor(ac.sampleRate * 2.2), ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); } cv.buffer = ir; send.connect(cv).connect(rret).connect(bus); cmp.attack.value = .005; cmp.release.value = .12; const to = (p, v) => p.setTargetAtTime(v, ac.currentTime, .015);
  return { bus, send, out, set({ fx: f, kit, bpm }) { to(klp.frequency, KIT[kit].lp); to(lp.frequency, f.flt < 0 ? 20000 * Math.pow(.012, -f.flt / 50) : 20000); to(hp.frequency, f.flt > 0 ? 20 * Math.pow(150, f.flt / 50) : 10); to(dl.delayTime, Math.min(1.9, 60 / bpm * .75)); to(dret.gain, f.dly / 100 * .8); to(rret.gain, f.rev / 100 * .9); to(cmp.threshold, -f.cmp * .4); to(cmp.ratio, 1 + f.cmp / 12); to(out.gain, Math.pow(f.vol / 100, 1.5) * 1.2); }, stop() { for (const n of [bus, send, klp, lp, hp, cmp, dl, fb, dret, cv, rret, out]) n.disconnect(); } }; };

/* ---- the drums as the app plays them, with the browser's own sound parts. desk(ac, out): { set(beat), voice(track, when, strength) } ---- */
export const desk = (AC, dest) => { const S = { kit: '909', tp: TRACKS.map(() => ({ ...TP_DEF })) }, fx = effects(AC), noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } fx.out.connect(dest);
  const curve = k => { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 1023 * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }, trk = TRACKS.map(() => { const g = AC.createGain(), sh = AC.createWaveShaper(), sg = AC.createGain(); g.connect(sh); sh.connect(fx.bus); sh.connect(sg); sg.connect(fx.send); return { g, sh, sg, last: [], drv: -1 }; });
function env(g,t,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+dec);}
function src(r,node,t,dur){trk[r].last.push(node);node.start(t);node.stop(t+dur+.05);node.onended=()=>{const a=trk[r].last,i=a.indexOf(node);if(i>=0)a.splice(i,1);};}
function osc(r,type,f,t,dur,out){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(out);src(r,o,t,dur);return o;}
function nz(r,t,dur,out){const s=AC.createBufferSource();s.buffer=noise;s.connect(out);src(r,s,t,dur);return s;}
function filt(type,f,q,out){const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q||.7;b.connect(out);return b;}
function metal(r,base,t,dec,peak,out,bpf){
  const g=AC.createGain();g.connect(out);env(g,t,peak,dec);
  const bp=filt('bandpass',bpf||10000,.9,g),hp=filt('highpass',7000,.7,bp);
  [2,3,4.16,5.43,6.79,8.21].forEach(m=>osc(r,'square',base*m,t,dec,hp));
}
const CYM_LVL={CH:.55,OH:.5,CC:.35,RC:.45};
function voice(r,t,v){
  const id=TRACKS[r].id,p=S.tp[r],tf=Math.pow(2,p.tune/50),dm=.35+p.dec/100*2,o=trk[r].g,K=KIT[S.kit][id];
  if(id==='OH'||id==='CH'){const oh=trk[IDX.OH];oh.last.slice().forEach(n=>{try{n.stop(t);}catch(e){}});}
  const g=AC.createGain();g.connect(o);
  switch(id){
    case'BD':{env(g,t,v,K.dec*dm);const s=osc(r,'sine',K.f0*tf,t,K.dec*dm,g);s.frequency.exponentialRampToValueAtTime(K.f1*tf,t+K.sw);
      const c=AC.createGain();c.connect(o);env(c,t,v*K.click,.012);nz(r,t,.02,filt('highpass',1800,.7,c));break;}
    case'SD':{env(g,t,v*K.tl,K.td*dm);K.tones.forEach(f=>osc(r,'triangle',f*tf,t,K.td*dm,g));
      const n=AC.createGain();n.connect(o);env(n,t,v*K.nl,K.nd*dm);let dst=n;if(K.nbp)dst=filt('bandpass',K.nbp*tf,1.2,n);nz(r,t,K.nd*dm,filt('highpass',K.nhp*tf,.7,dst));break;}
    case'LT':case'HT':{const f=K.f*tf;env(g,t,v*.85,K.dec*dm);const dst=K.sq?filt('lowpass',f*5,.7,g):g;const s=osc(r,K.sq?'square':'sine',f*(K.sw||1.35),t,K.dec*dm,dst);s.frequency.exponentialRampToValueAtTime(f,t+.06);break;}
    case'RS':{env(g,t,v*.6,K.dec*dm);const b=filt('bandpass',K.f[1]*tf,4,g);osc(r,'square',K.f[0]*tf,t,.06,b);osc(r,'triangle',K.f[1]*tf,t,.06,b);break;}
    case'HC':{const b=filt('bandpass',K.bp*tf,1.6,g);g.gain.setValueAtTime(0,t);let d=0;for(let i=0;i<K.n-1;i++,d+=.011){g.gain.setValueAtTime(v*.9,t+d);g.gain.exponentialRampToValueAtTime(v*.15,t+d+.009);}
      g.gain.setValueAtTime(v*.85,t+d);g.gain.exponentialRampToValueAtTime(.0008,t+d+K.tail*dm);nz(r,t,d+K.tail*dm+.05,b);break;}
    default:{// CH OH CC RC
      const L=v*CYM_LVL[id],dec=K.dec*dm;
      if(K.type==='metal')metal(r,K.base*tf,t,dec,L,g,K.bp);
      else if(K.type==='noise'){env(g,t,L*1.1,dec);nz(r,t,dec,filt('highpass',K.hp*tf,.7,filt('bandpass',K.bp*tf,.8,g)));}
      else{env(g,t,L*1.2,dec);const b=filt('bandpass',K.f[1]*tf,2,g);K.f.forEach(f=>osc(r,'square',f*tf,t,dec,b));}
      if(K.metal){const m=AC.createGain();m.connect(o);metal(r,45*tf,t,dec,L*K.metal,m);}
      if(K.noise){const n=AC.createGain();n.connect(o);env(n,t,L*K.noise,dec);nz(r,t,dec,filt('highpass',5200*tf,.7,n));}
    }
  }
}


  return { voice, set(s) { S.kit = s.kit; S.tp = s.tp; s.tp.forEach((p, r) => { const t = trk[r]; t.g.gain.setTargetAtTime(Math.pow(p.lvl / 100, 1.6), AC.currentTime, .008); if (t.drv !== p.drv) { t.drv = p.drv; t.sh.curve = curve(p.drv / 6); } t.sg.gain.setTargetAtTime(p.snd / 100, AC.currentTime, .008); }); fx.set(s); }, stop() { trk.forEach(t => t.sh.disconnect()); fx.stop(); } }; };
