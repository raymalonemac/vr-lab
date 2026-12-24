/* =========================================================================
   STYLED THEME — the room's look, read from one style object.
   Every style in styles.js is a set of colours and a few named "kinds"
   (what the walls are made of, what the floor is made of, what is out the
   window). This file turns those into the textures and materials the room
   asks THEME for. Anything a style does not mention falls back to the
   neumorphic theme in index.html.
   ========================================================================= */
import { PHONE, POCKET, later } from './lean.js';
export function makeStyledTheme(THREE, S, K) {
  const { bake, grain, insetPanel, roundRect } = K;

  /* ---------- small helpers ---------- */
  const rng = seed => { let s = (seed % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const cl = v => Math.max(0, Math.min(255, Math.round(v)));
  const rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  const jit = (c, r, amt) => { const [a, b, d] = rgb(c); const n = (r() - 0.5) * amt; return `rgb(${cl(a + n)},${cl(b + n)},${cl(d + n)})`; };
  const num = c => parseInt(c.slice(1), 16);
  const pick = (list, r) => list[Math.floor(r() * list.length) % list.length];
  const FONTS = {
    sans:  '"Avenir Next", "Avenir", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    grot:  '"Helvetica Neue", Helvetica, Arial, Roboto, sans-serif',
    serif: '"Didot", "Bodoni 72", Georgia, "Times New Roman", serif',
    slab:  '"Rockwell", "Roboto Slab", Georgia, serif',
    geo:   '"Futura", "Century Gothic", "Avenir Next", Roboto, sans-serif',
    mono:  'ui-monospace, "SF Mono", Menlo, Consolas, "Roboto Mono", monospace'
  };
  const font = FONTS[S.font] || FONTS.sans;

  function blotches(ctx, w, h, r, n, size, cols, alpha) {
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = size * (0.4 + r());
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, rgba(pick(cols, r), alpha * (0.4 + r() * 0.6)));
      g.addColorStop(1, rgba(cols[0], 0));
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
  function veins(ctx, w, h, r, n, col, alpha, scale) {
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      let x = r() * w, y = r() * h, a = r() * Math.PI * 2;
      ctx.strokeStyle = rgba(col, alpha * (0.3 + r() * 0.7));
      ctx.lineWidth = 0.6 + r() * 2.2 * scale;
      ctx.beginPath(); ctx.moveTo(x, y);
      const steps = 30 + r() * 60;
      for (let k = 0; k < steps; k++) {
        a += (r() - 0.5) * 0.7; x += Math.cos(a) * 9 * scale; y += Math.sin(a) * 9 * scale;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  function shapes(ctx, w, h, r, n, cols, size, kinds) {
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = size * (0.5 + r()), k = pick(kinds, r), c = pick(cols, r);
      ctx.save(); ctx.translate(x, y); ctx.rotate(r() * Math.PI * 2);
      ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = s * 0.18; ctx.lineCap = 'round';
      ctx.beginPath();
      if (k === 'dot') { ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2); ctx.fill(); }
      else if (k === 'tri') { ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, s / 2); ctx.lineTo(-s / 2, s / 2); ctx.closePath(); ctx.fill(); }
      else if (k === 'ring') { ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.stroke(); }
      else if (k === 'bar') { ctx.fillRect(-s / 2, -s * 0.1, s, s * 0.2); }
      else if (k === 'squiggle') { ctx.moveTo(-s, 0); for (let j = 0; j <= 8; j++) ctx.lineTo(-s + j * s / 4, (j % 2 ? -1 : 1) * s * 0.25); ctx.stroke(); }
      else if (k === 'half') { ctx.arc(0, 0, s * 0.45, 0, Math.PI); ctx.fill(); }
      else if (k === 'square') { ctx.fillRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6); }
      ctx.restore();
    }
  }
  function hexPath(ctx, x, y, R) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
    ctx.closePath();
  }

  /* ---------- surfaces drawn by kind ---------- */
  function paintSurface(ctx, w, h, PPM, d, seed) {
    const r = rng(seed);
    const sz = (d.size || 0.3) * PPM;
    const a = d.a, b = d.b, c = d.c || d.b;
    switch (d.kind) {
      case 'plaster':
        blotches(ctx, w, h, r, Math.round(w * h / 9000), 0.5 * PPM, [a, b], d.amt || 0.08);
        break;
      case 'concrete': {
        blotches(ctx, w, h, r, Math.round(w * h / 6000), 0.35 * PPM, [a, b], 0.1);
        const jw = (d.joint || 1.2) * PPM, jh = (d.jointH || 0.6) * PPM;
        ctx.strokeStyle = rgba(b, 0.35); ctx.lineWidth = 2;
        for (let x = jw; x < w; x += jw) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = h; y > 0; y -= jh) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        if (d.ties) {
          ctx.fillStyle = rgba(b, 0.55);
          for (let x = jw / 4; x < w; x += jw / 2) for (let y = h - jh / 2; y > 0; y -= jh) { ctx.beginPath(); ctx.arc(x, y, 0.018 * PPM, 0, 7); ctx.fill(); }
        }
        break;
      }
      case 'slats': {
        for (let x = 0; x < w; x += sz) {
          ctx.fillStyle = jit(a, r, d.jit || 26); ctx.fillRect(x, 0, sz - (d.gap || 0.012) * PPM, h);
          ctx.fillStyle = rgba(b, 0.9); ctx.fillRect(x + sz - (d.gap || 0.012) * PPM, 0, (d.gap || 0.012) * PPM, h);
          ctx.globalAlpha = 0.12; veins(ctx, sz, h, r, 3, b, 0.6, 0.6); ctx.globalAlpha = 1;
        }
        break;
      }
      case 'brick': {
        const bh = 0.075 * PPM, bw = 0.23 * PPM, m = 0.012 * PPM;
        ctx.fillStyle = b; ctx.fillRect(0, 0, w, h);
        for (let row = 0, y = h; y > -bh; row++, y -= bh) {
          for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
            ctx.fillStyle = jit(pick([a, c], r), r, d.jit || 40); ctx.fillRect(x + m / 2, y - bh + m / 2, bw - m, bh - m);
          }
        }
        break;
      }
      case 'tiles': case 'zellige': {
        const g = (d.grout || 0.006) * PPM;
        ctx.fillStyle = b; ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
          ctx.fillStyle = jit(d.kind === 'zellige' ? pick([a, c], r) : a, r, d.jit || 14);
          ctx.fillRect(x + g / 2, y + g / 2, sz - g, sz - g);
          if (d.kind === 'zellige') {
            const hl = ctx.createLinearGradient(x, y, x + sz, y + sz);
            hl.addColorStop(0, 'rgba(255,255,255,0.28)'); hl.addColorStop(0.5, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(0,0,0,0.12)');
            ctx.fillStyle = hl; ctx.fillRect(x + g / 2, y + g / 2, sz - g, sz - g);
          }
        }
        break;
      }
      case 'checker': {
        ctx.save();
        if (d.diag) { ctx.translate(w / 2, h / 2); ctx.rotate(Math.PI / 4); ctx.translate(-w, -h); }
        const n = Math.ceil((d.diag ? 2 : 1) * Math.max(w, h) * 1.5 / sz);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          ctx.fillStyle = jit((i + j) % 2 ? a : b, r, d.jit || 6);
          ctx.fillRect(i * sz, j * sz, sz + 0.5, sz + 0.5);
        }
        ctx.restore();
        break;
      }
      case 'planks': {
        const L = (d.len || 1.8) * PPM;
        for (let y = 0; y < h; y += sz) {
          let x = -r() * L;
          while (x < w) {
            const l = L * (0.6 + r() * 0.8);
            ctx.fillStyle = jit(a, r, d.jit || 30); ctx.fillRect(x, y, l, sz);
            ctx.save(); ctx.beginPath(); ctx.rect(x, y, l, sz); ctx.clip();
            ctx.globalAlpha = 0.35; veins(ctx, l, sz, r, 2, b, 0.5, 0.5);
            ctx.restore();
            ctx.fillStyle = rgba(b, 0.55); ctx.fillRect(x, y, 2, sz);
            x += l;
          }
          ctx.fillStyle = rgba(b, 0.6); ctx.fillRect(0, y, w, 2);
        }
        break;
      }
      case 'chevron': {
        const L = sz * 4;
        for (let y = -sz; y < h + sz; y += sz) for (let x = 0, k = 0; x < w + L; x += L / 2, k++) {
          ctx.fillStyle = jit(pick([a, c], r), r, d.jit || 26);
          ctx.beginPath();
          const up = k % 2 ? -1 : 1;
          ctx.moveTo(x, y); ctx.lineTo(x + L / 2, y + up * L / 4); ctx.lineTo(x + L / 2, y + up * L / 4 + sz); ctx.lineTo(x, y + sz); ctx.closePath();
          ctx.fill(); ctx.strokeStyle = rgba(b, 0.5); ctx.lineWidth = 1.5; ctx.stroke();
        }
        break;
      }
      case 'hex': {
        const R = sz / 2, cols = d.cols || [a, c];
        ctx.fillStyle = b; ctx.fillRect(0, 0, w, h);
        for (let row = 0, y = 0; y < h + R; row++, y += R * 1.5) for (let i = 0, x = (row % 2) * R * 0.866; x < w + R; i++, x += R * 1.732) {
          hexPath(ctx, x, y, R * 0.94); ctx.fillStyle = jit(cols[(i + row) % cols.length], r, d.jit || 16); ctx.fill();
        }
        break;
      }
      case 'slabs': case 'ashlar': {
        const rowH = sz, joint = (d.grout || 0.008) * PPM;
        ctx.fillStyle = b; ctx.fillRect(0, 0, w, h);
        for (let y = h; y > -rowH; y -= rowH) {
          let x = -r() * rowH * 2;
          while (x < w) {
            const l = rowH * (d.kind === 'ashlar' ? 1.2 + r() * 1.4 : 2);
            ctx.fillStyle = jit(a, r, d.jit || 18); ctx.fillRect(x + joint / 2, y - rowH + joint / 2, l - joint, rowH - joint);
            if (d.kind === 'ashlar') {
              ctx.save(); ctx.beginPath(); ctx.rect(x, y - rowH, l, rowH); ctx.clip();
              blotches(ctx, w, h, r, 0, 1, [a], 0);
              ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x + joint, y - rowH + joint, l - joint * 2, 3);
              ctx.restore();
            }
            x += l;
          }
        }
        break;
      }
      case 'marble':
        blotches(ctx, w, h, r, Math.round(w * h / 12000), 0.6 * PPM, [a, c], 0.12);
        veins(ctx, w, h, r, Math.round(w * h / 18000) + 6, b, d.amt || 0.45, PPM / 104);
        break;
      case 'rings': {
        const cols = d.cols || [a, b];
        for (let R = Math.hypot(w, h) / 2, i = 0; R > 0; R -= sz, i++) {
          ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.arc(w / 2, h / 2, R, 0, 7); ctx.fill();
        }
        break;
      }
      case 'grid': {
        ctx.strokeStyle = rgba(b, d.amt || 0.35); ctx.lineWidth = 1;
        for (let x = 0; x < w; x += sz) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = h; y > 0; y -= sz) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        ctx.strokeStyle = rgba(c, (d.amt || 0.35) * 1.6); ctx.lineWidth = 2;
        for (let x = 0; x < w; x += sz * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = h; y > 0; y -= sz * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        break;
      }
      case 'stripes': {
        const cols = d.cols || [a, b];
        for (let x = 0, i = 0; x < w; x += sz, i++) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x, 0, sz + 0.5, h); }
        break;
      }
      case 'halftone': {
        const step = sz, cols = d.cols || [b, c];
        cols.forEach((col, k) => {
          ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.globalCompositeOperation = 'multiply';
          const off = k * step * 0.33;
          for (let y = off; y < h + step; y += step) for (let x = off; x < w + step; x += step) {
            const t = k ? (1 - y / h) : y / h;
            const rad = step * 0.48 * Math.pow(Math.max(0, t), 1.4);
            if (rad > 0.6) { ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); }
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        });
        break;
      }
      case 'breeze': {
        ctx.fillStyle = b; ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
          ctx.fillStyle = jit(a, r, 8); ctx.fillRect(x + 2, y + 2, sz - 4, sz - 4);
          ctx.fillStyle = c;
          for (let q = 0; q < 4; q++) {
            ctx.save(); ctx.translate(x + sz / 2, y + sz / 2); ctx.rotate(q * Math.PI / 2);
            ctx.beginPath(); ctx.ellipse(0, -sz * 0.24, sz * 0.09, sz * 0.17, 0, 0, 7); ctx.fill();
            ctx.restore();
          }
        }
        break;
      }
      case 'memphis':
        shapes(ctx, w, h, r, Math.round(w * h / 2600), d.cols, 0.16 * PPM, ['squiggle', 'tri', 'dot', 'ring', 'bar', 'half']);
        break;
      case 'confetti':
        shapes(ctx, w, h, r, Math.round(w * h / 1400), d.cols, 0.09 * PPM, ['tri', 'squiggle', 'ring', 'square', 'bar']);
        break;
      case 'deco': {
        ctx.strokeStyle = rgba(b, 0.7); ctx.lineWidth = 1.5;
        for (let x = sz / 2; x < w; x += sz) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        break;
      }
      case 'inkwash': {
        for (let L = 0; L < 4; L++) {
          ctx.fillStyle = rgba(b, 0.10 + L * 0.07);
          ctx.beginPath(); ctx.moveTo(0, h);
          const base = h * (0.62 + L * 0.09), f1 = 2 + r() * 4, f2 = 7 + r() * 9, p = r() * 6;
          for (let x = 0; x <= w; x += 6) {
            const u = x / w;
            ctx.lineTo(x, base - h * (0.18 - L * 0.03) * (0.5 + 0.35 * Math.sin(u * f1 * 6 + p) + 0.15 * Math.sin(u * f2 * 6)));
          }
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'rug': {
        ctx.fillStyle = a; ctx.fillRect(0, 0, w, h);
        const cols = d.cols || [b, c];
        for (let i = 0, R = (d.rugR || 3.9) * PPM; i < cols.length * 3 && R > 0; i++, R -= sz) {
          ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.arc(w / 2, h / 2, R, 0, 7); ctx.fill();
        }
        break;
      }
      case 'terrazzo': {
        const cols = d.cols || [b, c];
        for (let i = 0; i < w * h / 140; i++) {
          const x = r() * w, y = r() * h, rad = 0.7 + Math.pow(r(), 3) * (d.chip || 4);
          ctx.fillStyle = pick(cols, r); ctx.beginPath();
          const a0 = r() * 6.28;
          for (let k = 0; k < 5; k++) { const an = a0 + k * 1.2566, rr = rad * (0.6 + r() * 0.6); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
          ctx.closePath(); ctx.fill();
        }
        break;
      }
      default: break;
    }
  }

  /* ---------- the theme ---------- */
  const T = {
    id: S.id,
    air: num(S.air),
    exposure: S.exposure || 0.95,
    fog: { near: S.fog ? S.fog[0] : 17, far: S.fog ? S.fog[1] : 40 },
    coveA: num(S.cove[0]), coveB: num(S.cove[1] || S.cove[0]),
    halo: S.halo,
    accent: num(S.halo.rings[0]),
    toneMapping: S.tone || null,
    studio: S.studio || null,
    noSkylight: !!(S.skylight && S.skylight.off),
    noView: !!S.noView,

    sky(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      S.env.forEach((c, i) => g.addColorStop(i / (S.env.length - 1), c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    },

    floor() {
      const ROOM = K.ROOM(), SZ = PHONE ? 1024 : 2048, PPM = SZ / ROOM.w, f = S.floor;   /* Dec 2026: a phone's floor at half the size each way (seventeen megabytes less on the chip) */
      const tex = bake(SZ, SZ, (ctx, w, h) => {
        const cx = w / 2, cy = h / 2;
        const g = ctx.createRadialGradient(cx, cy, w * 0.03, cx, cy, w * 0.66);
        g.addColorStop(0, f.base[0]); g.addColorStop(1, f.base[1] || f.base[0]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        paintSurface(ctx, w, h, PPM, f, 77);
        /* the light falling from the skylight, then the edges darkening */
        const pool = ctx.createRadialGradient(cx, cy, 0, cx, cy, 3.8 * PPM);
        pool.addColorStop(0, rgba(f.pool || '#ffffff', f.poolA ?? 0.25)); pool.addColorStop(1, rgba(f.pool || '#ffffff', 0));
        ctx.fillStyle = pool; ctx.fillRect(0, 0, w, h);
        const edge = ctx.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.72);
        edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, `rgba(0,0,0,${f.edge ?? 0.18})`);
        ctx.fillStyle = edge; ctx.fillRect(0, 0, w, h);
        if (f.inlay) {
          const R = 3.32 * PPM;
          ctx.strokeStyle = f.inlay[0]; ctx.lineWidth = (f.inlayW || 0.05) * PPM;
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
          if (f.inlay[1]) { ctx.strokeStyle = f.inlay[1]; ctx.lineWidth = 2; [R - 0.1 * PPM, R + 0.1 * PPM].forEach(rr => { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); }); }
        }
        grain(ctx, w, h, f.grain ?? 6);
      }, { late: true });
      if (f.gloss) return new THREE.MeshPhysicalMaterial({ map: tex, roughness: f.rough ?? 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: f.cc ?? 0.03, envMapIntensity: f.env ?? 1.2 });
      return new THREE.MeshStandardMaterial({ map: tex, roughness: f.rough ?? 0.6, metalness: 0, envMapIntensity: f.env ?? 0.6 });
    },

    wall(span, height, opts) {
      const PPM = 104, wd = S.wall, PANELS = K.PANELS();
      const W = Math.round(span * PPM), H = Math.round(height * PPM);
      const tex = bake(W, H, (ctx, w, h) => {
        const Y = m => h - m * PPM;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, wd.base[0]); g.addColorStop(0.85, wd.base[1] || wd.base[0]); g.addColorStop(1, wd.shade || wd.base[1] || wd.base[0]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        paintSurface(ctx, w, h, PPM, wd, Math.round(span * 1000 + (opts.panels || 9)));
        if (wd.dado) {                              /* a lower band in another material */
          const dh = wd.dado.h * PPM;
          ctx.save(); ctx.beginPath(); ctx.rect(0, h - dh, w, dh); ctx.clip();
          ctx.fillStyle = wd.dado.a; ctx.fillRect(0, h - dh, w, dh);
          paintSurface(ctx, w, h, PPM, wd.dado, 31);
          ctx.restore();
          ctx.fillStyle = wd.dado.rail || wd.dado.b; ctx.fillRect(0, h - dh - 0.035 * PPM, w, 0.035 * PPM);
        }
        if (opts.panels && wd.slot && wd.slot !== 'none') {
          const n = opts.panels, side = PANELS.side, gap = PANELS.gap;
          const pw = (span - side * 2 - gap * (n - 1)) / n, top = PANELS.top, bottom = PANELS.bottom;
          for (let i = 0; i < n; i++) {
            const x = (side + i * (pw + gap)) * PPM, y = Y(top), ww = pw * PPM, hh = (top - bottom) * PPM;
            if (wd.slot === 'inset') {
              insetPanel(ctx, x, y, ww, hh, 0.06 * PPM, { fill: wd.slotFill, lo: rgba(wd.slotLine, 0.8), hi: 'rgba(255,255,255,0.6)', blur: 0.06 * PPM, off: 0.025 * PPM });
            } else if (wd.slot === 'flat') {
              ctx.fillStyle = wd.slotFill; ctx.fillRect(x, y, ww, hh);
            } else if (wd.slot === 'frame') {
              ctx.strokeStyle = wd.slotLine; ctx.lineWidth = 0.02 * PPM; ctx.strokeRect(x, y, ww, hh);
              ctx.strokeStyle = rgba(wd.slotLine, 0.5); ctx.lineWidth = 0.008 * PPM; ctx.strokeRect(x + 0.06 * PPM, y + 0.06 * PPM, ww - 0.12 * PPM, hh - 0.12 * PPM);
            } else if (wd.slot === 'arch') {         /* a stepped arch behind each window */
              ctx.fillStyle = wd.slotFill;
              const ax = x + ww * 0.08, aw = ww * 0.84, ay = y - 0.05 * PPM;
              ctx.beginPath(); ctx.moveTo(ax, Y(bottom)); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, Y(bottom)); ctx.closePath(); ctx.fill();
              ctx.strokeStyle = wd.slotLine; ctx.lineWidth = 0.014 * PPM; ctx.stroke();
            } else if (wd.slot === 'blocks') {       /* Bauhaus: a big flat block and a disc per bay */
              const cols = wd.slotCols;
              ctx.fillStyle = cols[i % cols.length];
              ctx.fillRect(x + (i % 2 ? ww * 0.18 : -ww * 0.04), Y(top + 0.12), ww * 0.86, (top - bottom - 0.3) * PPM);
              ctx.fillStyle = cols[(i + 1) % cols.length];
              ctx.beginPath(); ctx.arc(x + (i % 2 ? ww * 0.1 : ww * 0.9), Y(0.62), 0.32 * PPM, 0, 7); ctx.fill();
            }
          }
        }
        if (opts.view && wd.spill) {
          const v = opts.view, cx = (span / 2) * PPM, cy = Y(v.y);
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1.9, 1);
          const rr = v.h * 1.1 * PPM, gl = ctx.createRadialGradient(0, 0, v.h * 0.3 * PPM, 0, 0, rr);
          gl.addColorStop(0, rgba(wd.spill, 0.45)); gl.addColorStop(1, rgba(wd.spill, 0));
          ctx.fillStyle = gl; ctx.fillRect(-rr, -rr, rr * 2, rr * 2); ctx.restore();
        }
        if (opts.panels && wd.wash) {               /* uplights between the bays */
          const n = opts.panels, side = PANELS.side, gap = PANELS.gap;
          const pw = (span - side * 2 - gap * (n - 1)) / n;
          for (let i = 0; i <= n; i++) {
            const x = (side - gap / 2 + i * (pw + gap)) * PPM;
            ctx.save(); ctx.translate(x, Y(0.12)); ctx.scale(1, 3.2);
            const rr = 0.75 * PPM, u = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
            u.addColorStop(0, rgba(wd.wash[i % wd.wash.length], wd.washA || 0.3)); u.addColorStop(1, rgba(wd.wash[0], 0));
            ctx.fillStyle = u; ctx.fillRect(-rr, -rr, rr * 2, rr * 2); ctx.restore();
          }
        }
        if (wd.coveA) {
          const cv = ctx.createLinearGradient(0, 0, 0, 0.7 * PPM);
          cv.addColorStop(0, rgba(S.cove[0], wd.coveA)); cv.addColorStop(1, rgba(S.cove[0], 0));
          ctx.fillStyle = cv; ctx.fillRect(0, 0, w, 0.7 * PPM);
        }
        grain(ctx, w, h, wd.grain ?? 6);
      }, { late: true });
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: wd.rough ?? 0.92, metalness: wd.metal ?? 0, envMapIntensity: wd.env ?? 0.3 });
      if (wd.leds) {                                /* lines of LED in the wall, lit from within */
        /* Dec 2026: the lines run the whole width, the same all along: four dots wide says as much as thirteen hundred (eleven megabytes less on the chip, for four walls) */
        const em = bake(4, H, (ctx, w, h) => {
          ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
          wd.leds.forEach(l => {
            const y = h - l.y * PPM, t = (l.t || 0.012) * PPM;
            const g = ctx.createLinearGradient(0, y - t * 6, 0, y + t * 6);
            g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, rgba(l.c, 0.35)); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, y - t * 6, w, t * 12);
            ctx.fillStyle = l.c; ctx.fillRect(0, y - t / 2, w, t);
          });
        });
        mat.emissiveMap = em; mat.emissive = new THREE.Color(0xffffff); mat.emissiveIntensity = wd.ledI ?? 1.6;
      }
      return mat;
    },

    ceiling() { return new THREE.MeshStandardMaterial({ color: num(S.ceil), roughness: 1, metalness: 0, envMapIntensity: 0.2 }); },
    trim()    { return new THREE.MeshStandardMaterial({ color: num(S.trim), roughness: S.trimRough ?? 0.7, metalness: S.trimMetal ?? 0, envMapIntensity: 0.6 }); },
    skirt()   { return new THREE.MeshStandardMaterial({ color: num(S.skirt || S.trim), roughness: 0.7, metalness: S.trimMetal ?? 0, envMapIntensity: 0.4 }); },
    reveal()  {
      const rv = S.reveal || { c: S.trim, a: 0 };
      return new THREE.MeshBasicMaterial({ color: num(rv.c), transparent: true, opacity: rv.a, toneMapped: false });
    },

    landscape() {
      const L = S.land;
      const tex = bake(2048, 1024, (ctx, w, h) => {
        const HZ = h * 0.72, r = rng(L.seed || 2024);
        const sky = ctx.createLinearGradient(0, 0, 0, HZ);
        L.sky.forEach((c, i) => sky.addColorStop(i / (L.sky.length - 1), c));
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, HZ + 2);
        if (L.stars) for (let i = 0; i < 260; i++) {
          const y = r() * HZ * 0.7;
          ctx.fillStyle = `rgba(255,255,255,${(0.3 + r() * 0.7) * (1 - y / (HZ * 0.7))})`;
          const x = r() * w, a = r() < 0.1 ? 3 : 2, b = r() < 0.1 ? 3 : 2; if (i % 2) ctx.fillRect(x, y, a, b);
        }
        const sx = (L.sunX ?? 0.5) * w, sy = HZ - h * (L.sunY ?? 0.06);
        if (L.sun) {
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * (L.glow ?? 0.3));
          glow.addColorStop(0, rgba(L.sun, 0.85)); glow.addColorStop(1, rgba(L.sun, 0));
          ctx.fillStyle = glow; ctx.fillRect(0, 0, w, HZ);
          ctx.fillStyle = L.disc || L.sun; ctx.beginPath(); ctx.arc(sx, sy, L.sunR || 26, 0, 7); ctx.fill();
        }
        if (L.clouds) for (let i = 0; i < 10; i++) {
          const cy = HZ * (0.2 + r() * 0.55), cx = r() * w, cw = 180 + r() * 420;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(1, L.cloudFlat ?? 0.1);
          const c = ctx.createRadialGradient(0, 0, 0, 0, 0, cw);
          c.addColorStop(0, rgba(L.clouds, 0.6)); c.addColorStop(1, rgba(L.clouds, 0));
          ctx.fillStyle = c; ctx.fillRect(-cw, -cw, cw * 2, cw * 2); ctx.restore();
        }
        if (L.city) {                              /* a city at night across the water */
          const rows = [[0.16, '#0c1226', 0.55], [0.11, '#080d1c', 0.75], [0.07, '#05080f', 1]];
          rows.forEach(([maxH, col, lit]) => {
            let x = 0;
            while (x < w) {
              const bw = 14 + r() * 46, bh = h * maxH * (0.25 + Math.pow(r(), 1.6));
              ctx.fillStyle = col; ctx.fillRect(x, HZ - bh, bw, bh + 2);
              const floorLit = r() < 0.5;
              for (let wy = HZ - bh + 4; wy < HZ - 3; wy += 3.5) for (let wx = x + 2; wx < x + bw - 2; wx += 3) {
                if (r() < (floorLit ? 0.4 : 0.12) * lit) { ctx.fillStyle = r() < 0.75 ? L.city : (L.city2 || L.city); ctx.globalAlpha = 0.35 + r() * 0.6; ctx.fillRect(wx, wy, 1.3, 1.6); }
              }
              ctx.globalAlpha = 1;
              if (r() < 0.08) { ctx.fillStyle = L.beacon || '#ff3b30'; ctx.fillRect(x + bw / 2 - 1, HZ - bh - 4, 3, 3); }
              x += bw + r() * 4;
            }
          });
          const hz = ctx.createLinearGradient(0, HZ - h * 0.2, 0, HZ);
          hz.addColorStop(0, 'rgba(255,190,140,0)'); hz.addColorStop(1, 'rgba(255,190,140,0.10)');
          ctx.fillStyle = hz; ctx.fillRect(0, HZ - h * 0.2, w, h * 0.2);
          const lake = ctx.createLinearGradient(0, HZ, 0, h);
          L.lake.forEach((c, i) => lake.addColorStop(i / (L.lake.length - 1), c));
          ctx.fillStyle = lake; ctx.fillRect(0, HZ, w, h - HZ);
          for (let i = 0; i < 900; i++) {                      /* the lights, broken up on the water */
            const x = r() * w, y = HZ + Math.pow(r(), 1.8) * (h - HZ), k = (y - HZ) / (h - HZ);
            ctx.fillStyle = r() < 0.75 ? L.city : (L.city2 || L.city); ctx.globalAlpha = 0.45 * (1 - k);
            ctx.fillRect(x, y, 1.5, 3 + r() * 10 * (1 - k));
          }
          ctx.globalAlpha = 1;
          return;
        }
        const ridges = L.ridges.map((col, k) => {
          const f = [r() * 3 + 2, r() * 7 + 5, r() * 17 + 11], p = [r() * 6, r() * 6, r() * 6];
          const amp = (L.amp || 0.13) * (1 - k * 0.2), base = 0.01 - k * 0.005, pts = [];
          for (let x = 0; x <= w; x += 8) {
            const u = x / w;
            let n = 0.55 * Math.sin(u * f[0] + p[0]) + 0.3 * Math.sin(u * f[1] + p[1]) + 0.15 * Math.sin(u * f[2] + p[2]);
            if (L.mesas) n = Math.round(n * 2.2) / 2.2;
            pts.push([x, HZ - h * (base + amp * (0.5 + 0.5 * n))]);
          }
          return { col, pts };
        });
        if (L.lake) {
          const lake = ctx.createLinearGradient(0, HZ, 0, h);
          L.lake.forEach((c, i) => lake.addColorStop(i / (L.lake.length - 1), c));
          ctx.fillStyle = lake; ctx.fillRect(0, HZ, w, h - HZ);
          ridges.forEach(({ col, pts }) => {
            ctx.fillStyle = col; ctx.globalAlpha = 0.25;
            ctx.beginPath(); ctx.moveTo(0, HZ); pts.forEach(([x, y]) => ctx.lineTo(x, HZ + (HZ - y) * 0.85)); ctx.lineTo(w, HZ); ctx.closePath(); ctx.fill();
          });
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = L.ground || L.ridges[L.ridges.length - 1]; ctx.fillRect(0, HZ, w, h - HZ);
        }
        ridges.forEach(({ col, pts }) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, HZ + 1); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(w, HZ + 1); ctx.closePath(); ctx.fill();
        });
        if (L.lake && L.sun) for (let y = HZ + 4; y < h; y += 5 + (y - HZ) * 0.04) {
          const k = (y - HZ) / (h - HZ), half = 14 + k * 90 * (0.5 + r());
          ctx.fillStyle = rgba(L.glint || L.sun, 0.7 * (1 - k));
          ctx.fillRect(sx - half + (r() - 0.5) * 30, y, half * 2, 1.5 + k * 2);
        }
        if (L.lake) for (let i = 0; i < 140; i++) {
          const y = HZ + Math.pow(r(), 1.6) * (h - HZ), k = (y - HZ) / (h - HZ);
          ctx.fillStyle = `rgba(255,255,255,${0.08 + 0.15 * (1 - k)})`;
          ctx.fillRect(r() * w, y, 30 + r() * 160 * (0.3 + k), 1 + k * 1.5);
        }
        if (L.trees) [[0, 0.3], [0.72, 1]].forEach(([a, b]) => {
          for (let i = 0; i < 70; i++) {
            const x = (a + r() * (b - a)) * w, edge = Math.min(x / w - a, b - x / w) / (b - a);
            const tall = (30 + r() * 50) * (0.6 + Math.min(1, edge * 4)), foot = HZ + 6 + r() * 6;
            ctx.fillStyle = L.trees;
            ctx.beginPath();
            if (L.treeKind === 'round') { ctx.arc(x, foot - tall * 0.5, tall * 0.35, 0, 7); ctx.rect(x - 2, foot - tall * 0.3, 4, tall * 0.3); }
            else if (L.treeKind === 'palm') { ctx.rect(x - 2, foot - tall, 4, tall); ctx.ellipse(x, foot - tall, tall * 0.4, tall * 0.1, 0.3, 0, 7); }
            else { ctx.moveTo(x, foot - tall); ctx.lineTo(x + tall * 0.22, foot); ctx.lineTo(x - tall * 0.22, foot); ctx.closePath(); }
            ctx.fill();
          }
          ctx.fillStyle = L.trees; ctx.fillRect(a * w, HZ + 4, (b - a) * w, 10);
        });
      });
      return new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false });
    },

    skylight() {
      const sk = S.skylight;
      const tex = bake(1024, 1024, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w * 0.45, h * 0.45, 0, w / 2, h / 2, w * 0.75);
        sk.stops.forEach((c, i) => g.addColorStop(i / (sk.stops.length - 1), c));
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const r = rng(91);
        if (sk.clouds) for (let i = 0; i < 26; i++) {
          const x = r() * w, y = r() * h, rad = 60 + r() * 160;
          ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55);
          const c = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
          c.addColorStop(0, rgba(sk.clouds, 0.55)); c.addColorStop(1, rgba(sk.clouds, 0));
          ctx.fillStyle = c; ctx.fillRect(-rad, -rad, rad * 2, rad * 2); ctx.restore();
        }
        if (sk.stars) for (let i = 0; i < 420; i++) {
          ctx.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
          const s = r() < 0.08 ? 3 : 1.6; const x = r() * w, y = r() * h; if (i % 2) ctx.fillRect(x, y, s, s);
        }
        if (sk.lattice) {
          ctx.strokeStyle = sk.lattice; ctx.lineWidth = 3;
          for (let x = 0; x < w; x += w / 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
          for (let y = 0; y < h; y += h / 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        }
      });
      return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
    },

    plaque(p) {
      const P = S.plaque, W = K.QUALITY.plaquePx, H = Math.round(W * 272 / 768), k = W / 768;
      const tex = bake(W, H, (ctx) => {
        ctx.scale(k, k);
        const w = 768, h = 272;
        ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
        if (P.edge === 'line') { ctx.strokeStyle = P.line || P.ink; ctx.lineWidth = 6; ctx.strokeRect(14, 14, w - 28, h - 28); }
        else if (P.edge === 'double') { ctx.strokeStyle = P.line || P.ink; ctx.lineWidth = 3; ctx.strokeRect(12, 12, w - 24, h - 24); ctx.strokeRect(24, 24, w - 48, h - 48); }
        else if (P.edge === 'inset') insetPanel(ctx, 10, 10, w - 20, h - 20, 24, { fill: P.bg, lo: 'rgba(0,0,0,0.35)', hi: 'rgba(255,255,255,0.5)', blur: 11, off: 5 });
        if (P.edge === 'chyron') {                 /* a lower third, the way a broadcast writes a name */
          ctx.clearRect(0, 0, w, h);
          const g = ctx.createLinearGradient(0, 0, w, 0);
          g.addColorStop(0, P.bg); g.addColorStop(1, P.bg2 || P.bg);
          ctx.fillStyle = g; ctx.fillRect(0, 40, w, 150);
          ctx.fillStyle = P.line; ctx.fillRect(0, 40, w, 6);
          ctx.fillStyle = p.color; ctx.fillRect(0, 46, 18, 144);
          ctx.fillStyle = P.band || '#ffffff'; ctx.fillRect(0, 190, w, 52);
          ctx.textAlign = 'left';
          const nm = (p.name + p.accent).toUpperCase();
          let sz = 84; ctx.font = `800 ${sz}px ${font}`;
          while (ctx.measureText(nm).width > w - 80 && sz > 30) { sz -= 2; ctx.font = `800 ${sz}px ${font}`; }
          ctx.fillStyle = P.ink; ctx.fillText(nm, 44, 40 + 75 + sz * 0.32);
          ctx.font = `700 30px ${font}`; ctx.fillStyle = P.bandInk || '#0b0c10';
          ctx.fillText(p.kind.toUpperCase(), 44, 227);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          return;
        }
        const L = P.center ? w / 2 : 78;
        ctx.textAlign = P.center ? 'center' : 'left';
        if (!P.center) { ctx.fillStyle = p.color; ctx.fillRect(44, 54, 9, 164); }
        const name = P.upper ? (p.name + p.accent).toUpperCase() : p.name + p.accent;
        let size = 48; ctx.font = `${P.weight || 600} ${size}px ${font}`;
        while (ctx.measureText(name).width > w - (P.center ? 80 : 120) && size > 22) { size -= 2; ctx.font = `${P.weight || 600} ${size}px ${font}`; }
        ctx.fillStyle = P.ink; ctx.fillText(name, L, 112);
        ctx.font = `400 26px ${font}`; ctx.fillStyle = P.sub || P.ink; ctx.fillText(p.kind, L, 160);
        ctx.font = `400 19px ${FONTS.mono}`; ctx.fillStyle = P.sub || P.ink; ctx.fillText(p.tag.toUpperCase(), L, 210);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        grain(ctx, W, H, 5);
      }, { late: true });
      return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: P.edge === 'chyron' });
    },

    windowFace(p, img) {
      const G = S.glass || {};
      /* A clear screen shows the screenshot itself, handed to the GPU as it
         came off the network: no canvas in between, so nothing for iPhone
         Safari's canvas memory cap to blank out. */
      if (img && !G.tint && (G.sheen ?? 0.18) <= 0.05 && !(G.vignette ?? 0.2)) {
        /* Dec 2026: a phone cannot show a screen as finely as it was photographed. It goes to the chip at half the size (eight megabytes became two, for each of
           thirteen screens), drawn from the picture whenever the chip asks, and only while it is looked at (lean.js, later); its canvas lives for that instant */
        if (PHONE || K.QUALITY.low) { const w = POCKET ? 800 : 1024, h = Math.round(w * (img.naturalHeight || 1000) / (img.naturalWidth || 1600)), cv = document.createElement('canvas'), draw = (g, W2, H2) => { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W2, H2); }; cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
          const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.userData.full = true; if (PHONE) later(t, cv, draw); else t.onUpdate = () => { t.onUpdate = null; cv.width = cv.height = 1; };   /* (a Quest 2: the same size, its canvas gone once sent) */ return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); }
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 16;              /* three clamps this to what the GPU offers */
        tex.needsUpdate = true;
        return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
      }
      /* the size of the screenshots themselves: any bigger only stretches them */
      const tex = bake(img ? 1600 : 800, img ? 1000 : 500, (ctx, w, h) => {
        ctx.imageSmoothingQuality = 'high';
        if (img) ctx.drawImage(img, 0, 0, w, h);
        else {
          const g = ctx.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, S.wall.base[0]); g.addColorStop(1, p.color);
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
          ctx.font = `600 ${Math.round(h * 0.07)}px ${font}`; ctx.fillStyle = '#1d1f24'; ctx.fillText(p.name, w * 0.04, h / 2 + h * 0.02);
        }
        if (G.tint) { ctx.fillStyle = G.tint; ctx.fillRect(0, 0, w, h); }
        const sheen = ctx.createLinearGradient(0, 0, w * 0.7, h);
        sheen.addColorStop(0, `rgba(255,255,255,${G.sheen ?? 0.18})`); sheen.addColorStop(0.35, 'rgba(255,255,255,0.04)'); sheen.addColorStop(0.36, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
        const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, w * 0.62);
        v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${G.vignette ?? 0.2})`);
        ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
      }, { free: true });
      return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    },

    lights(scene) {
      const Lt = S.light, g = new THREE.Group();
      g.add(new THREE.HemisphereLight(num(Lt.sky), num(Lt.ground), Lt.hemi));
      const key = new THREE.DirectionalLight(num(Lt.keyCol), Lt.key); key.position.set(-8, 5, 3); g.add(key);
      const fill = new THREE.DirectionalLight(num(Lt.fillCol), Lt.fill); fill.position.set(7, 2.6, -4); g.add(fill);
      scene.add(g);
      return g;
    }
  };
  return T;
}
