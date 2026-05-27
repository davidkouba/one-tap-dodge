import React, { useState, useEffect, useRef } from "react";

// ── NavRail: bottom tab navigation bar ────────────────────────
// ── NavRail: premium labeled bottom navigation ────────────────
function NavRail({theme,sv,sfx,setScreen,setShopTab,F,R}) {
  const [hov,setHov]=useState(null);

  const items=[
    { id:"skins",   icon:"◈", label:"Skins",    action:()=>{sfx().uiClick();setShopTab("skins");setScreen("shop");} },
    { id:"trails",  icon:"〜", label:"Trails",   action:()=>{sfx().uiClick();setShopTab("trails");setScreen("shop");} },
    { id:"themes",  icon:"◑", label:"Themes",   action:()=>{sfx().uiClick();setShopTab("themes");setScreen("shop");} },
    { id:"achiev",  icon:"🏆", label:"Awards",   action:()=>{sfx().uiClick();setScreen("achievements");} },
    { id:"stats",   icon:"◎", label:"Profile",  action:()=>{sfx().uiClick();setScreen("stats");} },
  ];

  const glow=theme.glow||"#9a8cff";

  return(
    <div style={{
      width:"100%",
      display:"flex",
      background:"rgba(255,255,255,0.018)",
      border:"1px solid rgba(255,255,255,0.055)",
      borderRadius:18,
      backdropFilter:"blur(20px)",
      boxShadow:"0 4px 24px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.05)",
      overflow:"hidden",
      padding:"2px",
    }}>
      {items.map((item,i)=>{
        const active=hov===item.id;
        return(
          <button key={item.id}
            onClick={item.action}
            onMouseEnter={()=>setHov(item.id)}
            onMouseLeave={()=>setHov(null)}
            onTouchStart={()=>setHov(item.id)}
            onTouchEnd={()=>{setHov(null);item.action();}}
            style={{
              flex:1,
              display:"flex",flexDirection:"column",
              alignItems:"center",justifyContent:"center",
              gap:4,
              padding:"10px 0 9px",
              background:active?`rgba(${glow.startsWith("#")?
                `${parseInt(glow.slice(1,3),16)},${parseInt(glow.slice(3,5),16)},${parseInt(glow.slice(5,7),16)}`
                :"154,140,255"},0.10)`:"transparent",
              border:"none",
              borderRadius:15,
              cursor:"pointer",
              transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
              transform:active?"translateY(-1px)":"translateY(0)",
              position:"relative",
              // No side borders between items — clean separation via spacing only
            }}>
            {/* Active indicator dot */}
            {active&&(
              <div style={{
                position:"absolute",top:5,left:"50%",transform:"translateX(-50%)",
                width:18,height:2,borderRadius:2,
                background:glow,
                boxShadow:`0 0 8px ${glow}88`,
                opacity:0.9,
              }}/>
            )}
            {/* Icon */}
            <div style={{
              fontSize:item.id==="achiev"?13:15,
              lineHeight:1,
              color:active?glow:"rgba(120,130,170,0.65)",
              filter:active?`drop-shadow(0 0 6px ${glow}88)`:"none",
              transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
              transform:active?"scale(1.12)":"scale(1)",
            }}>{item.icon}</div>
            {/* Label */}
            <div style={{
              fontFamily:"'Rajdhani',sans-serif",
              fontSize:8.5,fontWeight:700,
              letterSpacing:0.8,
              color:active?"#dde0f5":"rgba(100,110,150,0.55)",
              transition:"color 0.18s",
              lineHeight:1,
            }}>{item.label}</div>
          </button>
        );
      })}
    </div>
  );
}


export { NavRail };
