import React, { useState, useEffect, useRef } from "react";

// ── Premium shop card component ────────────────────────────────
import { RARITY } from '../../data/rarity.js';
function PremiumCard({item,owned,equipped,onBuy,preview,index}) {
  const _idx=index===undefined?0:index;
  const [hov,setHov]=useState(false);
  const [justBought,setJustBought]=useState(false);
  const r=RARITY[item.rarity]||RARITY.common;
  const isLegendary=item.rarity==="legendary";
  const isMythic=item.rarity==="mythic";
  const isEpic=item.rarity==="epic";
  const canAfford=true; // handled externally

  function handleClick(){
    if(!owned&&!equipped&&item.price>0){setJustBought(true);setTimeout(()=>setJustBought(false),600);}
    onBuy();
  }

  const cardBg = equipped
    ? `radial-gradient(circle at 50% 0%, ${r.glow}, rgba(8,9,16,0.95))`
    : hov
      ? `rgba(255,255,255,0.028)`
      : `rgba(255,255,255,${item.rarity==="mythic"?0.018:0.012})`;

  const cardBorder = equipped
    ? `1px solid ${r.border}`
    : hov
      ? `1px solid rgba(255,255,255,0.09)`
      : `1px solid rgba(255,255,255,0.045)`;

  return (
    <div onClick={handleClick}
      onMouseEnter={()=>setHov(true)}
      onMouseLeave={()=>setHov(false)}
      style={{
        position:"relative",overflow:"hidden",
        background:cardBg,
        border:cardBorder,
        borderRadius:14,padding:"13px 8px 11px",cursor:"pointer",textAlign:"center",
        transition:"all 0.2s cubic-bezier(0.22,1,0.36,1)",
        transform:justBought?"scale(0.96)":hov&&!equipped?"translateY(-3px) scale(1.01)":"translateY(0) scale(1)",
        boxShadow:equipped
          ? `0 0 20px ${r.glow}, 0 4px 18px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)`
          : hov
            ? `0 6px 24px rgba(0,0,0,0.35)`
            : `0 2px 8px rgba(0,0,0,0.18)`,
        animation:`cardIn 0.28s ${index*0.035}s cubic-bezier(0.22,1,0.36,1) both`,
        backdropFilter:"blur(10px)",
      }}>

      {/* Shimmer — legendary */}
      {isLegendary&&(
        <div style={{position:"absolute",top:0,left:"-100%",width:"200%",height:"100%",
          background:"linear-gradient(105deg,transparent 38%,rgba(255,185,50,0.09) 50%,transparent 62%)",
          animation:"shimmer 3.2s ease-in-out infinite",pointerEvents:"none"}}/>
      )}
      {/* Shimmer — mythic (faster, pink-purple) */}
      {isMythic&&(
        <div style={{position:"absolute",top:0,left:"-100%",width:"200%",height:"100%",
          background:"linear-gradient(105deg,transparent 32%,rgba(255,90,200,0.1) 46%,rgba(160,60,255,0.1) 54%,transparent 68%)",
          animation:"shimmer 1.6s ease-in-out infinite",pointerEvents:"none"}}/>
      )}
      {/* Epic top-edge glow line */}
      {isEpic&&equipped&&(
        <div style={{position:"absolute",top:0,left:0,right:0,height:1,
          background:`linear-gradient(90deg,transparent,${r.tag}80,transparent)`,pointerEvents:"none"}}/>
      )}

      {/* Purchase burst overlay */}
      {justBought&&(
        <div style={{position:"absolute",inset:0,borderRadius:14,
          background:`radial-gradient(circle at 50% 50%, ${r.tag}22, transparent 70%)`,
          animation:"buyPulse 0.6s ease-out both",pointerEvents:"none"}}/>
      )}

      {/* Equipped corner indicator */}
      {equipped&&(
        <div style={{position:"absolute",top:0,right:0,
          width:0,height:0,
          borderStyle:"solid",
          borderWidth:"0 22px 22px 0",
          borderColor:`transparent ${r.tag} transparent transparent`,
          borderRadius:"0 14px 0 0",
        }}>
          <span style={{position:"absolute",top:1,right:-18,fontSize:7,color:"rgba(0,0,0,0.8)",fontWeight:900}}>✓</span>
        </div>
      )}

      {/* Lock icon — unowned */}
      {!owned&&!equipped&&item.price>0&&(
        <div style={{position:"absolute",top:7,left:8,
          fontSize:8,opacity:0.28,color:"#8890b0"}}>🔒</div>
      )}

      {/* Preview */}
      <div style={{display:"flex",justifyContent:"center",marginBottom:8,
        filter:equipped?`drop-shadow(0 0 9px ${r.tag}88)`
          :hov?`drop-shadow(0 0 5px ${r.tag}44)`:"none",
        transition:"filter 0.25s"}}>
        {preview}
      </div>

      {/* Name */}
      <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:11,fontWeight:700,lineHeight:1.2,
        color:equipped?"#eef0ff":hov?"#c8ccec":"#9098b8",
        transition:"color 0.18s",
        marginBottom:2}}>
        {item.name}
      </div>

      {/* Desc */}
      <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:8.5,
        color:"rgba(130,138,178,0.38)",lineHeight:1.3}}>
        {item.desc}
      </div>

      {/* Price / status row */}
      <div style={{marginTop:7,display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>
        {equipped?(
          <div style={{display:"flex",alignItems:"center",gap:3,
            background:`${r.tag}18`,border:`1px solid ${r.tag}44`,
            borderRadius:6,padding:"2px 8px"}}>
            <span style={{fontSize:7,color:r.tag}}>✦</span>
            <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:7,fontWeight:900,
              color:r.tag,letterSpacing:1.5}}>ACTIVE</span>
          </div>
        ):owned?(
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:7,fontWeight:700,letterSpacing:1,
            color:"rgba(130,138,178,0.55)"}}>EQUIP</div>
        ):item.price===0?(
          <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:7,fontWeight:900,letterSpacing:1.5,
            color:"#7df0d4"}}>FREE</div>
        ):(
          <div style={{display:"flex",alignItems:"center",gap:3,
            background:"rgba(200,168,64,0.08)",border:"1px solid rgba(200,168,64,0.18)",
            borderRadius:6,padding:"2px 7px"}}>
            <span style={{fontSize:8}}>💰</span>
            <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:7.5,fontWeight:900,
              color:"#c8a840",letterSpacing:0.5}}>{item.price.toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export { PremiumCard };

