import React, { useState, useEffect, useRef } from "react";
import { PremiumCard } from "./PremiumCard";
// ── Shop UI components (rarity grouping, trail icons) ──────────
import { RARITY } from '../../data/rarity.js';
function TrailIcon({icon,rarity,glow}) {
  const r=RARITY[rarity]||RARITY.common;
  return (
    <div style={{width:56,height:56,borderRadius:10,
      background:`radial-gradient(circle at 40% 35%, ${r.glow||"rgba(255,255,255,0.02)"}, rgba(255,255,255,0.01))`,
      border:`1px solid ${r.border}`,
      display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:22,color:r.tag||"#a0a8d0",
      boxShadow:r.glow?`0 0 14px ${r.glow}, inset 0 0 10px ${r.glow}`:"none",
      textShadow:r.tag?`0 0 10px ${r.tag}88`:"none",
    }}>
      {icon}
    </div>
  );
}

// ── Rarity section header ──────────────────────────────────────
function RarityHeader({rarity,count,owned}) {
  const r=RARITY[rarity]||RARITY.common;
  const isMythic=rarity==="mythic";
  const isLegendary=rarity==="legendary";
  const isEpic=rarity==="epic";
  return(
    <div style={{
      display:"flex",alignItems:"center",justifyContent:"space-between",
      padding:"14px 18px 10px",
      marginBottom:0,
      position:"relative",
    }}>
      {/* Left: rarity label + price range */}
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        {/* Colored dot indicator */}
        <div style={{
          width:6,height:6,borderRadius:"50%",
          background:r.headerColor,
          boxShadow:`0 0 8px ${r.headerColor}88`,
          animation:"rarityPulse 2.4s ease-in-out infinite",
          flexShrink:0,
        }}/>
        <div>
          <div style={{
            fontFamily:"'Orbitron',sans-serif",
            fontSize:10,fontWeight:900,letterSpacing:3,
            color:r.headerColor,
            textShadow:isMythic?`0 0 12px ${r.headerColor}88`:isLegendary?`0 0 8px ${r.headerColor}55`:"none",
          }}>
            {rarity.toUpperCase()}
          </div>
          <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:9,color:"rgba(130,138,178,0.38)",letterSpacing:1,marginTop:1}}>
            {r.priceRange} coins
          </div>
        </div>
      </div>
      {/* Right: owned count */}
      <div style={{
        fontFamily:"'Orbitron',sans-serif",fontSize:8,fontWeight:700,letterSpacing:1,
        color:`${r.headerColor}66`,
        background:`${r.headerColor}0a`,
        border:`1px solid ${r.headerColor}22`,
        borderRadius:6,padding:"2px 8px",
      }}>
        {owned}/{count}
      </div>
      {/* Bottom divider line */}
      <div style={{
        position:"absolute",bottom:0,left:18,right:18,height:1,
        background:`linear-gradient(90deg,${r.headerColor}44,${r.headerColor}22,transparent)`,
      }}/>
    </div>
  );
}

// ── Full rarity-grouped shop layout ────────────────────────────
function RarityShopLayout({items,owned,equipped,onBuy,renderPreview}) {
  const ORDER=["common","rare","epic","legendary","mythic"];
  const grouped={};
  ORDER.forEach(r=>{ grouped[r]=items.filter(it=>it.rarity===r); });

  return(
    <div style={{display:"flex",flexDirection:"column",gap:0}}>
      {ORDER.map((rarity,si)=>{
        const group=grouped[rarity];
        if(!group||group.length===0) return null;
        const r=RARITY[rarity]||RARITY.common;
        const isMythic=rarity==="mythic";
        const isLegendary=rarity==="legendary";
        const ownedCount=group.filter(it=>owned.includes(it.id)).length;
        return(
          <div key={rarity} style={{
            marginTop:si===0?0:4,
            background:r.sectionBg,
            borderTop:`1px solid ${r.sectionBorder}`,
            borderBottom:`1px solid ${r.sectionBorder}`,
            animation:`sectionIn 0.3s ${si*0.06}s cubic-bezier(0.22,1,0.36,1) both`,
            position:"relative",overflow:"hidden",
          }}>
            {/* Mythic animated background */}
            {isMythic&&(
              <div style={{
                position:"absolute",inset:0,
                background:"radial-gradient(ellipse at 50% 0%,rgba(255,90,200,0.06),transparent 60%)",
                animation:"rarityPulse 3s ease-in-out infinite",
                pointerEvents:"none",
              }}/>
            )}
            {/* Legendary warm aura */}
            {isLegendary&&(
              <div style={{
                position:"absolute",inset:0,
                background:"radial-gradient(ellipse at 50% 0%,rgba(255,185,50,0.04),transparent 55%)",
                pointerEvents:"none",
              }}/>
            )}

            <RarityHeader rarity={rarity} count={group.length} owned={ownedCount}/>

            <div style={{
              display:"grid",
              gridTemplateColumns:"repeat(2,1fr)",
              gap:8,
              padding:"4px 12px 14px",
            }}>
              {group.map((item,i)=>{
                const isOwned=owned.includes(item.id);
                const isEquipped=equipped===item.id;
                return(
                  <PremiumCard
                    key={item.id}
                    item={item}
                    owned={isOwned}
                    equipped={isEquipped}
                    index={i}
                    onBuy={()=>onBuy(item)}
                    preview={renderPreview(item)}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}


export { TrailIcon, RarityHeader, RarityShopLayout };
