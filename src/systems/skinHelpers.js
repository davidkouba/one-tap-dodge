// ── Canvas skin helper utilities ──────────────────────────────
// ── Skin helpers ─────────────────────────────────────────────
import { PS } from "../constants/index.js";
export const _D = "#e65366";
export const hw = PS/2;
function _glow(ctx,col,b){ctx.shadowColor=col;ctx.shadowBlur=b;}
function _ng(ctx){ctx.shadowBlur=0;}
 export function _poly(ctx,n,r,rot_a){
  const rot=rot_a===undefined?0:rot_a;ctx.beginPath();for(let i=0;i<n;i++){const a=rot+(Math.PI*2*i/n)-Math.PI/2;i===0?ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r):ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();}
export function _star(ctx,pts,r1,r2,rot_a){const rot=rot_a===undefined?0:rot_a;ctx.beginPath();for(let i=0;i<pts*2;i++){const a=rot+(Math.PI*i/pts)-Math.PI/2;const r=i%2===0?r1:r2;i===0?ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r):ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();}
// Skin draw wrapper — handles inv-flicker, translate, rotate, scale
// IMPORTANT: shadowBlur is NEVER set inside skins — glow is done via
// a separate pre-drawn radial gradient so it cannot bleed box-shaped
export function _S(ctx,px,py,sx,sy,tilt,frame,dead,inv,_bob,fn){
  if(inv&&Math.floor(frame/4)%2===0)return;
  ctx.save();
  ctx.translate(px,py);
  ctx.rotate(tilt*Math.PI/180);
  ctx.scale(sx,sy);
  ctx.shadowBlur=0;    // always clear — glow handled explicitly
  ctx.globalAlpha=1;
  fn(ctx,frame,dead);
  ctx.restore();
}

// Draw a soft radial glow behind a skin — shape-agnostic, no box bleed
// Call BEFORE drawing the skin geometry
function _glowRadial(ctx,col,radius,alpha_a){
  const alpha=alpha_a===undefined?0.55:alpha_a;
  ctx.save();
  const gr=ctx.createRadialGradient(0,0,0,0,0,radius);
  // Convert any color string to rgba — handles rgb(), hsl(), and hex
  let rgba0=col;
  if(col.startsWith("#")&&col.length>=7){
    const r=parseInt(col.slice(1,3),16),g2=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16);
    rgba0=`rgba(${r},${g2},${b},${alpha})`;
  } else if(col.startsWith("rgb(")) {
    rgba0=col.replace("rgb(","rgba(").replace(")",`,${alpha})`);
  } else if(col.startsWith("hsl(")) {
    rgba0=col.replace("hsl(","hsla(").replace(")",`,${alpha})`);
  }
  gr.addColorStop(0,rgba0);
  gr.addColorStop(1,'rgba(0,0,0,0)');
  ctx.globalAlpha=1;
  ctx.fillStyle=gr;
  ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
// Solid color glow variant
export function _glowColor(ctx,hex,radius,alpha_a){
  const alpha=alpha_a===undefined?0.4:alpha_a;
  try{
    const r=parseInt(hex.slice(1,3)||'99',16);
    const g2=parseInt(hex.slice(3,5)||'99',16);
    const b=parseInt(hex.slice(5,7)||'99',16);
    ctx.save();
    const gr=ctx.createRadialGradient(0,0,0,0,0,radius);
    gr.addColorStop(0,`rgba(${r},${g2},${b},${alpha})`);
    gr.addColorStop(1,`rgba(${r},${g2},${b},0)`);
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }catch{}
}

