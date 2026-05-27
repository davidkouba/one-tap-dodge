import React, { useState, useEffect, useRef } from "react";

// ── Settings toggle row ─────────────────────────────────────────
function TogRow({label,value,onToggle}) {
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
      padding:"14px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
      <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:13,fontWeight:600,color:"#8890b0"}}>{label}</div>
      <div onClick={onToggle} style={{width:42,height:21,borderRadius:11,
        background:value?"#7df0d4":"rgba(255,255,255,0.06)",cursor:"pointer",position:"relative",
        transition:"background 0.25s cubic-bezier(0.22,1,0.36,1)",
        boxShadow:value?"0 0 10px rgba(125,240,212,0.3)":"none"}}>
        <div style={{position:"absolute",top:2,left:value?22:2,width:17,height:17,borderRadius:9,
          background:"#dde0f5",transition:"left 0.2s cubic-bezier(0.34,1.56,0.64,1)",
          boxShadow:"0 1px 4px rgba(0,0,0,0.3)"}}/>
      </div>
    </div>
  );
}


export { TogRow };
