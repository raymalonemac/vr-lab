/* words that fill their box, in the language of the moment, and small helpers of chance: shared by the quiz halls and the rooms' games */
import { tr, lang, wrapWords } from './lang.js';
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[Math.floor(Math.random() * a.length)], mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* words in the language of the moment, then the numbers the way that language writes them: 47 308 and 0,25 in French */
export const words = s => { let t = tr(String(s)); if (!/^(fr|es)$/.test(lang()) || lang() === 'es') t = t.replace(/(\d),(\d)/g, '$1.$2'); return t.replace(/\d{5,}/g, m => m.replace(/\B(?=(\d{3})+$)/g, '\u00a0')); };
/* text that fills its box: as large as it can be, on as many lines as it needs */
export const fit = (g, s, x, y, w, h, max = 90, min = 20, weight = 800, face = SANS) => { const t = words(s); let z = max, L = [t]; for (; z >= min; z -= 3) { g.font = `${weight} ${z}px ${face}`; L = t.split('\n').flatMap(q => wrapWords(v => g.measureText(v).width, q, w)); if (L.length * z * 1.16 <= h && (z - 3 < min || /[\u3000-\u9fff]/.test(t) || t.split(/\s/).every(q => g.measureText(q).width <= w)) && L.every(l => g.measureText(l).width <= w)) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * z * 1.16, w)); return z; };

