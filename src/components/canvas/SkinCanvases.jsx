import React, { useState, useEffect, useRef } from "react";

// ── Skin preview canvas components ────────────────────────────
import { SKINS } from '../../data/skins.js';
import { PS } from '../../constants/index.js';
// ── MenuSkinCanvas: animated skin display for main menu ──────
// Larger than shop preview, with breathing glow and slow rotation
function MenuSkinCanvas({skinId,glow}) {
  const gl = glow || "#9a8cff";
  const ref=useRef(null),raf=useRef(null),f=useRef(0);
  const sk=SKINS.find(s=>s.id===skinId)||SKINS[0];
  useEffect(()=>{
    const c=ref.current; if(!c) return;
    const ctx=c.getContext("2d");
    const size=90;
    function loop(){
      ctx.clearRect(0,0,size,size);
      ctx.fillStyle="rgba(8,9,16,0)"; ctx.fillRect(0,0,size,size);

      const pulse=0.5+Math.sin(f.current*0.04)*0.5;
      const gr=ctx.createRadialGradient(size/2,size/2,4,size/2,size/2,size*0.52);
      gr.addColorStop(0,gl.length>7?gl:gl+"44");
      gr.addColorStop(1,"transparent");
      ctx.globalAlpha=0.35*pulse;
      ctx.fillStyle=gr; ctx.fillRect(0,0,size,size);
      ctx.globalAlpha=1;

      const gentleTilt=Math.sin(f.current*0.018)*4;
      sk.draw(ctx,size/2,size/2,1,1,gentleTilt,f.current,false,false);

      f.current++;
      raf.current=requestAnimationFrame(loop);
    }
    raf.current=requestAnimationFrame(loop);
    return()=>cancelAnimationFrame(raf.current);
  },[skinId,gl]);
  return(
    <canvas ref={ref} width={90} height={90}
      style={{display:"block",borderRadius:16}}/>
  );
}

function SkinPrev({skinId,size}) {
  const _size=size===undefined?68:size;
  const ref=useRef(null),raf=useRef(null),f=useRef(0);
  const sk=SKINS.find(s=>s.id===skinId)||SKINS[0];
  useEffect(()=>{
    const c=ref.current; if(!c) return; const ctx=c.getContext("2d");
    const cx=_size/2;
    function loop(){
      ctx.clearRect(0,0,_size,_size); ctx.fillStyle="#0c0d16"; ctx.fillRect(0,0,_size,_size);
      sk.draw(ctx,cx,cx,1,1,0,f.current++,false,false);
      // Soft edge vignette
      const vg=ctx.createRadialGradient(cx,cx,cx*0.35,cx,cx,cx*0.92);
      vg.addColorStop(0,"transparent"); vg.addColorStop(1,"rgba(8,9,16,0.45)");
      ctx.fillStyle=vg; ctx.fillRect(0,0,_size,_size);
      raf.current=requestAnimationFrame(loop);
    }
    raf.current=requestAnimationFrame(loop); return()=>cancelAnimationFrame(raf.current);
  },[skinId,_size]);
  return (
    <canvas ref={ref} width={_size} height={_size}
      style={{borderRadius:10,display:"block",animation:"floatBob 3.2s ease-in-out infinite"}}/>
  );
}

export { MenuSkinCanvas, SkinPrev };
