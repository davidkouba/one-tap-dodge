// ── Particle system (spawn helpers) ────────────────────────────
import { CW, LW, LANES, laneX } from '../constants/index.js';
import { CH, PS } from "../constants/index.js";
// ── Particles ─────────────────────────────────────────────────
function spawnP(arr,x,y,col,n_a,spd_a) {
  const n=n_a===undefined?12:n_a; const spd=spd_a===undefined?3:spd_a;
  for (let i=0;i<n;i++) {
    const a=Math.random()*Math.PI*2, s=(0.4+Math.random())*spd;
    arr.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-0.4,life:1,col,sz:2+Math.random()*3});
  }
}
function spawnRing(arr,x,y,col,n_a) {
  const n=n_a===undefined?10:n_a;
  for (let i=0;i<n;i++) {
    const a=(Math.PI*2*i)/n, s=1.8+Math.random()*2;
    arr.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,col,sz:1.8+Math.random()*2.2});
  }
}
function spawnLines(arr,lv) {
  const n=Math.min(10,4+lv);
  for (let i=0;i<n;i++) arr.push({x:Math.random()*CW,y:Math.random()*CH*0.7,len:20+Math.random()*65,spd:5+Math.random()*11,life:1,alpha:0.25+Math.random()*0.45});
}


export { spawnP, spawnRing, spawnLines };
