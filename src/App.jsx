import React, { useState, useEffect, useRef } from "react";
import { smoothstep } from "./helpers";
// ── Constants & utilities ───────────────────────────────────────
import { LANES, CH, CW, PS, PY, OH, OW, CR, LW, laneX, SAVE_KEY, DEF } from "./constants/index.js";

// ── Data ────────────────────────────────────────────────────────
import { THEMES } from "./data/themes.js";
import { SKINS } from "./data/skins.js";
import { TRAILS } from "./data/trails.js";
import { RARITY } from "./data/rarity.js";

// ── Systems ─────────────────────────────────────────────────────
import { trailPush, drawTrail } from "./systems/trailRenderer.js";
import { makeObs, makeMover, makeSmall, makeTall, makeSpinner, pickPattern } from "./systems/obstacles.js";
import { makeStars } from "./systems/stars.js";
import { spawnP, spawnRing, spawnLines } from "./systems/particles.js";
import { loadSave, writeSave } from "./systems/save.js";

// ── Audio ────────────────────────────────────────────────────────
import { createAudio } from "./audio/createAudio.js";

// ── UI Components ────────────────────────────────────────────────
import { PlayBtn, PanelBtn, IconBtn, SubPanel, PremiumPanel } from "./components/ui/Buttons.jsx";
import { TogRow } from "./components/ui/TogRow.jsx";
import { ThemePrev } from "./components/ui/ThemePrev.jsx";
import { TrailIcon, RarityShopLayout } from "./components/ui/ShopLayout.jsx";
import { PremiumCard } from "./components/ui/PremiumCard.jsx";
import { HomeNav } from "./components/ui/HomeNav.jsx";
import { NavRail } from "./components/ui/NavRail.jsx";
import { MenuSkinCanvas, SkinPrev } from "./components/canvas/SkinCanvases.jsx";

// ── Font injection ───────────────────────────────────────────────
const injectFonts = () => {
  if (typeof document === "undefined" || document.getElementById("otd-fonts")) return;
  const l = document.createElement("link");
  l.id = "otd-fonts"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;900&family=Rajdhani:wght@600;700&display=swap";
  document.head.appendChild(l);
};

// ── hexRgb helper ────────────────────────────────────────────────
function hexRgb(hex) {
  if (!hex || !hex.startsWith("#") || hex.length < 7) return "150,150,200";
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(",");
}

export default function App() {
  const [screen,   setScreen]   = useState("splash");
  const [saveData, setSaveData] = useState(null);
  const [hearts,   setHearts]   = useState(3);
  const [fadeIn,   setFadeIn]   = useState(false);
  const [notif,    setNotif]    = useState(null);
  const [parallax, setParallax] = useState({x:0,y:0});
  const [shopTab,  setShopTab]  = useState("skins");
  const [transOut, setTransOut] = useState(false); // page-exit transition
  const [flowMeter,setFlowMeter]= useState(0);     // 0-1, near-miss flow state

  const canvasRef = useRef(null);
  const gsRef     = useRef(null);
  const rafRef    = useRef(null);
  const audioRef  = useRef(null);
  const saveRef   = useRef(DEF);
  const starsRef  = useRef(makeStars());
  const sfxOnRef  = useRef(true);
  const dragging  = useRef(false);
  const fpsRef    = useRef(60);
  const lastTsRef = useRef(0);
  const qualRef   = useRef(1);

  useEffect(() => {
    injectFonts();
    const s=loadSave(); saveRef.current=s; setSaveData({...s}); sfxOnRef.current=s.sfxEnabled;
  }, []);

  useEffect(() => {
    const fn=()=>{ if(document.hidden&&gsRef.current?.phase==="playing") pauseGame(); };
    document.addEventListener("visibilitychange",fn);
    return ()=>document.removeEventListener("visibilitychange",fn);
  }, []);

  const onMouseMove = e => {
    if (screen!=="main") return;
    setParallax({x:(e.clientX/window.innerWidth-0.5)*10,y:(e.clientY/window.innerHeight-0.5)*10});
  };

  function sfx()    { if(!audioRef.current) audioRef.current=createAudio(); return audioRef.current; }
  function snd(fn)  { if(sfxOnRef.current) sfx()[fn]?.(); }
  function persist(s) { saveRef.current={...s}; writeSave(s); setSaveData({...s}); }

  // Smooth screen transition — fade out current, fade in next
  function navTo(dest, delay_a) {
    const delay=delay_a===undefined?100:delay_a;
    setTransOut(true);
    setTimeout(()=>{ setScreen(dest); setTransOut(false); }, delay);
  }
  function showNotif(t,c_a) { const c=c_a===undefined?"#6cd9c7":c_a; setNotif({t,c}); setTimeout(()=>setNotif(null),2400); }
  function vibrate() { if(saveRef.current.vibrationEnabled&&navigator.vibrate) navigator.vibrate(40); }
  function getTheme() { return THEMES.find(t=>t.id===saveRef.current.theme)||THEMES[0]; }
  function getSkin()  { return SKINS.find(s=>s.id===saveRef.current.equipped)||SKINS[0]; }

  function freshState() {
    const midX = laneX(1); // middle lane
    const run   = rollRunType(); // unique personality for this run
    return {
      phase:"intro", run, gamePhase:1,
      introY: CH + 120,
      introAlpha: 0,
      playerX:midX, prevPlayerX:midX, targetX:midX,
      tiltAngle:0, scaleX:1, scaleY:1, bobPhase:0,
      obstacles:[], pending:[], coins:[],
      particles:[], speedLines:[],
      score:0, sessionCoins:0, nearMisses:0,
      speedLevel:3, speed:10.0,
      frame:0, spawnTimer:0, coinTimer:0,
      shakeFrames:0, shakeMag:0,
      nearMissFlash:0, hitFlash:0,
      nearMissBurst:0,
      nearMissVig:0,
      nearMissCooldown:0,
      boostTimer:0,
      speedMultiplier:1,
      wallCooldown:0,     // frames before another wall/cross pattern is allowed
      zoomPulse:0, patternStep:0,
      slowMo:false, slowMoTimer:0, timeScale:1,
      doubleScore:false, doubleScoreTimer:0,
      lives:3, invincTimer:0,
      // ── Checkpoint system ──
      checkpointScore: 0,         // score to respawn at
      checkpointLives: 0,         // respawn lives remaining at current checkpoint
      checkpointIndex: -1,        // which CHECKPOINT_TABLE entry is active (-1=none)
      checkpointActivated: false, // true once any checkpoint fires
    };
  }

  function pauseGame() {
    const g=gsRef.current; if(!g||g.phase!=="playing") return;
    g.phase="paused"; dragging.current=false;
    if(saveRef.current.musicEnabled) sfx().setVolume(0.22);
    // Stop RAF while paused — canvas is frozen, no flicker
    if(rafRef.current){cancelAnimationFrame(rafRef.current);rafRef.current=null;}
    draw(); // one final draw to freeze the frame
    setScreen("paused");
  }
  function resumeGame() {
    const g=gsRef.current; if(!g||g.phase!=="paused") return;
    g.phase="playing";
    if(saveRef.current.musicEnabled) sfx().setVolume(1);
    sfx().stopSlowMo();
    setScreen("playing");
    rafRef.current=requestAnimationFrame(tick);
  }

  // ── DRAW ─────────────────────────────────────────────────────
  // ── Progressive checkpoint table ─────────────────────────────
  // Each entry: { score, lives, reward, color }
  // When the player reaches entry.score, that checkpoint activates.
  // On death the player respawns at the most recently activated checkpoint.
  const CHECKPOINT_TABLE = [
    { score:1500, lives:2, reward:0,   color:"#ffb932", label:"CHECKPOINT"           },
    { score:2500, lives:2, reward:100, color:"#ffb932", label:"CHECKPOINT CLEARED"   },
    { score:4000, lives:2, reward:800, color:"#bc6eff", label:"PHASE MASTER"         },
    { score:6000, lives:2, reward:1200,color:"#ff64c8", label:"ELITE SURVIVOR"       },
  ];
  // Each personality is a named set of multipliers on top of base difficulty.
  // Values are SUBTLE — no run should feel unfair or impossible.
  const RUN_TYPES = [
    { name:"Balanced",   spawn:1.00, mover:0.08, wave:0,    coin:1.0, spd:1.00 },
    { name:"Flow",       spawn:0.92, mover:0.04, wave:-0.1, coin:1.3, spd:0.95 },
    { name:"Aggressive", spawn:1.10, mover:0.06, wave:0.10, coin:0.9, spd:1.04 }, // was 1.18/0.15/1.05
    { name:"Precision",  spawn:1.05, mover:0.02, wave:0.15, coin:1.1, spd:1.00 },
    { name:"Moving",     spawn:0.95, mover:0.20, wave:-0.05,coin:1.0, spd:1.00 }, // was 0.24
    { name:"Speed",      spawn:0.94, mover:0.06, wave:0,    coin:1.0, spd:1.08 }, // was 0.92/1.12
    { name:"Survival",   spawn:1.08, mover:0.10, wave:0.08, coin:1.2, spd:0.98 }, // was 1.12/0.10
  ];
  function rollRunType() {
    return RUN_TYPES[Math.floor(Math.random()*RUN_TYPES.length)];
  }


  function drawIntro(g, Q_arg) {
    const Q = Q_arg === undefined ? 1 : Q_arg;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx    = canvas.getContext("2d");
    const theme  = getTheme();

    // Clear with theme bg
    ctx.save();
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, CW, CH);

    // Subtle scrolling grid (same as game, sets mood)
    const gy = (g.frame * 2) % 60;
    ctx.strokeStyle = theme.grid; ctx.lineWidth = 1;
    for (let y = -60 + gy; y < CH + 10; y += 60) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(CW,y); ctx.stroke(); }
    for (let x = 0; x <= CW; x += LW)            { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,CH); ctx.stroke(); }

    // Stars (static, no movement during intro)
    const stars = starsRef.current;
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i]; st.tw += 0.02;
      ctx.fillStyle = `rgba(${hexRgb(theme.star)},${st.alpha*(0.35+0.35*Math.sin(st.tw))})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI*2); ctx.fill();
    }

    // ── Glow halo below skin (ground-level ambient) ──
    const skinX = laneX(1);
    const skinY = g.introY;

    if (skinY < CH + 80) {
      const haloGr = ctx.createRadialGradient(skinX, skinY + PS*0.6, 2, skinX, skinY + PS*0.6, 40);
      haloGr.addColorStop(0, (theme.glow || "#9a8cff") + "44");
      haloGr.addColorStop(1, "transparent");
      ctx.fillStyle = haloGr;
      ctx.beginPath(); ctx.ellipse(skinX, skinY + PS*0.6, 40, 12, 0, 0, Math.PI*2); ctx.fill();
    }

    // NOTE: no trail dots drawn during intro — they cause the "3 ghost dots"
    // artifact on the first playing frame. Intro trail was removed entirely.

    // ── Draw the skin at current introY ──
    if (skinY < CH + PS) {
      const ownedSkns = saveRef.current.owned||["classic"];
      const riseSkin  = ownedSkns.includes(saveRef.current.equipped) ? saveRef.current.equipped : "classic";
      const riseSkinObj = SKINS.find(s=>s.id===riseSkin)||SKINS[0];
      riseSkinObj.draw(ctx, skinX, skinY, 1, 1, 0, g.frame, false, false);
    }

    // ── Soft dark overlay at top (vignette) — fades out ──
    const overlayAlpha = Math.max(0, 0.55 - g.frame * 0.022);
    if (overlayAlpha > 0) {
      const ovGr = ctx.createLinearGradient(0, 0, 0, CH * 0.5);
      ovGr.addColorStop(0, `rgba(9,10,16,${overlayAlpha})`);
      ovGr.addColorStop(1, "transparent");
      ctx.fillStyle = ovGr;
      ctx.fillRect(0, 0, CW, CH);
    }

    ctx.restore();
  }

  function draw(Q_arg) {
    const Q = Q_arg === undefined ? 1 : Q_arg;
    const canvas=canvasRef.current; if(!canvas) return;
    const ctx=canvas.getContext("2d");
    const g=gsRef.current; if(!g) return;
    const theme=getTheme();

    let sx=0,sy=0;
    if (g.shakeFrames>0) { sx=(Math.random()-0.5)*g.shakeMag*1.4; sy=(Math.random()-0.5)*g.shakeMag*1.4; g.shakeFrames--; g.shakeMag*=0.80; }
    let zoom=1;
    if (g.zoomPulse>0) { zoom=1+Math.sin(g.zoomPulse*Math.PI)*0.022; g.zoomPulse=Math.max(0,g.zoomPulse-0.13); }

    ctx.save();
    ctx.translate(CW/2+sx,CH/2+sy); ctx.scale(zoom,zoom); ctx.translate(-CW/2,-CH/2);

    ctx.fillStyle=theme.bg; ctx.fillRect(-20,-20,CW+40,CH+40);

    // Fog
    if (Q===1) {
      const fp=Math.sin(g.frame*0.009);
      const fg=ctx.createRadialGradient(CW/2,CH-110+fp*28,8,CW/2,CH/2,350);
      fg.addColorStop(0,theme.fog); fg.addColorStop(1,"transparent");
      ctx.fillStyle=fg; ctx.fillRect(0,0,CW,CH);
    }

    // Grid
    const gy=(g.frame*g.speed*(g.speedMultiplier||1)*0.48)%60;
    ctx.strokeStyle=theme.grid; ctx.lineWidth=1;
    for (let y=-60+gy;y<CH+10;y+=60) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(CW,y); ctx.stroke(); }
    for (let x=0;x<=CW;x+=LW) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,CH); ctx.stroke(); }

    // Stars
    const stars=starsRef.current;
    const nS=Q===1?stars.length:Math.floor(stars.length*0.5);
    for (let i=0;i<nS;i++) {
      const st=stars[i]; st.tw+=0.025;
      ctx.fillStyle=`rgba(${hexRgb(theme.star)},${st.alpha*(0.38+0.38*Math.sin(st.tw))})`;
      ctx.beginPath(); ctx.arc(st.x,st.y,st.r,0,Math.PI*2); ctx.fill();
      if(g.phase!=="paused") { st.y+=st.spd*(g.speed*(g.speedMultiplier||1)/5.5); if(st.y>CH+4){st.y=-4;st.x=Math.random()*CW;} }
    }

    // Hit flash
    if(g.hitFlash>0) { ctx.fillStyle=`rgba(230,83,102,${g.hitFlash/12*0.32})`; ctx.fillRect(0,0,CW,CH); g.hitFlash--; }

    // Lane tint
    for (let l=0;l<LANES;l++) { ctx.fillStyle=l%2===0?"rgba(16,20,38,0.14)":"rgba(22,28,50,0.14)"; ctx.fillRect(l*LW,0,LW,CH); }

    // ── Near-miss visual effects ─────────────────────────────
    if(g.nearMissFlash>0) {
      // Screen-wide accent pulse
      const flashA = (g.nearMissFlash/28) * 0.22;
      ctx.fillStyle=`rgba(${hexRgb(theme.accent||"#e6be53")},${flashA})`;
      ctx.fillRect(0,0,CW,CH);
      g.nearMissFlash--;
    }
    if(g.nearMissVig>0) {
      // Edge vignette — darkens borders, focuses eye on player
      const vigA = g.nearMissVig * 0.55;
      const vg = ctx.createRadialGradient(CW/2,CH/2,CH*0.18,CW/2,CH/2,CH*0.82);
      vg.addColorStop(0,"transparent");
      vg.addColorStop(1,`rgba(0,0,0,${vigA})`);
      ctx.fillStyle=vg; ctx.fillRect(0,0,CW,CH);
      g.nearMissVig = Math.max(0, g.nearMissVig - 0.06);
    }
    if(g.nearMissBurst>0) {
      // Expanding shockwave ring from player center
      const progress = 1 - g.nearMissBurst;      // 0→1
      const r  = progress * 38 + 6;              // radius grows 6→44px
      const lw = (1 - progress) * 3 + 0.5;      // line tapers
      const a  = g.nearMissBurst * 0.7;          // fades out
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = theme.accent||"#e6be53";
      ctx.lineWidth   = lw;
      ctx.beginPath();
      ctx.arc(g.playerX, PY, r, 0, Math.PI*2);
      ctx.stroke();
      // Second inner ring slightly behind
      if(progress > 0.15) {
        const r2 = Math.max(0, (progress-0.15) * 30 + 4);
        ctx.globalAlpha = a * 0.4;
        ctx.lineWidth   = (1-(progress-0.15)) * 2;
        ctx.beginPath();
        ctx.arc(g.playerX, PY, r2, 0, Math.PI*2);
        ctx.stroke();
      }
      ctx.globalAlpha=1; ctx.restore();
      g.nearMissBurst = Math.max(0, g.nearMissBurst - 0.055);  // ~18 frames
    }

    // Speed lines
    if (Q===1) {
      g.speedLines=g.speedLines.filter(sl=>sl.life>0);
      for (const sl of g.speedLines) {
        ctx.globalAlpha=sl.life*sl.alpha*0.38; ctx.strokeStyle=theme.accent||"#a0a8d0"; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(sl.x,sl.y); ctx.lineTo(sl.x,sl.y+sl.len*sl.life); ctx.stroke();
        if(g.phase!=="paused") sl.y+=sl.spd; sl.life-=0.05;
      }
      ctx.globalAlpha=1;
    }

    // Coins
    for (const c of g.coins) {
      ctx.save(); ctx.translate(c.x,c.y);
      const pulse=Q===1?(1+Math.sin(g.frame*0.12+c.phase)*0.09):1; ctx.scale(pulse,pulse);
      if (c.isBox) {
        if(Q===1){ctx.shadowColor=theme.accent||"#7df0d4"; ctx.shadowBlur=10;}
        ctx.fillStyle=theme.accent||"#7df0d4"; ctx.fillRect(-8,-8,16,16); ctx.shadowBlur=0;
        ctx.fillStyle="rgba(10,12,20,0.65)"; ctx.font="bold 7px 'Orbitron',sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("X2",0,0); ctx.textBaseline="alphabetic";
      } else {
        if(Q===1){ctx.shadowColor="rgba(230,190,80,0.5)"; ctx.shadowBlur=7;}
        const cgr=ctx.createRadialGradient(-CR*0.3,-CR*0.3,1,0,0,CR);
        cgr.addColorStop(0,"#f0d070"); cgr.addColorStop(1,"#c49a2a");
        ctx.fillStyle=cgr; ctx.beginPath(); ctx.arc(0,0,CR,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        ctx.fillStyle="rgba(10,12,20,0.55)"; ctx.font="bold 8px sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("$",0,0); ctx.textBaseline="alphabetic";
      }
      ctx.restore();
    }

    // Obstacles
    for (const obs of g.obstacles) {
      const ow = obs.type==="small" ? obs.w : OW;
      const oh = obs.type==="small" ? obs.h : OH;
      const rx=obs.x-ow/2, ry=obs.y-oh/2;

      if (obs.type==="small") {
        // Small cube — distinct visual: sharper, slightly dimmer, arrow indicator
        const dir=obs.dir||"down";
        const baseHue=theme.obsH||346;
        // "up" cubes slightly different hue to visually distinguish direction
        const hue = dir==="up" ? (baseHue+30)%360 : baseHue;
        if (Q===1) {
          ctx.shadowColor=`hsl(${hue},60%,55%)`; ctx.shadowBlur=6;
        }
        ctx.fillStyle=`hsl(${hue},58%,46%)`;
        ctx.beginPath(); ctx.roundRect(rx,ry,ow,oh,3); ctx.fill();
        ctx.shadowBlur=0;
        // Tiny directional arrow
        ctx.fillStyle="rgba(255,255,255,0.35)"; ctx.font="7px sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillText(dir==="up"?"▲":"▼", obs.x, obs.y);
        ctx.textBaseline="alphabetic";
      } else if (obs.type==="mover") {
        // x already updated in tick loop — draw at current position
        const rx2 = (obs.x || 0) - ((obs.w || 0) / 2);
        if (Q===1) {
          const gr = ctx.createLinearGradient(rx2,ry,rx2,ry+OH);
          gr.addColorStop(0, `hsl(${(theme.obsH||346)+150},52%,52%)`);
          gr.addColorStop(1, `hsl(${(theme.obsH||346)+150},52%,32%)`);
          ctx.fillStyle = gr;
          ctx.shadowColor = `hsl(${(theme.obsH||346)+150},70%,55%)`; ctx.shadowBlur=7;
        } else {
          ctx.fillStyle = `hsl(${(theme.obsH||346)+150},42%,40%)`;
        }
        ctx.beginPath(); ctx.roundRect(rx2,ry,OW,OH,6); ctx.fill();
        ctx.shadowBlur=0;
        // Direction arrows — point toward where it's moving next
        const movingRight = obs.patrolDir > 0;
        ctx.fillStyle="rgba(220,225,240,0.45)"; ctx.font="8px sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillText(movingRight?"→":"←", obs.x, obs.y);
        ctx.textBaseline="alphabetic";
      } else if (obs.type==="tall") {
        // Two-lane block — same material and look as normal block, just double-wide
        const rx = obs.x - ow / 2;
  const ry = obs.y - obs.h / 2;
        if (Q===1) {
          // Ambient glow — same as normal block glow but wider spread
          const glowGr=ctx.createRadialGradient(obs.x,obs.y,0,obs.x,obs.y,obs.w*0.55);
          glowGr.addColorStop(0,`hsla(${theme.obsH||346},72%,55%,0.20)`);
          glowGr.addColorStop(1,`hsla(${theme.obsH||346},72%,55%,0)`);
          ctx.fillStyle=glowGr; ctx.beginPath(); ctx.ellipse(obs.x,obs.y,obs.w*0.55,obs.h*1.6,0,0,Math.PI*2); ctx.fill();
          // Main fill — same top-to-bottom gradient as normal blocks
          const rx2 = (obs.x || 0) - ((obs.w || 0) / 2);
const ry2 = (obs.y || 0) - ((obs.h || 0) / 2);
          const gr=ctx.createLinearGradient(rx2,ry2,rx2,ry2+obs.h);
          gr.addColorStop(0,`hsl(${theme.obsH||346},60%,52%)`);
          gr.addColorStop(1,`hsl(${theme.obsH||346},60%,32%)`);
          ctx.fillStyle=gr;
          ctx.shadowColor=`hsl(${theme.obsH||346},70%,50%)`; ctx.shadowBlur=8;
        } else {
          ctx.fillStyle=`hsl(${theme.obsH||346},52%,42%)`;
        }
        const rx2 = (obs.x || 0) - ((obs.w || 0) / 2);
const ry2 = (obs.y || 0) - ((obs.h || 0) / 2);
        ctx.beginPath(); ctx.roundRect(rx2,ry2,obs.w,obs.h,6); ctx.fill();
        ctx.shadowBlur=0;
        // Top highlight stripe — identical to normal block
        ctx.globalAlpha=0.22; ctx.fillStyle="#fff";
        ctx.fillRect(rx2+4, ry2+3, obs.w-8, 2.5);
        ctx.globalAlpha=1;

      } else if (obs.type==="spinner") {
        // Spinner — rotating diamond with cross inside — cinematic, readable
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.rot);
        const sr = obs.w * 0.5;
        if (Q===1) {
          // Radial glow behind the spinner
          const glowGr = ctx.createRadialGradient(0,0,0,0,0,sr*1.1);
          glowGr.addColorStop(0, `hsla(${(theme.obsH||346)+175},80%,65%,0.28)`);
          glowGr.addColorStop(1, `hsla(${(theme.obsH||346)+175},80%,65%,0)`);
          ctx.fillStyle=glowGr; ctx.beginPath(); ctx.arc(0,0,sr*1.1,0,Math.PI*2); ctx.fill();
        }
        // Outer diamond shape
        const hue2 = (theme.obsH||346)+175;
        if (Q===1) {
          const gr = ctx.createLinearGradient(-sr,-sr,sr,sr);
          gr.addColorStop(0, `hsl(${hue2},72%,66%)`);
          gr.addColorStop(0.5, `hsl(${hue2+20},75%,72%)`);
          gr.addColorStop(1, `hsl(${hue2},72%,44%)`);
          ctx.fillStyle=gr;
          ctx.shadowColor=`hsl(${hue2},80%,65%)`; ctx.shadowBlur=8;
        } else {
          ctx.fillStyle=`hsl(${hue2},58%,52%)`;
        }
        // Diamond (rotated square)
        ctx.beginPath();
        ctx.moveTo(0, -sr*0.78);
        ctx.lineTo(sr*0.78, 0);
        ctx.lineTo(0, sr*0.78);
        ctx.lineTo(-sr*0.78, 0);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur=0;
        // Inner cross — shows rotation clearly
        ctx.globalAlpha=0.38; ctx.strokeStyle="#fff"; ctx.lineWidth=1.4;
        ctx.beginPath(); ctx.moveTo(-sr*0.44,0); ctx.lineTo(sr*0.44,0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,-sr*0.44); ctx.lineTo(0,sr*0.44); ctx.stroke();
        // Center dot
        ctx.globalAlpha=0.65; ctx.fillStyle="#fff";
        ctx.beginPath(); ctx.arc(0,0,2,0,Math.PI*2); ctx.fill();
        ctx.globalAlpha=1; ctx.restore();

      } else {
        // Normal obstacle
        if (Q===1) {
          const gr=ctx.createLinearGradient(rx,ry,rx,ry+oh);
          gr.addColorStop(0,`hsl(${theme.obsH||346},60%,52%)`);
          gr.addColorStop(1,`hsl(${theme.obsH||346},60%,32%)`);
          ctx.fillStyle=gr;
          ctx.shadowColor=`hsl(${theme.obsH||346},70%,50%)`; ctx.shadowBlur=8;
        } else {
          ctx.fillStyle=`hsl(${theme.obsH||346},52%,42%)`;
        }
        ctx.beginPath(); ctx.roundRect(rx,ry,ow,oh,6); ctx.fill();
        ctx.shadowBlur=0;
        ctx.globalAlpha=0.22; ctx.fillStyle="#fff";
        ctx.fillRect(rx+4,ry+3,ow-8,2.5);
        ctx.globalAlpha=1;
      }
    } // end for obstacles

    // Particles
    g.particles=g.particles.filter(p=>p.life>0);
    for (const p of g.particles) {
      ctx.globalAlpha=p.life*0.72; ctx.fillStyle=p.col;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.sz*p.life,0,Math.PI*2); ctx.fill();
      if(g.phase!=="paused"){p.x+=p.vx;p.y+=p.vy;p.vy+=0.13;} p.life-=0.032;
    }
    ctx.globalAlpha=1;

    // Player — only draw when actually playing/dead/paused, NOT during intro
    // During "intro" phase, drawIntro() handles the skin exclusively
    const px=g.playerX, py=PY+(g.phase==="playing"?Math.sin(g.bobPhase)*2.2:0);

    // ── High-flow ambient glow + adrenaline burst glow ─────────
    const fl = g.flow||0;
    const sm = (g.speedMultiplier||1) - 1;   // 0→0.12 during boost
    if (g.phase==="playing" && (fl > 0.45 || sm > 0.01) && Q===1) {
      const flowA = Math.max((fl - 0.45) / 0.55, 0);
      const glowR = PS * (0.9 + (flowA + sm*4) * 0.8);
      const glowAlpha = Math.min(255, Math.round(flowA*48 + sm*320));
      const hexA = glowAlpha.toString(16).padStart(2,"0");
      const gr2 = ctx.createRadialGradient(px, py, 0, px, py, glowR);
      gr2.addColorStop(0, `${theme.glow}${hexA}`);
      gr2.addColorStop(1, "transparent");
      ctx.fillStyle = gr2;
      ctx.beginPath(); ctx.arc(px, py, glowR, 0, Math.PI*2); ctx.fill();
    }

    // Adrenaline edge flash — diagonal gradient, fades over boost duration
    if(sm > 0.005 && g.phase==="playing" && Q===1) {
      const edgeA = sm * 1.5;   // sm=0.12 → edgeA=0.18 max
      const eg = ctx.createLinearGradient(0,0,CW,CH);
      eg.addColorStop(0,   `${theme.glow}${Math.min(255,Math.round(edgeA*255)).toString(16).padStart(2,"0")}`);
      eg.addColorStop(0.5, "transparent");
      eg.addColorStop(1,   `${theme.accent||theme.glow}${Math.min(255,Math.round(edgeA*180)).toString(16).padStart(2,"0")}`);
      ctx.fillStyle = eg; ctx.fillRect(0,0,CW,CH);
    }
    if (g.phase==="playing" || g.phase==="dead" || g.phase==="paused") {
      // Validate ownership before drawing trail — prevents unowned cosmetics flashing
      const ownedTrails = saveRef.current.ownedTrails||["none"];
      const safeTrail   = ownedTrails.includes(saveRef.current.trail) ? saveRef.current.trail : "none";
      const ownedSkins  = saveRef.current.owned||["classic"];
      const safeSkin    = ownedSkins.includes(saveRef.current.equipped) ? saveRef.current.equipped : "classic";
      const safeSkinObj = SKINS.find(s=>s.id===safeSkin)||SKINS[0];

      // Only draw trail when skin is actually visible (not blink-hidden during invincibility)
      const skinVisible = !(g.invincTimer > 0 && Math.floor(g.frame/4)%2===0);
      if (Q===1 && g.phase==="playing" && skinVisible && g.frame > 2) {
        drawTrail._pts = g.trailPts || null;   // pass real history, not skin geometry
        drawTrail(ctx,safeTrail,px,py,g.prevPlayerX,g.frame,g.particles,theme);
      }

      // Always draw with clean scale=1 tilt=0 during paused/dead to avoid distortion
      const drawSx   = g.phase==="playing" ? g.scaleX : 1;
      const drawSy   = g.phase==="playing" ? g.scaleY : 1;
      const drawTilt = g.phase==="playing" ? g.tiltAngle : 0;
      safeSkinObj.draw(ctx,px,py,drawSx,drawSy,drawTilt,g.frame,g.phase==="dead",g.invincTimer>0);
    }

    // HUD
    ctx.font="900 24px 'Orbitron',sans-serif"; ctx.fillStyle="#e2e4f0"; ctx.textAlign="center";
    ctx.fillText(Math.floor(g.score),CW/2,36);
    ctx.font="600 10px 'Rajdhani',sans-serif"; ctx.fillStyle="#c8a840"; ctx.textAlign="right";
    ctx.fillText(`💰${g.sessionCoins}`,CW-8,52);  // moved down — no longer overlaps pause btn
    if (g.doubleScore) { ctx.fillStyle=theme.accent||"#7df0d4"; ctx.font="600 9px 'Rajdhani',sans-serif"; ctx.textAlign="center"; ctx.fillText("× 2",CW/2,52); }

    // Flow state label — appears in canvas at high flow
    if ((g.flow||0) > 0.75 && g.phase==="playing") {
      const fp = (g.flow-0.75)/0.25;  // 0→1
      const fa = 0.5 + Math.sin(g.frame*0.12)*0.35;
      ctx.globalAlpha = fa * fp;
      ctx.font=`900 8px 'Orbitron',sans-serif`;
      ctx.fillStyle = theme.glow;
      ctx.textAlign = "center";
      ctx.fillText("FLOW STATE", CW/2, 55);
      ctx.globalAlpha = 1;
    }

    // Checkpoint indicator — dots showing remaining respawns
    if (g.checkpointActivated && g.checkpointLives >= 0 && g.checkpointIndex >= 0) {
      const cp    = CHECKPOINT_TABLE[g.checkpointIndex];
      const dotCount = cp.lives;          // max dots for this tier
      const dotCol   = cp.color;
      const pulse = 0.55 + Math.sin(g.frame*0.08)*0.22;
      ctx.font="600 8px 'Rajdhani',sans-serif";
      const hexCol = dotCol;
      // Parse hex to rgba for pulse
      ctx.fillStyle = hexCol + Math.round(pulse*255).toString(16).padStart(2,"0").slice(0,2);
      ctx.fillStyle = dotCol;
      ctx.globalAlpha = pulse;
      ctx.textAlign="left";
      ctx.fillText("✦", 8, 50);
      ctx.globalAlpha = 1;
      for(let i=0;i<dotCount;i++){
        ctx.fillStyle=i<g.checkpointLives?dotCol:"rgba(255,255,255,0.10)";
        ctx.beginPath();ctx.arc(20+i*10,46,3.2,0,Math.PI*2);ctx.fill();
      }
    }

    // Drag guide
    if(g.phase==="playing"&&dragging.current) {
      ctx.strokeStyle="rgba(180,190,220,0.09)"; ctx.lineWidth=1; ctx.setLineDash([3,8]);
      ctx.beginPath(); ctx.moveTo(g.targetX,PY+PS/2+5); ctx.lineTo(g.targetX,CH-22); ctx.stroke(); ctx.setLineDash([]);
    }

    // Speed bar
    const fill=Math.min(1,(g.speed-3.5)/7.5);
    ctx.fillStyle="rgba(255,255,255,0.025)"; ctx.beginPath(); ctx.roundRect(6,CH-5,CW-12,2,1); ctx.fill();
    const sbg=ctx.createLinearGradient(6,0,CW-12,0);
    sbg.addColorStop(0,theme.glow||"#7df0d4"); sbg.addColorStop(0.6,"#e6be53"); sbg.addColorStop(1,"#e65366");
    ctx.fillStyle=sbg; ctx.beginPath(); ctx.roundRect(6,CH-5,(CW-12)*fill,2,1); ctx.fill();

    ctx.restore();
  }

  // ── TICK ─────────────────────────────────────────────────────
  function tick(ts_arg) {
    const ts = ts_arg === undefined ? 0 : ts_arg;
    const g=gsRef.current;

    // ── INTRO PHASE: skin rises from below canvas ──────────────
    if (g && g.phase==="intro") {
      g.frame++;

      // Ease introY from CH+120 up to PY (easeOutExpo feel)
      const dist = g.introY - PY;
      g.introY -= dist * 0.10;               // lerp toward PY

      // Fade the dark overlay out (0 → 1 means overlay fades from opaque to transparent)
      g.introAlpha = Math.max(0, g.introAlpha + (0 - g.introAlpha) * 0.07 - 0.008);

      // Once close enough to resting position, switch to playing
      if (Math.abs(g.introY - PY) < 1.2) {
        g.introY = PY;
        // ── Full render state reset before first playing frame ──
        g.scaleX = 1; g.scaleY = 1; g.tiltAngle = 0;
        g.prevPlayerX = g.playerX;   // zero velocity on frame 1
        g.trailPts    = [];           // no trail history — clean start
        drawTrail._pts = null;        // null the module-level cache immediately
        g.particles   = [];           // no leftover intro particles
        g.nearMissFlash = 0;
        g.nearMissBurst = 0;
        g.nearMissVig   = 0;
        g.hitFlash      = 0;
        g.shakeFrames   = 0;
        g.zoomPulse     = 0;
        g.boostTimer    = 0;
        g.speedMultiplier = 1;
        g.flow          = 0;
        g.phase = "playing";
      }

      drawIntro(g, qualRef.current);
      rafRef.current = requestAnimationFrame(tick);
      return;
    }

    if (!g||g.phase!=="playing") { draw(); return; }

    // FPS-based quality
    if (lastTsRef.current>0) {
      const fps=1000/Math.max(1,ts-lastTsRef.current);
      fpsRef.current=fpsRef.current*0.9+fps*0.1;
      if(fpsRef.current<40&&qualRef.current===1)   qualRef.current=0.5;
      if(fpsRef.current>55&&qualRef.current===0.5)  qualRef.current=1;
    }
    lastTsRef.current=ts;
    const Q=qualRef.current;

    // Slow motion
    let dt=g.timeScale;
    if (g.slowMo) {
      g.slowMoTimer--;
      if(g.slowMoTimer>40)     dt=0.25+0.75*Math.max(0,(g.slowMoTimer-40)/20);
      else if(g.slowMoTimer>0) dt=0.25+0.75*(1-g.slowMoTimer/40);
      else                     { g.slowMo=false; g.timeScale=1; dt=1; }
      g.timeScale=dt;
    }

    g.frame++;
    const multi=g.doubleScore?2:1;
    g.score    +=0.06*g.speed*dt*multi;
    g.bobPhase +=0.09*dt;
    if(g.doubleScore)   { g.doubleScoreTimer-=dt; if(g.doubleScoreTimer<=0) g.doubleScore=false; }
    if(g.invincTimer>0) { g.invincTimer-=dt; if(g.invincTimer<0) g.invincTimer=0; }

    // ── Smooth continuous difficulty curve ───────────────────────
    // All parameters are continuous functions of score — no hard steps.
    // Band targets (linear interpolation between them):
    //   score  0    → easy:        speed 3.5, interval 85, wallCD 110
    //   score  1000 → medium:      speed 5.0, interval 70, wallCD  85
    //   score  2000 → med-hard:    speed 6.2, interval 58, wallCD  68
    //   score  3000 → soft hard:   speed 7.5, interval 48, wallCD  54
    //   score  4000 → hard:        speed 8.8, interval 40, wallCD  44
    //   score  5000 → elite (cap): speed 10,  interval 34, wallCD  36

    const sc = g.score;
    function bandT(lo,hi){ return Math.max(0,Math.min(1,(sc-lo)/(hi-lo))); }
    function lerp(a,b,t){ return a+(b-a)*t; }

    // Difficulty bands — faster ramp, hard by 3000, elite at 5000+
    //   score    0 → easy:      speed 4.0, interval 80, wallCD 100
    //   score 1000 → medium:    speed 6.0, interval 62, wallCD  78
    //   score 2000 → medium:    speed 7.4, interval 52, wallCD  62
    //   score 3000 → hard:      speed 8.8, interval 42, wallCD  50
    //   score 5000 → hard+:     speed 10,  interval 32, wallCD  38
    let targetSpeed, targetInterval, targetWallCD;
   if (sc < 250) {
  const t = bandT(0,250);
  targetSpeed = lerp(6,10,t);
  targetInterval = lerp(70,45,t);
  targetWallCD = lerp(55,30,t);
}
else if (sc < 700) {
  const t = bandT(250,700);
  targetSpeed = lerp(10,18,t);
  targetInterval = lerp(45,24,t);
  targetWallCD = lerp(30,16,t);
}
else if (sc < 1500) {
  const t = bandT(700,1500);
  targetSpeed = lerp(18,30,t);
  targetInterval = lerp(24,12,t);
  targetWallCD = lerp(16,8,t);
}
else {
  const t = bandT(1500,4000);
  targetSpeed = lerp(30,50,t);
  targetInterval = lerp(12,5,t);
  targetWallCD = lerp(8,3,t);
}
    // Apply run personality multipliers on top
    const runSpd = g.run?.spd||1;
    const runSpawn = g.run?.spawn||1;
    targetSpeed    = Math.min(10, targetSpeed * runSpd);
    targetInterval = Math.max(30, Math.round(targetInterval * runSpawn));
    targetWallCD   = Math.round(targetWallCD);

    // Smoothly lerp actual speed toward target (prevents instant speed jumps)
    g.speed = Math.min(10, g.speed + (targetSpeed - g.speed) * 0.008 * dt);

    // Speed level is now just used for visual effects (speed lines)
    const newLv = Math.floor(sc/30)+1;  // tick speed-line effect less often
    if (newLv > g.speedLevel) {
      g.speedLevel = newLv;
      if(g.speedLevel%3===0) spawnLines(g.speedLines,g.speedLevel); // every 600 score
      snd("speedUp");
    }

    // Spawn interval uses continuous target
    const interval = Math.max(30, targetInterval);
    g.spawnTimer += dt;
    // ── Progressive checkpoint activations ───────────────────────
    {
      const nextIdx = (g.checkpointIndex ?? -1) + 1;
      if (nextIdx < CHECKPOINT_TABLE.length) {
        const cp = CHECKPOINT_TABLE[nextIdx];
        if (g.score >= cp.score) {
          g.checkpointIndex     = nextIdx;
          g.checkpointScore     = cp.score;
          g.checkpointLives     = cp.lives;
          g.checkpointActivated = true;
          // Coin reward (if any) — persisted immediately
          if (cp.reward > 0) {
            g.sessionCoins += cp.reward;
            const sr = saveRef.current;
            sr.coins = (sr.coins||0) + cp.reward;
            persist(sr);
          }
          // Cinematic burst
          spawnRing(g.particles, laneX(1), PY, cp.color, cp.reward>0 ? 28 : 18);
          if (cp.reward > 0) {
            for(let i=0;i<10;i++) spawnP(g.particles,
              laneX(1)+(Math.random()-0.5)*40, PY-Math.random()*20,
              cp.color, 1.2, 2.2+Math.random()*1.2);
          }
          g.zoomPulse    = 0.9;
          g.shakeFrames  = cp.reward > 0 ? 18 : 10;
          g.shakeMag     = cp.reward > 0 ? 8  : 5;
          g.nearMissFlash= cp.reward > 0 ? 24 : 14;
          snd("checkpoint");
          const rewardText = cp.reward > 0 ? `  +${cp.reward} 💰` : "";
          showNotif(`✦ ${cp.label}${rewardText}`, cp.color);
        }
      }
    }

    const gamePhase = g.score<0 ? 1 : g.score<2500 ? 2 : 3;
    if (gamePhase !== g.gamePhase) {
      g.gamePhase = gamePhase;
      if (saveRef.current.musicEnabled) {
        if (gamePhase===2) sfx().goIntense();
        if (gamePhase===3) sfx().goMastery();
      }
    }

    // Player movement — smooth drag with gentle squash-stretch
    g.prevPlayerX=g.playerX;
    g.playerX+=(g.targetX-g.playerX)*(0.22*dt);
    const vel=g.playerX-g.prevPlayerX;
    g.tiltAngle+=(vel*2.5-g.tiltAngle)*0.16;
    g.scaleX=1-Math.abs(vel)*0.025;
    g.scaleY=1+Math.abs(vel)*0.025;

    // Update trail history — real positions, independent of skin rendering
    trailPush(g);

    // Flow meter — decays over time, boosted by near-misses
    g.flow = Math.max(0, (g.flow||0) - 0.0012*dt);
    if(g.flow!==undefined) setFlowMeter(g.flow);

    // ── Adrenaline boost timer ──────────────────────────────────
    if(g.boostTimer > 0) {
      g.boostTimer = Math.max(0, g.boostTimer - dt);
      // Smooth ease-out multiplier: 1.12 at peak → 1.0 when timer hits 0
      const t = g.boostTimer / 32;           // 1.0→0 over 32 frames
      g.speedMultiplier = 1 + 0.12 * t;      // 1.12 → 1.0
    } else {
      g.speedMultiplier = 1;
    }

    // Spawn — interval already computed above as targetInterval
    const run = g.run || RUN_TYPES[0];
    if (g.spawnTimer>=interval) {
      g.spawnTimer=0;
      const lv = g.speedLevel + (run.wave||0)*4;
      const pat = pickPattern(Math.max(1,Math.min(15,lv)), g.patternStep++, gamePhase, g);
      // Wall cooldown from continuous curve (already accounts for score band)
      if (pat.isWall) {
        g.wallCooldown = targetWallCD;
      }
      let delay=0;
      for (const lane of pat.lanes) {
        g.pending.push({lane, delay, mover: pat.mover&&delay===0});
        delay+=4;
      }
      for (const s of pat.smalls) {
        g.pending.push({lane: s.lane, delay: delay+6, small:true, dir: s.dir});
      }
      // Extra obstacle types (tall, spinner)
      for (const e of (pat.extras||[])) {
        g.pending.push({lane: e.lane, delay: delay+10, tall: e.tall||false, spinner: e.spinner||false});
      }
    }
    // Flush pending
    g.pending=g.pending.map(p=>({...p,_wait:(p._wait||0)+dt}));
    const toSpawn=g.pending.filter(p=>p._wait>=(p.delay||0));
    toSpawn.forEach(p=>{
      if      (p.small)   g.obstacles.push(makeSmall(p.lane, p.dir||"down"));
      else if (p.mover)   g.obstacles.push(makeMover());
      else if (p.tall)    g.obstacles.push(makeTall(p.lane));
      else if (p.spinner) g.obstacles.push(makeSpinner(p.lane));
      else                g.obstacles.push(makeObs(p.lane));
    });
    g.pending=g.pending.filter(p=>p._wait<(p.delay||0));

    // Spawn coins — boosted by run.coin personality
    g.coinTimer+=dt;
    const coinInterval = Math.max(38, Math.round((122-g.speedLevel*7) / (run.coin||1)));
    if (g.coinTimer>=coinInterval) {
      g.coinTimer=0;
      const lane=Math.floor(Math.random()*LANES);
      g.coins.push({x:laneX(lane),y:-CR-10,phase:Math.random()*Math.PI*2,isBox:Math.random()<0.11});
    }

    // Move obstacles — normal/mover go down, small cubes go in their dir
    for(const o of g.obstacles) {
      // Mover: update x via sine (tick loop, not draw, so collision is accurate)
      if (o.type==="mover") {
        // Advance patrol progress, bounce at 0 and 1
        o.patrolT += o.patrolDir * o.patrolSpeed * dt;
        if (o.patrolT >= 1) { o.patrolT = 1; o.patrolDir = -1; }
        if (o.patrolT <= 0) { o.patrolT = 0; o.patrolDir =  1; }
        // Smoothstep easing: slow down at lane edges, fast in the middle
        const eased = smoothstep(o.patrolT);
        o.x = laneX(o.laneA) + eased * (laneX(o.laneB) - laneX(o.laneA));
        o.driftPhase = o.patrolT * Math.PI * 2; // keep legacy field for arrow draw
        o.y += g.speed * g.speedMultiplier * dt;
        continue;
      }
      if (o.type==="small" && o.dir==="up") {
        o.y -= g.speed * g.speedMultiplier * dt * 1.1;
      } else {
        o.y += g.speed * g.speedMultiplier * dt;
      }
      // Spinner: update rotation each tick
      if (o.type==="spinner") o.rot += o.rotSpeed * dt;
    }
    const beforeCount = g.obstacles.length;
    g.obstacles=g.obstacles.filter(o=>{
      if (o.type==="small"&&o.dir==="up") return o.y>-40;
      const h = o.h||OH;
      return o.y < CH + h + 10;
    });
    // Count obstacles that safely passed (filtered out = dodged)
    g.obstaclesDodged=(g.obstaclesDodged||0)+(beforeCount-g.obstacles.length);
    for(const c of g.coins) c.y += g.speed * g.speedMultiplier * 0.88 * dt;
    g.coins=g.coins.filter(c=>c.y<CH+20);

    // ── Collision positions ───────────────────────────────────
    // Visual position stays smooth (g.playerX interpolated)
    // Collision uses nearest lane center — closes the dead-zone exploit
    const px  = g.playerX;   // visual only
    const py  = PY;

    // Snap to nearest lane for collision
    const nearestLane = Math.max(0, Math.min(LANES-1, Math.round((g.playerX - LW/2) / LW)));
    const cpx = laneX(nearestLane);  // collision X — always a real lane center

    // Blend: if player is very close to a lane center use exact visual,
    // otherwise pull toward snapped. This prevents false hits on mid-transit
    // while still closing the gap exploit.
    const distToSnap = Math.abs(g.playerX - cpx);
    const snapBlend  = Math.min(1, distToSnap / (LW * 0.35)); // 0=at center, 1=between lanes
    const collX      = g.playerX * (1 - snapBlend) + cpx * snapBlend;

    // Coins use visual position (generous, feels fair)
    g.coins=g.coins.filter(c=>{
      if(Math.abs(c.x-px)<CR+PS/2+6&&Math.abs(c.y-py)<CR+PS/2+6){
        if(c.isBox){ g.sessionCoins+=5; snd("coin"); spawnRing(g.particles,c.x,c.y,"#e6be53",10); }
        else       { g.sessionCoins+=1; g.score+=1;  snd("coin"); spawnRing(g.particles,c.x,c.y,"#e6be53",5);  }
        return false;
      }
      return true;
    });

    // ── TWO-ZONE COLLISION MODEL ──────────────────────────────
    // Zone A (INNER): real hit → death/damage
    // Zone B (OUTER): near-miss zone → cinematic feedback, no damage
    //
    // Tick down near-miss cooldown (prevents rapid double-triggering)
    if(g.nearMissCooldown > 0) g.nearMissCooldown -= dt;
    // Tick down wall cooldown (prevents back-to-back wall/cross patterns)
    if(g.wallCooldown > 0) g.wallCooldown -= dt;

    // Smooth timeScale recovery via game loop — no setTimeout needed
    if(g.timeScale < 1) {
      g.timeScale = Math.min(1, g.timeScale + 0.032 * dt);
    }

    const NEAR_EXT = 38; // px beyond collision edge = near-miss zone width

    for (const obs of g.obstacles) {
      // ── Per-type hitbox dimensions ────────────────────────────
      let oHx, oHy, isCircle=false, circR=0;

      if (obs.type==="small") {
        // Small cube: ultra-precise hitbox — smaller than coin pickup radius
        // Coin CR=10px, small cube cHalf=2.2px — requires exact center contact
        oHx = obs.cHalf || 2.2;
        oHy = obs.cHalf || 2.2;
      } else if (obs.type==="spinner") {
        // Spinner: circular hitbox (fairest for rotating object — no invisible corners)
        isCircle = true;
        circR = obs.circR || (obs.w * 0.38);
      } else if (obs.type==="tall") {
        // Wide horizontal bar: full width, short height
        oHx = (obs.w || OW*1.6) * 0.46;
        oHy = (obs.h || OH*0.55) * 0.50;
      } else {
        // Normal, mover: standard AABB
        const ow = obs.w || OW;
        const oh = obs.h || OH;
        oHx = ow * 0.46;
        oHy = oh * 0.46;
      }

      const pH  = PS * 0.46;   // player half-extent
      const dx  = Math.abs(obs.x - collX);
      const dy  = Math.abs(obs.y - py);

      // ── SPINNER: circular collision ───────────────────────────
      if (isCircle) {
        const dist = Math.sqrt((obs.x - collX)**2 + (obs.y - py)**2);
        const innerEdge = circR + pH;
        const outerEdge = innerEdge + NEAR_EXT;

        if (dist >= outerEdge + 8) continue; // far away — skip

        // Zone A: real hit
        if (dist < innerEdge) {
          if(g.invincTimer>0) continue;
          g.lives--; setHearts(g.lives);
          if(g.lives>0){
            g.invincTimer=65; g.shakeFrames=10; g.shakeMag=7; g.hitFlash=7;
            spawnRing(g.particles,px,py,"#e65366",8); snd("hurt"); vibrate(); continue;
          }
          if(g.checkpointLives>0&&g.checkpointActivated){
            g.checkpointLives--;
            const livesLeft=g.checkpointLives;
            g.score=g.checkpointScore; g.speedLevel=Math.floor(g.checkpointScore/80)+1;
          g.speed = Math.min(
  80,
  12 + (g.speedLevel - 1) * 3.5
);
            g.lives=1; g.invincTimer=120;
            g.obstacles=[]; g.pending=[]; g.coins=[]; g.particles=[];
            g.spawnTimer=0; g.coinTimer=0; g.shakeFrames=20; g.shakeMag=10;
            g.hitFlash=10; g.timeScale=1; g.slowMo=false; g.trailPts=[];
            setHearts(1);
            spawnRing(g.particles,laneX(1),PY,"#ffb932",16);
            snd("hurt"); vibrate();
            showNotif(livesLeft>0?`RESPAWN — ${livesLeft} CHANCE LEFT`:"LAST CHANCE",
                      livesLeft>0?"#ffb932":"#e65366");
            continue;
          }
          g.phase="dead"; g.slowMo=true; g.slowMoTimer=62; g.timeScale=0.2;
          g.shakeFrames=24; g.shakeMag=15; g.hitFlash=11; dragging.current=false;
          spawnRing(g.particles,px,py,"#e2e4f0",18);
          spawnP(g.particles,px,py,"#e2e4f0",14,5);
          spawnP(g.particles,obs.x,obs.y,"#e65366",12,4);
          snd("death"); sfx().startSlowMo(); vibrate();
          if(saveRef.current.musicEnabled) sfx().stopMusic();
          const s2=saveRef.current;
          s2.coins+=g.sessionCoins; s2.totalCoins=(s2.totalCoins||0)+g.sessionCoins;
          s2.totalGames=(s2.totalGames||0)+1; s2.best=Math.max(s2.best||0,Math.floor(g.score));
          s2.totalNearMisses=(s2.totalNearMisses||0)+(g.nearMisses||0);
          s2.totalObstacles=(s2.totalObstacles||0)+(g.obstaclesDodged||0);
          s2.totalPlaySecs=(s2.totalPlaySecs||0)+Math.round((g.frame||0)/60);
          persist(s2);
          setTimeout(()=>setScreen("dead"),950); break;
        }

        // Zone B: near-miss (circular)
        if (!obs.nearMissed && g.nearMissCooldown<=0 && dist>=innerEdge && dist<outerEdge) {
          obs.nearMissed=true; g.nearMissCooldown=40; //g.nearMisses++; g.score+=5;
          g.boostTimer=32;
          g.flow=Math.min(1,(g.flow||0)+0.22); setFlowMeter(g.flow);
          g.sessionCoins+=g.flow>0.8?3:g.flow>0.5?2:1;
          const fl=g.flow;
          g.nearMissFlash=Math.round(28+fl*14); g.nearMissBurst=Math.min(1.5,1.0+fl*0.5);
          g.nearMissVig=Math.min(1.0,0.7+fl*0.3); g.shakeFrames=Math.round(14+fl*8);
          g.shakeMag=Math.round(9+fl*7); g.zoomPulse=Math.min(0.92,0.85+fl*0.07);
          g.timeScale=0.45;
          const nmAccent=getTheme().accent||"#e6be53";
          spawnRing(g.particles,px,py,nmAccent,Math.round(16+fl*8));
          if(saveRef.current.vibrationEnabled&&navigator.vibrate) navigator.vibrate([60,20,45,15,25]);
          //snd("nearMiss");
          if(fl>0.75&&saveRef.current.musicEnabled) sfx().setVolume(0.88+fl*0.18);
        }
        continue; // spinner handled — skip AABB below
      }

      // ── AABB collision for all non-spinner types ───────────────
      const innerEdge = oHx + pH;
      const outerEdge = innerEdge + NEAR_EXT;

      // Must be in vertical proximity to matter at all
      if (dy >= oHy + pH + NEAR_EXT + 8) continue;

      // ── ZONE A: Real collision → damage ──────────────────────
      if (dx < innerEdge && dy < oHy + pH) {
        if(g.invincTimer>0) continue;
        g.lives--; setHearts(g.lives);
        if(g.lives>0) {
          g.invincTimer=65; g.shakeFrames=10; g.shakeMag=7; g.hitFlash=7;
          spawnRing(g.particles,px,py,"#e65366",8); snd("hurt"); vibrate(); continue;
        }
        // Checkpoint respawn
        // Checkpoint respawn — works at any active checkpoint level
        if (g.checkpointLives > 0 && g.checkpointActivated) {
          g.checkpointLives--;
          const livesLeft = g.checkpointLives;
          g.score=g.checkpointScore; g.speedLevel=Math.floor(g.checkpointScore/80)+1;
          g.speed = Math.min(
  80,
  12 + (g.speedLevel - 1) * 3.5
);
          g.lives=1; g.invincTimer=120;
          g.obstacles=[]; g.pending=[]; g.coins=[]; g.particles=[];
          g.spawnTimer=0; g.coinTimer=0; g.shakeFrames=20; g.shakeMag=10;
          g.hitFlash=10; g.timeScale=1; g.slowMo=false; g.trailPts=[];
          setHearts(1);
          spawnRing(g.particles,laneX(1),PY,"#ffb932",16);
          snd("hurt"); vibrate();
          showNotif(livesLeft>0?`RESPAWN — ${livesLeft} CHANCE LEFT`:"LAST CHANCE",
                    livesLeft>0?"#ffb932":"#e65366");
          continue;
        }
        // Real death
        g.phase="dead"; g.slowMo=true; g.slowMoTimer=62; g.timeScale=0.2;
        g.shakeFrames=24; g.shakeMag=15; g.hitFlash=11; dragging.current=false;
        spawnRing(g.particles,px,py,"#e2e4f0",18);
        spawnP(g.particles,px,py,"#e2e4f0",14,5);
        spawnP(g.particles,obs.x,obs.y,"#e65366",12,4);
        snd("death"); sfx().startSlowMo(); vibrate();
        if(saveRef.current.musicEnabled) sfx().stopMusic();
        const s=saveRef.current;
        s.coins+=g.sessionCoins; s.totalCoins=(s.totalCoins||0)+g.sessionCoins;
        s.totalGames=(s.totalGames||0)+1; s.best=Math.max(s.best||0,Math.floor(g.score));
        s.totalNearMisses=(s.totalNearMisses||0)+(g.nearMisses||0);
        s.totalObstacles=(s.totalObstacles||0)+(g.obstaclesDodged||0);
        s.totalPlaySecs=(s.totalPlaySecs||0)+Math.round((g.frame||0)/60);
        persist(s);
        setTimeout(()=>setScreen("dead"),950); break;
      }

      // ── ZONE B: Near-miss ─────────────────────────────────────
      if (!obs.nearMissed
          && g.nearMissCooldown <= 0
          && dx >= innerEdge
          && dx < outerEdge
          && dy < oHy + pH + 22
          && obs.type !== "tall") {  // no near-miss effects for horizontal blocks

        obs.nearMissed = true;
        g.nearMissCooldown = 40;
        //g.nearMisses++;
        g.score += 5;

        // ── Adrenaline boost — 32 frames (~0.53s at 60fps) ────
        g.boostTimer = 32;

        // Flow boost
        g.flow = Math.min(1, (g.flow||0) + 0.22);
        setFlowMeter(g.flow);
        g.sessionCoins += g.flow > 0.8 ? 3 : g.flow > 0.5 ? 2 : 1;

        // All feedback scales with current flow level
        const fl = g.flow;
        g.nearMissFlash = Math.round(28 + fl * 14);
        g.nearMissBurst = Math.min(1.5, 1.0 + fl * 0.5);
        g.nearMissVig   = Math.min(1.0, 0.7 + fl * 0.3);
        g.shakeFrames   = Math.round(14 + fl * 8);
        g.shakeMag      = Math.round(9  + fl * 7);
        g.zoomPulse     = Math.min(0.92, 0.85 + fl * 0.07);

        // Slow motion — recovered by the loop above, not a setTimeout
        g.timeScale = 0.45;

        // Particles
        const nmAccent = getTheme().accent || "#e6be53";
        spawnRing(g.particles, px, py, nmAccent, Math.round(16 + fl * 8));
        const streakDir = obs.x > px ? 1 : -1;
        for(let i=0;i<5;i++) spawnP(g.particles,
          px + streakDir*(PS*0.5 + i*4),
          py + (Math.random()-0.5)*12,
          nmAccent, 1, 1.6 + fl * 0.6);

        // Haptics — triple pulse
        if(saveRef.current.vibrationEnabled && navigator.vibrate)
          navigator.vibrate([60, 20, 45, 15, 25]);

        // Audio
        //snd("nearMiss");
        if(fl > 0.75 && saveRef.current.musicEnabled)
          sfx().setVolume(0.88 + fl * 0.18);
      }
    }
    // Particle cap
    const cap=Q===1?120:50;
    if(g.particles.length>cap) g.particles.splice(0,g.particles.length-cap);

    draw(Q);
    rafRef.current=requestAnimationFrame(tick);
  }

  // ── Input ────────────────────────────────────────────────────
  function getX(e) {
    const rect=canvasRef.current?.getBoundingClientRect(); if(!rect) return CW/2;
    const cx=e.touches?e.touches[0].clientX:e.clientX;
    return Math.max(PS/2,Math.min(CW-PS/2,(cx-rect.left)*(CW/rect.width)));
  }
  const onDown=e=>{ if(gsRef.current?.phase==="playing"){dragging.current=true;gsRef.current.targetX=getX(e);snd("tap");} };
  const onMove=e=>{ if(dragging.current&&gsRef.current?.phase==="playing") gsRef.current.targetX=getX(e); };
  const onUp=()=>{
    dragging.current=false;
    // On release, snap targetX to nearest lane center — closes the hold-between-lanes exploit
    const g=gsRef.current;
    if(g&&g.phase==="playing"){
      const nearest=Math.max(0,Math.min(LANES-1,Math.round((g.targetX-LW/2)/LW)));
      g.targetX=laneX(nearest);
    }
  };

  function startGame() {
    if(rafRef.current) cancelAnimationFrame(rafRef.current);
    starsRef.current=makeStars(); lastTsRef.current=0;
    drawTrail._pts = null;          // clear stale trail cache from previous run
    gsRef.current=freshState();     // phase="intro", introY=CH+120
    setHearts(3); setFlowMeter(0);
    setScreen("playing");
    setFadeIn(false);
    if(saveRef.current.musicEnabled){sfx().startMusic();}
    rafRef.current=requestAnimationFrame(tick);
  }

  function buyOrEquip(type,item) {
    const s=saveRef.current;
    const ok=type==="skin"?"owned":type==="theme"?"ownedThemes":"ownedTrails";
    const ek=type==="skin"?"equipped":type==="theme"?"theme":"trail";
    if(s[ok]?.includes(item.id)){ s[ek]=item.id; persist(s); showNotif(`Equipped ${item.name}!`); }
    else if(s.coins>=item.price){ s.coins-=item.price; s[ok]=[...(s[ok]||[]),item.id]; s[ek]=item.id; persist(s); showNotif(`Unlocked ${item.name}!`); }
    else showNotif("Not enough coins 💸","#e65366");
  }
  function toggleMusic(){ const s=saveRef.current; s.musicEnabled=!s.musicEnabled; if(!s.musicEnabled)sfx().stopMusic();else if(gsRef.current?.phase==="playing")sfx().startMusic(); persist(s); }
  function toggleSfx()  { const s=saveRef.current; s.sfxEnabled=!s.sfxEnabled; sfxOnRef.current=s.sfxEnabled; persist(s); }
  function toggleVib()  { const s=saveRef.current; s.vibrationEnabled=!s.vibrationEnabled; persist(s); }

  useEffect(() => {
    const onKey=e=>{
      if((e.code==="Space"||e.code==="Enter")&&(screen==="main"||screen==="dead")){e.preventDefault();startGame();return;}
      if((e.code==="Escape"||e.code==="KeyP")&&screen==="playing"){e.preventDefault();pauseGame();return;}
      if((e.code==="Escape"||e.code==="KeyP")&&screen==="paused"){e.preventDefault();resumeGame();return;}
      const g=gsRef.current; if(!g||g.phase!=="playing") return;
      const cl=Math.round((g.targetX-LW/2)/LW);
      if(e.code==="ArrowLeft"||e.code==="KeyA"){e.preventDefault();g.targetX=laneX(Math.max(0,cl-1));snd("tap");}
      if(e.code==="ArrowRight"||e.code==="KeyD"){e.preventDefault();g.targetX=laneX(Math.min(LANES-1,cl+1));snd("tap");}
    };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  },[screen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    gsRef.current={...freshState(),phase:"start"};
    return ()=>{ if(rafRef.current) cancelAnimationFrame(rafRef.current); if(audioRef.current) audioRef.current.stopMusic?.(); };
  },[]); // eslint-disable-line react-hooks/exhaustive-deps

  const sv=saveData||DEF;
  const F={fontFamily:"'Orbitron',sans-serif"};
  const R={fontFamily:"'Rajdhani',sans-serif"};
  const theme=THEMES.find(t=>t.id===sv.theme)||THEMES[0];

  return (
    <div onMouseMove={onMouseMove} style={{minHeight:"100vh",background:"#07080e",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",userSelect:"none",touchAction:"none"}}>

      {notif&&(
        <div style={{position:"fixed",top:18,left:"50%",transform:"translateX(-50%)",
          background:"rgba(10,11,20,0.96)",
          border:`1px solid ${notif.c}22`,
          boxShadow:`0 0 24px ${notif.c}18, inset 0 0 0 1px ${notif.c}18`,
          color:notif.c,padding:"11px 28px",borderRadius:32,fontSize:11,fontWeight:900,
          fontFamily:"'Orbitron',sans-serif",zIndex:9999,whiteSpace:"nowrap",
          backdropFilter:"blur(20px)",
          animation:"notifIn 0.32s cubic-bezier(0.22,1,0.36,1) both",
          letterSpacing:2}}>
          {notif.t}
        </div>
      )}
      <style>{`
        @keyframes notifIn    { from{opacity:0;transform:translateX(-50%) translateY(-8px) scale(0.96)} to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)} }
        @keyframes fadeUp     { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes cardIn     { from{opacity:0;transform:translateY(8px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes shimmer    { 0%,100%{opacity:0.4} 50%{opacity:0.9} }
        @keyframes tabSlide   { from{opacity:0;transform:translateX(8px)} to{opacity:1;transform:translateX(0)} }
        @keyframes glowPulse  { 0%,100%{opacity:0.35;transform:scale(0.94)} 50%{opacity:1;transform:scale(1.06)} }
        @keyframes floatBob   { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-7px)} }
        @keyframes menuFadeIn { from{opacity:0;transform:translateY(6px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes glassShine { 0%{transform:translateX(-120%) skewX(-18deg)} 100%{transform:translateX(320%) skewX(-18deg)} }
        @keyframes haloRotate { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes breathe    { 0%,100%{opacity:0.55;transform:scale(1)} 50%{opacity:1;transform:scale(1.04)} }

        @keyframes rarityPulse { 0%,100%{opacity:0.6;transform:scale(0.97)} 50%{opacity:1;transform:scale(1.03)} }
        @keyframes sectionIn   { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes buyPulse    { 0%{opacity:0;transform:scale(0.85)} 40%{opacity:1;transform:scale(1.05)} 100%{opacity:0;transform:scale(1.1)} }
        @keyframes splashLogo  { 0%{opacity:0;transform:scale(0.72) translateY(10px)} 55%{opacity:1;transform:scale(1.04) translateY(-3px)} 75%{transform:scale(0.98) translateY(1px)} 100%{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes splashFade  { 0%{opacity:1} 72%{opacity:1} 100%{opacity:0} }
        @keyframes screenIn    { from{opacity:0;transform:scale(0.985) translateY(4px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes screenOut   { from{opacity:1;transform:scale(1)} to{opacity:0;transform:scale(1.012)} }
        @keyframes scoreCount  { from{opacity:0;transform:translateY(16px) scale(0.88)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes newBest     { 0%{opacity:0;transform:scale(0.55) rotate(-8deg)} 65%{transform:scale(1.14) rotate(2deg)} 100%{opacity:1;transform:scale(1) rotate(0)} }
        @keyframes flowPulse   { 0%,100%{opacity:0.65} 50%{opacity:1} }
        @keyframes coinPop     { 0%{opacity:0;transform:translateY(10px) scale(0.9)} 100%{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes statReveal  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{position:"relative",borderRadius:24,overflow:"hidden",transition:"transform 0.12s ease-out",
        transform:screen==="main"?`rotateX(${-parallax.y*0.35}deg) rotateY(${parallax.x*0.35}deg)`:"none",perspective:1000}}>

        {/* Canvas */}

        {/* ── SPLASH SCREEN ── */}
        {screen==="splash"&&(
          <div style={{position:"absolute",inset:0,background:"#090a10",display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center",zIndex:100,
            animation:"splashFade 2.4s 0.2s cubic-bezier(0.4,0,0.2,1) forwards"}}
            onAnimationEnd={()=>setScreen("main")}>

            {/* Ambient atmospheric glow */}
            <div style={{position:"absolute",width:220,height:220,borderRadius:"50%",
              background:`radial-gradient(circle,${theme.glow}14 0%,transparent 68%)`,
              animation:"breathe 2.2s ease-in-out infinite"}}/>

            {/* Logo */}
            <div style={{position:"relative",zIndex:2,textAlign:"center",
              animation:"splashLogo 0.9s 0.15s cubic-bezier(0.22,1,0.36,1) both"}}>

              {/* ONE TAP */}
              <div style={{
                fontFamily:"'Orbitron',sans-serif",
                fontSize:22,fontWeight:900,
                letterSpacing:9,
                color:"#dde0f5",
                lineHeight:1.1,
              }}>ONE TAP</div>

              {/* DODGE — theme accent color with glow */}
              <div style={{
                fontFamily:"'Orbitron',sans-serif",
                fontSize:22,fontWeight:900,
                letterSpacing:9,
                color:theme.glow,
                textShadow:`0 0 28px ${theme.glow}66, 0 0 8px ${theme.glow}44`,
                lineHeight:1.1,
                marginBottom:16,
              }}>DODGE</div>

              {/* Thin accent line */}
              <div style={{
                width:48,height:1,margin:"0 auto",
                background:`linear-gradient(90deg,transparent,${theme.glow}77,transparent)`,
              }}/>
            </div>
          </div>
        )}

        {/* ── Page transition overlay ── */}
        {transOut&&(
          <div style={{position:"absolute",inset:0,background:"rgba(9,10,16,0.85)",backdropFilter:"blur(8px)",
            zIndex:99,animation:"screenOut 0.10s cubic-bezier(0.4,0,1,1) both",pointerEvents:"none"}}/>
        )}

        {/* ── Flow meter bar (gameplay only) ── */}
        {screen==="playing"&&flowMeter>0.05&&(
          <div style={{position:"absolute",bottom:0,left:0,right:0,zIndex:30,pointerEvents:"none"}}>
            {/* High-flow label */}
            {flowMeter>0.75&&(
              <div style={{position:"absolute",bottom:8,right:8,
                fontFamily:"'Orbitron',sans-serif",fontSize:7,letterSpacing:3,fontWeight:900,
                color:`${theme.glow}cc`,animation:"flowPulse 0.9s ease-in-out infinite",
                textShadow:`0 0 8px ${theme.glow}88`}}>
                FLOW +{flowMeter>0.88?"3":flowMeter>0.65?"2":"1"}
              </div>
            )}
            {/* Bar track */}
            <div style={{height:2,background:"rgba(255,255,255,0.04)"}}>
              <div style={{height:"100%",
                width:`${flowMeter*100}%`,
                background:flowMeter>0.75
                  ? `linear-gradient(90deg,${theme.glow},#ffe87a)`
                  : `linear-gradient(90deg,${theme.glow}99,${theme.glow})`,
                boxShadow:flowMeter>0.75
                  ? `0 0 10px ${theme.glow},0 0 20px ${theme.glow}66`
                  : `0 0 5px ${theme.glow}99`,
                borderRadius:1,
                transition:"width 0.2s ease-out",
                animation:"flowPulse 1.2s ease-in-out infinite"}}/>
            </div>
          </div>
        )}
        <div onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
             onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}>
          <canvas ref={canvasRef} width={CW} height={CH}
            style={{display:"block",maxHeight:"82vh",width:"auto",cursor:screen==="playing"?"ew-resize":"default"}}/>
        </div>

        {/* Fade */}
        <div style={{position:"absolute",inset:0,background:theme.bg,pointerEvents:"none",
          opacity:fadeIn?1:0,transition:fadeIn?"none":"opacity 0.52s ease-out",borderRadius:24}}/>

        {/* Hearts */}
        {screen==="playing"&&(
          <div style={{position:"absolute",top:13,left:13,display:"flex",gap:5,pointerEvents:"none"}}>
            {[1,2,3].map(h=><span key={h} style={{fontSize:13,opacity:h<=hearts?0.82:0.1,transition:"opacity 0.18s"}}>❤️</span>)}
          </div>
        )}

        {/* Pause btn */}
        {screen==="playing"&&(
          <button onClick={pauseGame} style={{position:"absolute",top:11,right:11,background:"rgba(14,16,28,0.5)",border:"1px solid rgba(255,255,255,0.07)",color:"#8890b0",width:28,height:28,borderRadius:8,fontSize:10,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>⏸</button>
        )}

        {/* ══ MAIN MENU ══ */}
        {screen==="main"&&(
          <div style={{position:"absolute",inset:0,
            background:`radial-gradient(ellipse at 50% 28%, ${theme.glow}10 0%, rgba(9,10,16,0.98) 68%)`,
            display:"flex",flexDirection:"column",alignItems:"center",
            justifyContent:"space-between",padding:"0 20px 22px"}}>

            {/* ── TOP BAR: settings left, coins right ── */}
            <div style={{width:"100%",display:"flex",justifyContent:"space-between",
              alignItems:"center",paddingTop:18,paddingBottom:0,
              animation:"menuFadeIn 0.45s cubic-bezier(0.22,1,0.36,1) both"}}>

              {/* Settings */}
              <button onClick={()=>{sfx().uiClick();setScreen("settings");}}
                style={{width:34,height:34,borderRadius:10,border:"1px solid rgba(255,255,255,0.06)",
                  background:"rgba(255,255,255,0.025)",backdropFilter:"blur(12px)",
                  color:"rgba(140,150,190,0.65)",fontSize:14,cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)"}}>
                ⚙️
              </button>

              {/* Coin counter */}
              <div style={{display:"flex",alignItems:"center",gap:6,
                background:"rgba(200,168,64,0.07)",border:"1px solid rgba(200,168,64,0.18)",
                borderRadius:10,padding:"5px 12px",backdropFilter:"blur(12px)"}}>
                <span style={{fontSize:11}}>💰</span>
                <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,fontWeight:900,
                  color:"#c8a840",letterSpacing:1}}>{sv.coins.toLocaleString()}</span>
              </div>
            </div>

            {/* ── TITLE ── */}
            <div style={{textAlign:"center",marginTop:4,
              animation:"menuFadeIn 0.5s 0.04s cubic-bezier(0.22,1,0.36,1) both"}}>
              <div style={{...F,fontSize:7,letterSpacing:6,
                color:"rgba(180,188,220,0.14)",marginBottom:10}}>ONE TAP DODGE</div>
              <div style={{...F,fontSize:24,fontWeight:900,color:"#dde0f5",
                letterSpacing:5,lineHeight:1.0}}>ONE TAP</div>
              <div style={{...F,fontSize:24,fontWeight:900,letterSpacing:5,
                color:theme.glow,
                textShadow:`0 0 20px ${theme.glow}50, 0 0 5px ${theme.glow}40`}}>
                DODGE
              </div>
              <div style={{width:36,height:1,margin:"10px auto 0",
                background:`linear-gradient(90deg,transparent,${theme.glow}55,transparent)`}}/>
            </div>

            {/* ── CENTER: skin showcase ── */}
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",
              flex:1,justifyContent:"center",gap:0,
              animation:"menuFadeIn 0.5s 0.08s cubic-bezier(0.22,1,0.36,1) both"}}>

              {/* Liquid glass card */}
              <div style={{position:"relative",width:118,height:118,borderRadius:28,
                background:"rgba(255,255,255,0.028)",
                border:`1px solid ${theme.glow}1e`,
                boxShadow:`0 8px 36px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.055), 0 0 28px ${theme.glow}10`,
                backdropFilter:"blur(24px)",
                display:"flex",alignItems:"center",justifyContent:"center",
                overflow:"hidden"}}>

                <div style={{position:"absolute",inset:0,
                  background:`radial-gradient(circle at 50% 58%, ${theme.glow}1e 0%, transparent 65%)`,
                  animation:"breathe 3.5s ease-in-out infinite"}}/>
                <div style={{position:"absolute",top:0,left:0,width:"32%",height:"100%",
                  background:"linear-gradient(108deg,transparent,rgba(255,255,255,0.045),transparent)",
                  animation:"glassShine 4.5s 0.8s ease-in-out infinite",pointerEvents:"none"}}/>
                <div style={{animation:"floatBob 3.2s ease-in-out infinite",position:"relative",zIndex:2}}>
                  <MenuSkinCanvas skinId={sv.equipped} glow={theme.glow}/>
                </div>
              </div>

              {/* Skin name + rarity */}
              {(()=>{
                const sk=SKINS.find(s=>s.id===sv.equipped)||SKINS[0];
                const R2=RARITY[sk.rarity]||RARITY.common;
                return(
                  <div style={{marginTop:10,textAlign:"center"}}>
                    <div style={{...F,fontSize:8,fontWeight:900,color:"#dde0f5",
                      letterSpacing:2,opacity:0.6}}>{sk.name}</div>
                    {R2.label&&R2.label!=="COMMON"&&(
                      <div style={{...F,fontSize:6.5,letterSpacing:3,
                        color:R2.tag,opacity:0.75,marginTop:2}}>{R2.label}</div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* ── PLAY BUTTON ── */}
            <div style={{width:"100%",display:"flex",justifyContent:"center",marginBottom:14,
              animation:"menuFadeIn 0.5s 0.12s cubic-bezier(0.22,1,0.36,1) both"}}>
              <PlayBtn onClick={startGame} glow={theme.glow}>PLAY</PlayBtn>
            </div>

            {/* ── BOTTOM NAV: 5 items, settings + coins removed ── */}
            <div style={{width:"100%",
              animation:"menuFadeIn 0.5s 0.16s cubic-bezier(0.22,1,0.36,1) both"}}>
              <HomeNav theme={theme} sfx={sfx} setScreen={setScreen} setShopTab={setShopTab}/>
            </div>

          </div>
        )}

        {/* ══ PAUSE ══ */}
        {screen==="paused"&&(
          <div style={{position:"absolute",inset:0,background:"rgba(9,10,16,0.92)",backdropFilter:"blur(22px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12}}>
            <div style={{...F,fontSize:16,fontWeight:900,color:"#dde0f5",letterSpacing:3,marginBottom:8}}>PAUSED</div>
            <PanelBtn onClick={resumeGame} primary glow={theme.glow}>RESUME</PanelBtn>
            <PanelBtn onClick={startGame}>RESTART</PanelBtn>
            <PanelBtn onClick={()=>{sfx().uiClick();sfx().stopMusic();setScreen("main");}}>MAIN MENU</PanelBtn>
            {/* Inline settings */}
            <div style={{marginTop:10,width:"70%",borderTop:"1px solid rgba(255,255,255,0.05)",paddingTop:14,display:"flex",flexDirection:"column",gap:2}}>
              <TogRow label="Music"       value={sv.musicEnabled}     onToggle={toggleMusic}/>
              <TogRow label="Sound FX"    value={sv.sfxEnabled}       onToggle={toggleSfx}/>
              <TogRow label="Vibration"   value={sv.vibrationEnabled} onToggle={toggleVib}/>
            </div>
          </div>
        )}

        {/* ══ GAME OVER ══ */}
        {screen==="dead"&&(()=>{
          const g=gsRef.current||{};
          const score=Math.floor(g.score||0);
          const prev=sv.best||0;
          const isNewBest=score>0&&score>=prev;
          const coins=g.sessionCoins||0;
          const nearMisses=g.nearMisses||0;
          const runName=g.run?.name||"";
          const cpLives=g.checkpointLives;
          const usedCheckpoint=g.checkpointActivated&&score>=1500;

          return(
            <div style={{position:"absolute",inset:0,
              background:"rgba(7,8,14,0.97)",backdropFilter:"blur(22px)",
              display:"flex",flexDirection:"column",alignItems:"center",
              justifyContent:"center",padding:"28px 24px",gap:0,
              animation:"screenIn 0.22s cubic-bezier(0.22,1,0.36,1) both"}}>

              {/* Dramatic glow behind score */}
              <div style={{position:"absolute",top:"18%",left:"50%",transform:"translateX(-50%)",
                width:200,height:200,borderRadius:"50%",pointerEvents:"none",
                background:`radial-gradient(circle,${theme.glow}18 0%,transparent 70%)`,
                animation:"breathe 3s ease-in-out infinite"}}/>

              {/* GAME OVER label */}
              <div style={{...F,fontSize:11,letterSpacing:8,color:"#e65366",
                opacity:0.85,marginBottom:14,
                animation:"statReveal 0.4s 0.0s cubic-bezier(0.22,1,0.36,1) both"}}>
                GAME OVER
              </div>

              {/* Score */}
              <div style={{...F,fontSize:72,fontWeight:900,color:"#dde0f5",lineHeight:1,
                textShadow:`0 0 32px ${theme.glow}44`,
                animation:"scoreCount 0.55s 0.08s cubic-bezier(0.22,1,0.36,1) both"}}>
                {score.toLocaleString()}
              </div>

              {/* NEW BEST badge */}
              {isNewBest&&(
                <div style={{...F,fontSize:11,fontWeight:900,color:"#ffb932",letterSpacing:4,
                  marginTop:8,textShadow:"0 0 12px #ffb93266",
                  animation:"newBest 0.5s 0.22s cubic-bezier(0.22,1,0.36,1) both"}}>
                  ★ NEW BEST ★
                </div>
              )}

              {/* Run stats row */}
              <div style={{display:"flex",gap:20,marginTop:18,marginBottom:4,
                animation:"statReveal 0.4s 0.18s cubic-bezier(0.22,1,0.36,1) both"}}>
                {/* Coins */}
                <div style={{textAlign:"center"}}>
                  <div style={{...F,fontSize:9,letterSpacing:2,color:"rgba(140,148,188,0.4)",marginBottom:3}}>COINS</div>
                  <div style={{...F,fontSize:16,fontWeight:900,color:"#c8a840",
                    animation:"coinPop 0.45s 0.28s cubic-bezier(0.22,1,0.36,1) both"}}>+{coins}</div>
                </div>
                {/* Divider */}
                <div style={{width:1,background:"rgba(255,255,255,0.06)",alignSelf:"stretch"}}/>
                
                {/* Divider */}
                <div style={{width:1,background:"rgba(255,255,255,0.06)",alignSelf:"stretch"}}/>
                {/* Best */}
                <div style={{textAlign:"center"}}>
                  <div style={{...F,fontSize:9,letterSpacing:2,color:"rgba(140,148,188,0.4)",marginBottom:3}}>BEST</div>
                  <div style={{...F,fontSize:16,fontWeight:900,color:"rgba(200,208,240,0.65)"}}>{Math.max(score,prev).toLocaleString()}</div>
                </div>
              </div>

              {/* Run personality + checkpoint summary */}
              <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap",justifyContent:"center",
                animation:"statReveal 0.4s 0.24s cubic-bezier(0.22,1,0.36,1) both"}}>
                {runName&&(
                  <div style={{...F,fontSize:7,letterSpacing:3,color:`${theme.glow}88`,
                    padding:"3px 10px",borderRadius:6,background:`${theme.glow}0d`,
                    border:`1px solid ${theme.glow}1e`}}>{runName.toUpperCase()} RUN</div>
                )}
                {usedCheckpoint&&(
                  <div style={{...F,fontSize:7,letterSpacing:3,
                    color: score>=2500 ? "#ffb93299" : "#e6536688",
                    padding:"3px 10px",borderRadius:6,
                    background: score>=2500 ? "rgba(255,185,50,0.06)" : "rgba(230,83,102,0.05)",
                    border: score>=2500 ? "1px solid rgba(255,185,50,0.14)" : "1px solid rgba(230,83,102,0.10)"}}>
                    {score>=2500 ? "✦ CHECKPOINT CLEARED" : "✦ CHECKPOINT USED"}
                  </div>
                )}
              </div>

              {/* Thin divider */}
              <div style={{width:60,height:1,margin:"20px auto",
                background:`linear-gradient(90deg,transparent,${theme.glow}44,transparent)`}}/>

              {/* CTA buttons */}
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,width:"100%",
                animation:"statReveal 0.4s 0.32s cubic-bezier(0.22,1,0.36,1) both"}}>
                <PlayBtn onClick={startGame} glow={theme.glow}>TRY AGAIN</PlayBtn>
                <button onClick={()=>navTo("main")}
                  style={{background:"none",border:"none",color:"rgba(104,112,160,0.5)",
                    ...R,fontSize:12,cursor:"pointer",letterSpacing:1,padding:"4px 0",
                    transition:"color 0.15s"}}
                  onMouseEnter={e=>e.target.style.color="rgba(160,168,210,0.8)"}
                  onMouseLeave={e=>e.target.style.color="rgba(104,112,160,0.5)"}>
                  Main Menu
                </button>
              </div>
            </div>
          );
        })()}

        {/* ══ SETTINGS ══ */}
        {screen==="settings"&&(
          <SubPanel title="Settings" onBack={()=>{sfx().uiClick();setScreen("main");}}>
            <TogRow label="Music"           value={sv.musicEnabled}     onToggle={toggleMusic}/>
            <TogRow label="Sound Effects"   value={sv.sfxEnabled}       onToggle={toggleSfx}/>
            <TogRow label="Vibration"       value={sv.vibrationEnabled} onToggle={toggleVib}/>
            <div style={{marginTop:18,padding:12,background:"rgba(255,255,255,0.01)",borderRadius:12,...R,fontSize:13,color:"#6870a0",lineHeight:1.8}}>
              Games: {sv.totalGames||0} · Coins: {sv.totalCoins||0} · Best: {sv.best||0}<br/>
              <span style={{fontSize:11,color:"rgba(104,112,160,0.5)"}}>Drag · ← → keys · ESC pause</span>
            </div>
          </SubPanel>
        )}

        {/* ══ ACHIEVEMENTS ══ */}
        {screen==="achievements"&&(()=>{
          const onBack=()=>{sfx().uiClick();setScreen("main");};
          // Achievement definitions
          const ACHIEV=[
            // Common
            {id:"first_run",   name:"First Steps",     desc:"Complete your first run",           icon:"◈", rarity:"common",    req:()=>(sv.totalGames||0)>=1,             progress:()=>Math.min(1,(sv.totalGames||0)/1)},
            {id:"score_500",   name:"Getting Warm",    desc:"Reach score 500 in one run",        icon:"◎", rarity:"common",    req:()=>(sv.best||0)>=500,                 progress:()=>Math.min(1,(sv.best||0)/500)},
            {id:"coins_100",   name:"Pocket Change",   desc:"Collect 100 coins total",           icon:"💰",rarity:"common",    req:()=>(sv.totalCoins||0)>=100,            progress:()=>Math.min(1,(sv.totalCoins||0)/100)},
            // Rare
            {id:"score_1500",  name:"Checkpoint",      desc:"Reach the 1500 checkpoint",         icon:"✦", rarity:"rare",      req:()=>(sv.best||0)>=1500,                progress:()=>Math.min(1,(sv.best||0)/1500)},
            {id:"runs_10",     name:"Committed",       desc:"Play 10 runs",                      icon:"◉", rarity:"rare",      req:()=>(sv.totalGames||0)>=10,            progress:()=>Math.min(1,(sv.totalGames||0)/10)},
            {id:"nearmiss_10", name:"Close Shave",     desc:"10 near-misses in total",           icon:"⚡",rarity:"rare",      req:()=>(sv.totalNearMisses||0)>=10,       progress:()=>Math.min(1,(sv.totalNearMisses||0)/10)},
            {id:"coins_1000",  name:"Collector",       desc:"Collect 1,000 coins total",         icon:"◬", rarity:"rare",      req:()=>(sv.totalCoins||0)>=1000,           progress:()=>Math.min(1,(sv.totalCoins||0)/1000)},
            // Epic
            {id:"score_2500",  name:"Flow State",      desc:"Reach score 2500 — survive phase 3",icon:"◌", rarity:"epic",      req:()=>(sv.best||0)>=2500,                progress:()=>Math.min(1,(sv.best||0)/2500)},
            {id:"runs_25",     name:"Dedicated",       desc:"Play 25 runs",                      icon:"◍", rarity:"epic",      req:()=>(sv.totalGames||0)>=25,            progress:()=>Math.min(1,(sv.totalGames||0)/25)},
            {id:"nearmiss_50", name:"Living Dangerously",desc:"50 near-misses total",            icon:"⬡", rarity:"epic",      req:()=>(sv.totalNearMisses||0)>=50,       progress:()=>Math.min(1,(sv.totalNearMisses||0)/50)},
            {id:"skins_5",     name:"Fashionable",     desc:"Own 5 skins",                       icon:"◈", rarity:"epic",      req:()=>(sv.owned||[]).length>=5,           progress:()=>Math.min(1,(sv.owned||[]).length/5)},
            // Legendary
            {id:"score_5000",  name:"Master Runner",   desc:"Reach score 5000",                  icon:"⬡", rarity:"legendary", req:()=>(sv.best||0)>=5000,                progress:()=>Math.min(1,(sv.best||0)/5000)},
            {id:"runs_100",    name:"Veteran",         desc:"Play 100 runs",                     icon:"◎", rarity:"legendary", req:()=>(sv.totalGames||0)>=100,           progress:()=>Math.min(1,(sv.totalGames||0)/100)},
            {id:"coins_10000", name:"Wealthy",         desc:"Collect 10,000 coins total",        icon:"💰",rarity:"legendary", req:()=>(sv.totalCoins||0)>=10000,          progress:()=>Math.min(1,(sv.totalCoins||0)/10000)},
            // Mythic
            {id:"score_10000", name:"Ascended",        desc:"Reach score 10,000",                icon:"✦", rarity:"mythic",    req:()=>(sv.best||0)>=10000,               progress:()=>Math.min(1,(sv.best||0)/10000)},
            {id:"runs_500",    name:"Legend",           desc:"Play 500 runs",                     icon:"◉", rarity:"mythic",    req:()=>(sv.totalGames||0)>=500,           progress:()=>Math.min(1,(sv.totalGames||0)/500)},
          ];
          const unlocked=ACHIEV.filter(a=>a.req()).length;
          return(
            <div style={{position:"absolute",inset:0,background:"rgba(7,8,14,0.99)",backdropFilter:"blur(28px)",
              display:"flex",flexDirection:"column",animation:"fadeUp 0.18s cubic-bezier(0.22,1,0.36,1) both"}}>
              {/* Header */}
              <div style={{padding:"18px 18px 12px",borderBottom:"1px solid rgba(255,255,255,0.04)",flexShrink:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{...F,fontSize:15,fontWeight:900,color:"#dde0f5",letterSpacing:2}}>ACHIEVEMENTS</div>
                    <div style={{...R,fontSize:10,color:"rgba(140,148,188,0.38)",letterSpacing:1,marginTop:2}}>{unlocked} / {ACHIEV.length} UNLOCKED</div>
                  </div>
                  <button onClick={onBack} style={{...R,fontSize:11,fontWeight:700,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"#6870a0",padding:"6px 14px",borderRadius:8,cursor:"pointer"}}>BACK</button>
                </div>
                {/* Overall progress bar */}
                <div style={{marginTop:10,height:3,background:"rgba(255,255,255,0.05)",borderRadius:2,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${(unlocked/ACHIEV.length)*100}%`,
                    background:`linear-gradient(90deg,${theme.glow},${theme.accent||theme.glow})`,
                    borderRadius:2,transition:"width 0.6s cubic-bezier(0.22,1,0.36,1)"}}/>
                </div>
              </div>
              {/* Scrollable list grouped by rarity */}
              <div style={{flex:1,overflowY:"auto",padding:"8px 14px 24px",scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,0.04) transparent"}}>
                {["common","rare","epic","legendary","mythic"].map(rarity=>{
                  const group=ACHIEV.filter(a=>a.rarity===rarity);
                  const r=RARITY[rarity]||RARITY.common;
                  return(
                    <div key={rarity} style={{marginBottom:16}}>
                      {/* Rarity section label */}
                      <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 4px 6px"}}>
                        <div style={{width:5,height:5,borderRadius:"50%",background:r.headerColor,boxShadow:`0 0 6px ${r.headerColor}99`}}/>
                        <div style={{...F,fontSize:9,fontWeight:900,letterSpacing:3,color:r.headerColor}}>{rarity.toUpperCase()}</div>
                        <div style={{flex:1,height:1,background:`linear-gradient(90deg,${r.headerColor}33,transparent)`}}/>
                        <div style={{...F,fontSize:8,color:`${r.headerColor}66`}}>{group.filter(a=>a.req()).length}/{group.length}</div>
                      </div>
                      {/* Achievement cards */}
                      {group.map((a,i)=>{
                        const done=a.req(); const prog=a.progress(); const r2=RARITY[a.rarity]||RARITY.common;
                        return(
                          <div key={a.id} style={{
                            display:"flex",alignItems:"center",gap:12,
                            padding:"11px 12px",marginBottom:6,
                            borderRadius:12,
                            background:done?`linear-gradient(135deg,${r2.sectionBg},rgba(255,255,255,0.015))`:"rgba(255,255,255,0.01)",
                            border:`1px solid ${done?r2.sectionBorder:"rgba(255,255,255,0.04)"}`,
                            opacity:done?1:0.55,
                            animation:`cardIn 0.25s ${i*0.04}s cubic-bezier(0.22,1,0.36,1) both`,
                            transition:"all 0.2s",
                          }}>
                            {/* Icon badge */}
                            <div style={{width:36,height:36,borderRadius:10,flexShrink:0,
                              background:done?`radial-gradient(circle,${r2.glow},rgba(0,0,0,0))`:"rgba(255,255,255,0.02)",
                              border:`1px solid ${done?r2.border:"rgba(255,255,255,0.05)"}`,
                              display:"flex",alignItems:"center",justifyContent:"center",
                              fontSize:16,filter:done?`drop-shadow(0 0 6px ${r2.tag}88)`:"grayscale(1)",
                            }}>{done?a.icon:"🔒"}</div>
                            {/* Text + progress */}
                            <div style={{flex:1,minWidth:0}}>
                              <div style={{...F,fontSize:9,fontWeight:900,color:done?"#dde0f5":"#6870a0",letterSpacing:1}}>{a.name}</div>
                              <div style={{...R,fontSize:9,color:"rgba(130,138,178,0.45)",marginTop:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.desc}</div>
                              {!done&&prog>0&&(
                                <div style={{marginTop:5,height:2,background:"rgba(255,255,255,0.04)",borderRadius:1,overflow:"hidden"}}>
                                  <div style={{height:"100%",width:`${prog*100}%`,background:r2.tag,borderRadius:1,opacity:0.7}}/>
                                </div>
                              )}
                            </div>
                            {/* Completion badge */}
                            {done&&<div style={{...F,fontSize:7,color:r2.tag,letterSpacing:2,flexShrink:0}}>✓</div>}
                            {!done&&prog>0&&<div style={{...R,fontSize:8,color:"rgba(130,138,178,0.4)",flexShrink:0}}>{Math.round(prog*100)}%</div>}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ══ STATS ══ */}
        {screen==="stats"&&(()=>{
          const onBack=()=>{sfx().uiClick();setScreen("main");};
          const best=sv.best||0; const games=sv.totalGames||0; const coins=sv.totalCoins||0;
          const nearMisses=sv.totalNearMisses||0; const obstacles=sv.totalObstacles||0;
          const playSecs=sv.totalPlaySecs||0;
          const playMins=Math.floor(playSecs/60); const hrs=Math.floor(playMins/60); const mins=playMins%60;
          const favSkin=SKINS.find(s=>s.id===sv.equipped)||SKINS[0];
          const favR=RARITY[favSkin.rarity]||RARITY.common;
          // Stat card helper
          function StatCard({label,value,sub,accent,wide}) {
            const _accent=accent===undefined?"#7880a0":accent; const _wide=wide===undefined?false:wide;
            return(
              <div style={{
                padding:"14px 16px",borderRadius:14,
                background:"rgba(255,255,255,0.018)",
                border:"1px solid rgba(255,255,255,0.055)",
                backdropFilter:"blur(12px)",
                gridColumn:_wide?"1 / -1":"auto",
              }}>
                <div style={{...R,fontSize:9,color:"rgba(130,138,178,0.45)",letterSpacing:2,marginBottom:5}}>{label}</div>
                <div style={{...F,fontSize:wide?22:18,fontWeight:900,color:_accent,letterSpacing:1,
                  textShadow:`0 0 14px ${_accent}44`}}>{value}</div>
                {sub&&<div style={{...R,fontSize:9,color:"rgba(130,138,178,0.35)",marginTop:3}}>{sub}</div>}
              </div>
            );
          }
          return(
            <div style={{position:"absolute",inset:0,background:"rgba(7,8,14,0.99)",backdropFilter:"blur(28px)",
              display:"flex",flexDirection:"column",animation:"fadeUp 0.18s cubic-bezier(0.22,1,0.36,1) both"}}>
              {/* Header */}
              <div style={{padding:"18px 18px 14px",borderBottom:"1px solid rgba(255,255,255,0.04)",flexShrink:0,
                display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{...F,fontSize:15,fontWeight:900,color:"#dde0f5",letterSpacing:2}}>STATS</div>
                  <div style={{...R,fontSize:10,color:"rgba(140,148,188,0.35)",letterSpacing:1,marginTop:2}}>YOUR JOURNEY SO FAR</div>
                </div>
                <button onClick={onBack} style={{...R,fontSize:11,fontWeight:700,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"#6870a0",padding:"6px 14px",borderRadius:8,cursor:"pointer"}}>BACK</button>
              </div>
              {/* Stats grid */}
              <div style={{flex:1,overflowY:"auto",padding:"14px 16px 28px",
                display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,alignContent:"start",
                scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,0.04) transparent"}}>

                <StatCard label="BEST SCORE"    value={best.toLocaleString()}   accent={theme.glow}    wide={true} sub={best>=2500?"Phase 3 reached 🔥":best>=1500?"Checkpoint crossed ✦":"Keep pushing"}/>
                <StatCard label="TOTAL RUNS"    value={games.toLocaleString()}   accent="#dde0f5"       sub={`~${games===0?0:Math.round(coins/games)} coins/run`}/>
                <StatCard label="COINS EARNED"  value={coins.toLocaleString()}   accent="#c8a840"       sub={`${sv.coins||0} current balance`}/>
                
                <StatCard label="OBSTACLES DODGED" value={obstacles.toLocaleString()} accent={theme.accent||"#7df0d4"} sub="total cleared"/>
                <StatCard label="TIME PLAYED"   value={hrs>0?`${hrs}h ${mins}m`:`${mins}m`} accent="#9898c8" sub={`${playSecs.toLocaleString()}s total`}/>

                {/* Equipped skin card */}
                <div style={{gridColumn:"1 / -1",padding:"14px 16px",borderRadius:14,
                  background:`linear-gradient(135deg,${favR.sectionBg||"rgba(255,255,255,0.012)"},rgba(255,255,255,0.008))`,
                  border:`1px solid ${favR.sectionBorder||"rgba(255,255,255,0.055)"}`,
                  display:"flex",alignItems:"center",gap:14}}>
                  <SkinPrev skinId={sv.equipped} size={52}/>
                  <div>
                    <div style={{...R,fontSize:9,color:"rgba(130,138,178,0.4)",letterSpacing:2,marginBottom:4}}>EQUIPPED SKIN</div>
                    <div style={{...F,fontSize:13,fontWeight:900,color:"#dde0f5",letterSpacing:1}}>{favSkin.name}</div>
                    <div style={{...F,fontSize:7,color:favR.tag||"#8898b8",letterSpacing:3,marginTop:3}}>{(favR.label||"COMMON")}</div>
                  </div>
                </div>

                {/* Skins owned */}
                <div style={{gridColumn:"1 / -1",padding:"12px 16px",borderRadius:14,
                  background:"rgba(255,255,255,0.012)",border:"1px solid rgba(255,255,255,0.045)"}}>
                  <div style={{...R,fontSize:9,color:"rgba(130,138,178,0.4)",letterSpacing:2,marginBottom:8}}>COLLECTION</div>
                  <div style={{display:"flex",justifyContent:"space-around"}}>
                    {["common","rare","epic","legendary","mythic"].map(r2=>{
                      const r3=RARITY[r2]||RARITY.common;
                      const total=SKINS.filter(s=>s.rarity===r2).length;
                      const owned=(sv.owned||[]).filter(id=>{ const s=SKINS.find(x=>x.id===id); return s&&s.rarity===r2; }).length;
                      return(
                        <div key={r2} style={{textAlign:"center"}}>
                          <div style={{...F,fontSize:12,fontWeight:900,color:r3.tag}}>{owned}</div>
                          <div style={{...R,fontSize:7,color:"rgba(130,138,178,0.35)",letterSpacing:1}}>/{total}</div>
                          <div style={{width:4,height:4,borderRadius:"50%",background:r3.headerColor,margin:"4px auto 0",boxShadow:`0 0 5px ${r3.headerColor}`}}/>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ══ UNIFIED SHOP (tabs: Skins / Trails / Themes) ══ */}
        {screen==="shop"&&(
          <div style={{position:"absolute",inset:0,background:"rgba(7,8,14,0.99)",
            backdropFilter:"blur(28px)",display:"flex",flexDirection:"column",
            animation:"fadeUp 0.18s cubic-bezier(0.22,1,0.36,1) both"}}>

            {/* ── Fixed header ── */}
            <div style={{padding:"16px 18px 0",flexShrink:0,
              borderBottom:"1px solid rgba(255,255,255,0.04)",paddingBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div>
                  <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:900,color:"#dde0f5",letterSpacing:2}}>SHOP</div>
                  <div style={{fontFamily:"'Rajdhani',sans-serif",fontSize:10,color:"rgba(140,148,188,0.4)",letterSpacing:2,marginTop:1}}>COSMETICS · SKINS · TRAILS · THEMES</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:6,
                    background:"rgba(200,168,64,0.08)",border:"1px solid rgba(200,168,64,0.2)",
                    borderRadius:10,padding:"5px 12px"}}>
                    <span style={{fontSize:12}}>💰</span>
                    <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:12,fontWeight:900,color:"#c8a840"}}>{sv.coins.toLocaleString()}</span>
                  </div>
                  <button onClick={()=>{sfx().uiClick();setScreen("main");}}
                    style={{fontFamily:"'Rajdhani',sans-serif",fontSize:11,fontWeight:700,
                      background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
                      color:"#6870a0",padding:"6px 14px",borderRadius:8,cursor:"pointer",
                      letterSpacing:1,transition:"all 0.15s"}}>BACK</button>
                </div>
              </div>

              {/* Tab bar */}
              <div style={{display:"flex",gap:2,background:"rgba(255,255,255,0.02)",borderRadius:10,padding:3,border:"1px solid rgba(255,255,255,0.04)"}}>
                {[["skins","Skins","◈"],["trails","Trails","〜"],["themes","Themes","◑"],["coins","Coins","💰"]].map(([id,label,icon])=>{
                  const active=shopTab===id;
                  return(
                    <button key={id} onClick={()=>{sfx().uiClick();setShopTab(id);}}
                      style={{flex:1,padding:"7px 0",borderRadius:8,border:"none",cursor:"pointer",
                        background:active?`rgba(${hexRgb(theme.glow)},0.12)`:"transparent",
                        color:active?"#dde0f5":"rgba(130,138,178,0.45)",
                        fontFamily:"'Rajdhani',sans-serif",fontSize:11,fontWeight:700,letterSpacing:0.5,
                        transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
                        boxShadow:active?`inset 0 0 0 1px ${theme.glow}30`:"none"}}>
                      <span style={{marginRight:4,fontSize:10}}>{icon}</span>{label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Scrollable content ── */}
            <div key={shopTab} style={{flex:1,overflowY:"auto",padding:"0 0 24px",
              animation:"tabSlide 0.12s cubic-bezier(0.22,1,0.36,1) both",
              scrollbarWidth:"thin",scrollbarColor:"rgba(255,255,255,0.05) transparent"}}>

              {shopTab==="skins"&&(
                <RarityShopLayout
                  items={SKINS}
                  owned={sv.owned||[]}
                  equipped={sv.equipped}
                  onBuy={(sk)=>{sfx().uiClick();buyOrEquip("skin",sk);}}
                  renderPreview={(sk)=><SkinPrev skinId={sk.id} size={60}/>}
                />
              )}

              {shopTab==="trails"&&(()=>{
                const icons={none:"·",silk:"〜",spark:"✦",ghost:"◈",plasma:"◎",flame:"◉",aurora:"◌",mist:"○",echo:"◍",crystal:"◇",liquid:"◬",digital:"≋"};
                return(
                  <RarityShopLayout
                    items={TRAILS}
                    owned={sv.ownedTrails||[]}
                    equipped={sv.trail}
                    onBuy={(tr)=>{sfx().uiClick();buyOrEquip("trail",tr);}}
                    renderPreview={(tr)=><TrailIcon icon={icons[tr.id]||"·"} rarity={tr.rarity} glow={theme.glow}/>}
                  />
                );
              })()}

              {shopTab==="themes"&&(
                <RarityShopLayout
                  items={THEMES}
                  owned={sv.ownedThemes||[]}
                  equipped={sv.theme}
                  onBuy={(th)=>{sfx().uiClick();buyOrEquip("theme",th);}}
                  renderPreview={(th)=><ThemePrev item={th}/>}
                />
              )}

              {shopTab==="coins"&&(
                <div style={{padding:"12px 18px 0"}}>
                <div style={{display:"flex",flexDirection:"column",gap:12,paddingTop:4}}>

                  {/* Header */}
                  <div style={{textAlign:"center",paddingBottom:10,borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                    <div style={{...F,fontSize:10,fontWeight:900,color:"#dde0f5",letterSpacing:3,marginBottom:4}}>COIN SHOP</div>
                    <div style={{...R,fontSize:11,color:"rgba(140,148,188,0.4)",letterSpacing:1}}>
                      Coming Soon
                    </div>
                    <div style={{marginTop:8,...F,fontSize:18,fontWeight:900,color:"#c8a840"}}>
                      💰 {sv.coins.toLocaleString()}
                      <span style={{fontSize:10,color:"rgba(140,148,188,0.38)",fontWeight:500,letterSpacing:1,marginLeft:6}}>balance</span>
                    </div>
                  </div>

                  {/* Coin packs — visible but disabled */}
                  {[
                    { coins:1000,  price:"$3.99",  label:"Noob",   bonus:"",           highlight:false },
                    { coins:2500,  price:"$7.99",  label:"Normal",  bonus:"+500",        highlight:false },
                    { coins:6000,  price:"$14.99", label:"pro",   bonus:"+1,250",      highlight:true  },
                    { coins:15000, price:"$29.99", label:"Master", bonus:"+3,500",      highlight:false },
                  ].map((pack,i)=>(
                    <div key={i}
                      onClick={()=>{sfx().uiClick();showNotif("Coin Shop Coming Soon","#c8a840");}}
                      onMouseEnter={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.transform="translateY(-1px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.opacity="0.82";e.currentTarget.style.transform="translateY(0)";}}
                      style={{
                      position:"relative",
                      padding:"14px 16px",
                      borderRadius:14,
                      background: pack.highlight
                        ? "linear-gradient(135deg,rgba(200,168,64,0.10),rgba(255,185,30,0.05))"
                        : "rgba(255,255,255,0.025)",
                      border: pack.highlight
                        ? "1px solid rgba(200,168,64,0.28)"
                        : "1px solid rgba(255,255,255,0.05)",
                      display:"flex",alignItems:"center",justifyContent:"space-between",
                      opacity:0.82,
                      cursor:"pointer",
                      transition:"all 0.18s cubic-bezier(0.22,1,0.36,1)",
                      userSelect:"none",
                    }}>
                      {/* Best value badge */}
                      {pack.highlight&&(
                        <div style={{
                          position:"absolute",top:-8,right:12,
                          background:"linear-gradient(90deg,#c8a840,#e6be53)",
                          borderRadius:4,padding:"2px 8px",
                          ...F,fontSize:6,fontWeight:900,color:"#08090e",letterSpacing:2,
                        }}>BEST VALUE</div>
                      )}
                      <div>
                        <div style={{...F,fontSize:9,fontWeight:900,color:"#dde0f5",letterSpacing:2,marginBottom:3}}>
                          {pack.label}
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span style={{...F,fontSize:15,fontWeight:900,color:"#c8a840"}}>💰 {pack.coins.toLocaleString()}</span>
                          {pack.bonus&&(
                            <span style={{...R,fontSize:9,color:"rgba(200,168,64,0.55)",fontWeight:600}}>+{pack.bonus}</span>
                          )}
                        </div>
                      </div>
                      {/* Price pill */}
                      <div style={{
                        background:"rgba(255,255,255,0.06)",
                        border:"1px solid rgba(255,255,255,0.10)",
                        borderRadius:9,padding:"7px 12px",
                        ...F,fontSize:11,fontWeight:900,
                        color:"#dde0f5",letterSpacing:1,
                        flexShrink:0,
                      }}>{pack.price}</div>
                    </div>
                  ))}

                  {/* Coming soon notice */}
                  <div style={{
                    marginTop:4,padding:"11px 14px",
                    borderRadius:12,
                    background:"rgba(200,168,64,0.04)",
                    border:"1px solid rgba(200,168,64,0.10)",
                    textAlign:"center",
                  }}>
                    <div style={{...F,fontSize:8,fontWeight:900,color:"rgba(200,168,64,0.55)",letterSpacing:3,marginBottom:3}}>
                      COIN SHOP COMING SOON
                    </div>
                    <div style={{...R,fontSize:10,color:"rgba(140,148,188,0.32)",lineHeight:1.6}}>
                      Real purchases available at launch.
                    </div>
                  </div>

                </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════

