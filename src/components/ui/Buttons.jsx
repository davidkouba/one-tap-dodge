import React, { useState, useEffect, useRef } from "react";

// ── Button and panel UI components ────────────────────────────
function PlayBtn({children,onClick,glow}) {
  const _glow=glow===undefined?"#7df0d4":glow;
  const [hov,setHov]=useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{width:"60%",background:hov?_glow:"#dde0f5",color:"#090a10",border:"none",
        padding:"13px 0",borderRadius:12,fontSize:13,fontWeight:900,
        fontFamily:"'Orbitron',sans-serif",letterSpacing:3,cursor:"pointer",
        transition:"all 0.22s cubic-bezier(0.22,1,0.36,1)",
        transform:hov?"scale(1.03)":"scale(1)",
        boxShadow:hov?`0 0 22px ${glow}66, 0 6px 20px rgba(0,0,0,0.28)`:"0 3px 12px rgba(0,0,0,0.25)"}}>
      {children}
    </button>
  );
}

function PanelBtn({children,onClick,primary,glow}) {
  const _primary=primary===undefined?false:primary; const _glow=glow===undefined?"#7df0d4":glow;
  const [hov,setHov]=useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{width:"70%",
        background:_primary?(hov?glow:"rgba(221,224,245,0.92)"):"rgba(255,255,255,0.03)",
        color:_primary?"#090a10":(hov?"#dde0f5":"#6870a0"),
        border:_primary?"none":`1px solid rgba(255,255,255,${hov?0.12:0.06})`,
        padding:"12px 0",borderRadius:12,fontSize:12,fontWeight:700,
        fontFamily:"'Orbitron',sans-serif",letterSpacing:1,cursor:"pointer",
        transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
        transform:hov?"scale(1.025)":"scale(1)",
        boxShadow:primary&&hov?`0 0 20px ${glow}44`:"none",
        backdropFilter:"blur(8px)"}}>
      {children}
    </button>
  );
}

function IconBtn({children,onClick}) {
  const [hov,setHov]=useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background:hov?"rgba(255,255,255,0.07)":"rgba(255,255,255,0.02)",
        border:`1px solid rgba(255,255,255,${hov?0.09:0.04})`,
        color:hov?"#dde0f5":"#7880a0",width:40,height:40,borderRadius:11,fontSize:14,
        cursor:"pointer",transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
        transform:hov?"scale(1.07) translateY(-1px)":"scale(1)",
        backdropFilter:"blur(12px)",
        boxShadow:hov?"0 3px 14px rgba(0,0,0,0.28)":"none",
        display:"flex",alignItems:"center",justifyContent:"center"}}>
      {children}
    </button>
  );
}

function SubPanel({title,onBack,children}) {
  return (
    <div style={{position:"absolute",inset:0,background:"rgba(9,10,16,0.97)",backdropFilter:"blur(20px)",
      display:"flex",flexDirection:"column",padding:"26px 22px",
      animation:"fadeUp 0.18s cubic-bezier(0.22,1,0.36,1) both"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:14,fontWeight:900,color:"#dde0f5",letterSpacing:1}}>{title}</span>
        <button onClick={onBack} style={{fontFamily:"'Rajdhani',sans-serif",fontSize:11,fontWeight:700,
          background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
          color:"#6870a0",padding:"4px 12px",borderRadius:6,cursor:"pointer",
          transition:"all 0.15s",backdropFilter:"blur(8px)"}}>BACK</button>
      </div>
      <div style={{flex:1,display:"flex",flexDirection:"column",overflowY:"auto"}}>{children}</div>
    </div>
  );
}

function PremiumPanel({title,onBack,children,coins,accent}) {
  const _accent=accent===undefined?"#7df0d4":accent;
  return (
    <div style={{position:"absolute",inset:0,background:"rgba(8,9,15,0.98)",backdropFilter:"blur(24px)",
      display:"flex",flexDirection:"column",padding:"0",
      animation:"fadeUp 0.3s cubic-bezier(0.22,1,0.36,1) both"}}>
      {/* Header */}
      <div style={{padding:"20px 22px 16px",borderBottom:"1px solid rgba(255,255,255,0.04)",
        display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
        <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:14,fontWeight:900,color:"#dde0f5",letterSpacing:1}}>{title}</span>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:12,fontWeight:900,color:"#c8a840"}}>💰 {coins}</span>
          <button onClick={onBack} style={{fontFamily:"'Rajdhani',sans-serif",fontSize:11,fontWeight:700,
            background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",
            color:"#6870a0",padding:"4px 12px",borderRadius:6,cursor:"pointer",backdropFilter:"blur(8px)"}}>BACK</button>
        </div>
      </div>
      {/* Scrollable content */}
      <div style={{flex:1,overflowY:"auto",padding:"16px 22px 24px",scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,0.06) transparent"}}>
        {children}
      </div>
    </div>
  );
}

function SectionLabel({children}) {
  return (
    <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:9,fontWeight:700,
      color:"rgba(140,148,200,0.4)",letterSpacing:5,textTransform:"uppercase",
      marginBottom:10,paddingLeft:2}}>
      {children}
    </div>
  );
}


export { PlayBtn, PanelBtn, IconBtn, SubPanel, PremiumPanel };
