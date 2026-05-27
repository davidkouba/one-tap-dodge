// ── Starfield background system ────────────────────────────────
import { CW, CH } from '../constants/index.js';

// ── Stars ─────────────────────────────────────────────────────
function makeStars() {
  return Array.from({length:50},()=>({
    x:Math.random()*CW, y:Math.random()*CH,
    r:0.3+Math.random()*1.3, spd:0.12+Math.random()*0.55,
    alpha:0.1+Math.random()*0.45, tw:Math.random()*Math.PI*2,
  }));
}


export { makeStars };
