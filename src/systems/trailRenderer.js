// ── Trail rendering system ─────────────────────────────────────
import { PS } from '../constants/index.js';
import { spawnP } from './particles.js';
import { PY } from "../constants/index.js";
// ── Trail system — real position-history ribbon ─────────────
// Architecture:
//   1. trailPush(g) is called every tick — stores real (x,y) history
//   2. drawTrail() reads that history and draws a smooth tapered line
//   3. Zero skin geometry. Zero shape cloning. Purely independent lines.

function trailPush(g) {
  if (!g.trailPts) g.trailPts = [];
  g.trailPts.unshift({ x: g.playerX, y: PY });
  if (g.trailPts.length > 14) g.trailPts.length = 14;
}

// HSL→RGB — avoids hsla string parsing entirely
function hslToRgb(h,s,l) {
  s/=100; l/=100;
  const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l);
  const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return [Math.round(f(0)*255),Math.round(f(8)*255),Math.round(f(4)*255)];
}

// Trail RGB color per trail type (null = hue-cycling)
const TRAIL_RGB = {
  silk:   [210,218,255],
  ghost:  [188,168,255],
  mist:   [195,210,245],
  echo:   [40, 44, 90],
};

function drawTrail(ctx, trailId, px, py, prevX, frame, particles, theme) {
  if (trailId === "none") return;
  const accent = theme?.accent || "#a0b8ff";

  // ── PARTICLE-ONLY TRAILS ─────────────────────────────────────
  // These spawn tiny independent physics particles — no geometry at all.
  // They look nothing like the player shape.
  if (trailId === "spark") {
    const d = px - prevX;
    if (Math.abs(d) > 0.3 && Math.random() < 0.22)
      spawnP(particles, px - Math.sign(d)*PS*0.42,
             py + (Math.random()-0.5)*10, accent, 1, 1.0);
    return;
  }
  if (trailId === "flame") {
    const d = px - prevX;
    if (Math.abs(d) > 0.3 && Math.random() < 0.22)
      spawnP(particles, px - Math.sign(d)*PS*0.38,
             py + PS*0.18 + Math.random()*4,
             `hsl(${24+Math.random()*22},70%,58%)`, 1, 0.85);
    return;
  }
  if (trailId === "crystal") {
    const d = px - prevX;
    if (Math.abs(d) > 0.3 && Math.random() < 0.14)
      spawnP(particles,
             px - Math.sign(d)*PS*0.36 + (Math.random()-0.5)*5,
             py + (Math.random()-0.5)*PS*0.5,
             `hsl(${192+Math.random()*100},62%,74%)`, 1, 1.3);
    return;
  }

  // ── HISTORY-RIBBON TRAILS ────────────────────────────────────
  // Read real past positions from g.trailPts (set via trailPush each tick).
  // Draw a smooth tapered line through those points.
  // No skin shape involved at any point.
  const pts = drawTrail._pts;    // set by draw() just before calling this
  if (!pts || pts.length < 3) return;   // need real history, not just 1-2 startup points

  // Only draw if there is meaningful horizontal spread in the history
  // This prevents ghost dots from appearing when the player hasn't moved yet
  const spread = Math.abs(pts[0].x - pts[Math.min(pts.length-1,6)].x);
  if (spread < 3) return;   // player barely moved — no trail yet

  const N   = Math.min(pts.length, 12);
  const rgb = TRAIL_RGB[trailId] || null;

  ctx.save();
  ctx.lineCap  = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < N-1; i++) {
    const t  = i / (N-1);         // 0=near player, 1=tail end
    const a  = (1-t) * 0.50;      // alpha: fades toward tail
    const lw = Math.max(0.3, (1-t) * 5.5);  // width: 5.5px→0 taper

    const x0=pts[i].x,   y0=pts[i].y;
    const x1=pts[i+1].x, y1=pts[i+1].y;

    // Get RGB for this segment
    let r=210,g2=218,b=255;
    if (rgb) {
      [r,g2,b] = rgb;
    } else {
      const hueFns = {
        plasma: ()=>hslToRgb((frame*2 + i*24)%360, 68, 68),
        aurora: ()=>hslToRgb((frame    + i*32)%360, 55, 66),
        liquid: ()=>hslToRgb((200+frame*0.5+i*16)%360, 58, 64),
        digital:()=>hslToRgb((frame*3  + i*40)%360, 65, 66),
      };
      if (hueFns[trailId]) [r,g2,b]=hueFns[trailId]();
    }

    // Single segment: linear gradient from alpha→0
    const grad = ctx.createLinearGradient(x0,y0,x1,y1);
    grad.addColorStop(0, `rgba(${r},${g2},${b},${a})`);
    grad.addColorStop(1, `rgba(${r},${g2},${b},0)`);

    ctx.beginPath();
    ctx.moveTo(x0,y0);
    ctx.lineTo(x1,y1);
    ctx.strokeStyle = grad;
    ctx.lineWidth   = lw;
    ctx.globalAlpha = 1;
    ctx.stroke();
  }

  // Digital: occasional glitch pixel — tiny rect, not a shape
  if (trailId==="digital" && pts.length>2 && Math.random()<0.18) {
    const [r,g2,b]=hslToRgb((frame*3)%360,65,66);
    ctx.globalAlpha=0.6+Math.random()*0.3;
    ctx.fillStyle=`rgba(${r},${g2},${b},1)`;
    ctx.fillRect(px+(Math.random()-0.5)*20, py+(Math.random()-0.5)*10,
                 2+Math.random()*3, 1.5);
  }

  ctx.globalAlpha=1;
  ctx.restore();
}
// Module-level cache: set to g.trailPts before each drawTrail call
drawTrail._pts = null;


export { trailPush, drawTrail, hslToRgb, TRAIL_RGB };
