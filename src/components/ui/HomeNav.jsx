import React, { useState, useEffect, useRef } from "react";

// ── Home screen navigation bar ─────────────────────────────────
// ── HomeNav — clean 5-item bottom navigation for main menu ───
// Settings and coins are moved to top bar; this nav is pure cosmetic/progression
function HomeNav({theme,sfx,setScreen,setShopTab}) {
  const [active,setActive]=useState(null);
  const glow=theme.glow||"#9a8cff";

  const items=[
    {id:"skins",   icon:"◈", label:"Skins",   fn:()=>{sfx().uiClick();setShopTab("skins");setScreen("shop");}},
    {id:"trails",  icon:"〜", label:"Trails",  fn:()=>{sfx().uiClick();setShopTab("trails");setScreen("shop");}},
    {id:"themes",  icon:"◑", label:"Themes",  fn:()=>{sfx().uiClick();setShopTab("themes");setScreen("shop");}},
    {id:"awards",  icon:"⬡", label:"Awards",  fn:()=>{sfx().uiClick();setScreen("achievements");}},
    {id:"stats",   icon:"◎", label:"Stats",   fn:()=>{sfx().uiClick();setScreen("stats");}},
  ];

  // Parse glow hex to rgb for background tint
  let gr=154,gg=140,gb=255;
  try{if(glow.startsWith("#")){gr=parseInt(glow.slice(1,3),16);gg=parseInt(glow.slice(3,5),16);gb=parseInt(glow.slice(5,7),16);}}catch{}

  return(
    <div style={{
      display:"flex",
      background:"rgba(255,255,255,0.022)",
      border:"1px solid rgba(255,255,255,0.06)",
      borderRadius:18,
      padding:3,
      overflow:"hidden",
      backdropFilter:"blur(18px)",
      boxShadow:"0 4px 22px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.04)",
    }}>
      {items.map(item=>{
        const isHov=active===item.id;
        return(
          <button key={item.id}
            onMouseEnter={()=>setActive(item.id)}
            onMouseLeave={()=>setActive(null)}
            onTouchStart={()=>setActive(item.id)}
            onTouchEnd={()=>{setActive(null);item.fn();}}
            onClick={item.fn}
            style={{
              flex:1,
              display:"flex",flexDirection:"column",
              alignItems:"center",justifyContent:"center",
              gap:3,
              padding:"9px 0 8px",
              background:isHov?`rgba(${gr},${gg},${gb},0.10)`:"transparent",
              border:"none",
              borderRadius:15,
              cursor:"pointer",
              transition:"all 0.16s cubic-bezier(0.22,1,0.36,1)",
              transform:isHov?"translateY(-1px)":"translateY(0)",
              position:"relative",
            }}>
            {/* Active top indicator line */}
            {isHov&&(
              <div style={{
                position:"absolute",top:4,left:"50%",transform:"translateX(-50%)",
                width:16,height:2,borderRadius:2,
                background:glow,
                boxShadow:`0 0 7px ${glow}99`,
                opacity:0.9,
              }}/>
            )}
            {/* Icon */}
            <div style={{
              fontSize:14,lineHeight:1,
              color:isHov?glow:"rgba(115,125,165,0.62)",
              filter:isHov?`drop-shadow(0 0 5px ${glow}88)`:"none",
              transition:"all 0.16s cubic-bezier(0.22,1,0.36,1)",
              transform:isHov?"scale(1.15)":"scale(1)",
            }}>{item.icon}</div>
            {/* Label */}
            <div style={{
              fontFamily:"'Rajdhani',sans-serif",
              fontSize:8,fontWeight:700,letterSpacing:0.6,
              color:isHov?"#dde0f5":"rgba(95,105,145,0.52)",
              transition:"color 0.16s",
              lineHeight:1,
            }}>{item.label}</div>
          </button>
        );
      })}
    </div>
  );
}


export { HomeNav };
