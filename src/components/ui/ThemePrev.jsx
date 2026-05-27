import React, { useState, useEffect, useRef } from "react";

// ── Theme preview canvas ───────────────────────────────────────
import { CW, CH } from '../../constants/index.js';
function ThemePrev({item}) {
  const ref=useRef(null),raf=useRef(null),f=useRef(0);
  useEffect(()=>{
    const c=ref.current; if(!c) return; const ctx=c.getContext("2d");
    function loop(){
      ctx.fillStyle=item.bg; ctx.fillRect(0,0,56,56); f.current++;
      // Subtle grid
      ctx.strokeStyle=item.grid; ctx.lineWidth=1;
      for(let y=8;y<56;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(56,y);ctx.stroke();}
      for(let x=14;x<56;x+=14){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,56);ctx.stroke();}
      // Star
      ctx.fillStyle=item.star; ctx.globalAlpha=0.2+0.15*Math.sin(f.current*0.038);
      ctx.beginPath(); ctx.arc(28+Math.cos(f.current*0.025)*10,28+Math.sin(f.current*0.025)*10,1.5,0,Math.PI*2); ctx.fill();
      // Second star
      ctx.globalAlpha=0.12+0.1*Math.sin(f.current*0.052+1);
      ctx.beginPath(); ctx.arc(14+Math.cos(f.current*0.03+2)*6,16+Math.sin(f.current*0.03+2)*6,1,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
      raf.current=requestAnimationFrame(loop);
    }
    raf.current=requestAnimationFrame(loop); return()=>cancelAnimationFrame(raf.current);
  },[item]);
  return <canvas ref={ref} width={60} height={60} style={{borderRadius:9,display:"block"}}/>;
}


export { ThemePrev };
