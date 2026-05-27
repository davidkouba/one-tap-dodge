// ── Skin definitions (50 skins) ────────────────────────────────
import { PS } from '../constants/index.js';
import { _S, _poly, _star, _glowColor, _D, hw } from '../systems/skinHelpers.js';

// ── SKINS (50 total) ──────────────────────────────────────────
export const SKINS = [
  // ═══ COMMON ═══
  {id:"classic",name:"Classic Cube",desc:"The original. Timeless.",price:0,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const gr=c.createLinearGradient(-hw,-hw,hw,hw);
    gr.addColorStop(0,"rgba(220,228,255,0.96)");gr.addColorStop(1,"rgba(150,165,210,0.80)");
    c.fillStyle=d?_D:gr;c.beginPath();c.roundRect(-hw,-hw,PS,PS,7);c.fill();
    if(!d){c.strokeStyle="rgba(255,255,255,0.28)";c.lineWidth=1.2;c.beginPath();c.roundRect(-hw+2,-hw+2,PS-4,PS-4,5);c.stroke();}
  });}},

  {id:"frosted",name:"Frosted Glass",desc:"Milky translucent cube",price:0,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const gr=c.createLinearGradient(-hw,-hw,hw,hw);
    gr.addColorStop(0,"rgba(255,255,255,0.94)");gr.addColorStop(1,"rgba(155,185,210,0.52)");
    
    c.fillStyle=d?_D:gr;c.beginPath();c.roundRect(-hw,-hw,PS,PS,10);c.fill();
    if(!d){c.globalAlpha=0.26;c.fillStyle="#fff";c.beginPath();c.roundRect(-hw+5,-hw+4,PS*0.42,4,3);c.fill();c.globalAlpha=1;}
  });}},

  {id:"void_sq",name:"Void Square",desc:"Pure minimal dark cube",price:0,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    
    c.fillStyle=d?_D:"#12131e";c.beginPath();c.roundRect(-hw,-hw,PS,PS,6);c.fill();
    c.strokeStyle=d?_D:"rgba(200,210,240,0.32)";c.lineWidth=1.2;c.beginPath();c.roundRect(-hw+2,-hw+2,PS-4,PS-4,5);c.stroke();
  });}},

  {id:"arc_ring",name:"Arc Ring",desc:"Clean hollow circle",price:0,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(210,220,255,0.85)";const r=hw-2;
    if(!d)_glowColor(c,'#aab8ff',hw+4,0.22);
    c.strokeStyle=col;c.lineWidth=2.8;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    if(!d){c.strokeStyle="rgba(255,255,255,0.22)";c.lineWidth=1;const a=f*0.04;c.beginPath();c.arc(0,0,r-4,a,a+Math.PI*1.2);c.stroke();}
  });}},

  {id:"soft_tri",name:"Soft Triangle",desc:"Rounded minimal triangle",price:0,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(220,225,255,0.9)";
    if(!d)_glowColor(c,'#c0c8ff',hw,0.22);
    c.fillStyle=col;_poly(c,3,hw-1,0);c.fill();
  });}},

  {id:"plus_mark",name:"Plus Mark",desc:"Minimal plus symbol",price:100,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(200,210,240,0.9)";c.fillStyle=col;
    const t=5,l=hw-2;
    c.beginPath();c.roundRect(-t,-l,t*2,l*2,3);c.fill();
    c.beginPath();c.roundRect(-l,-t,l*2,t*2,3);c.fill();
  });}},

  {id:"pill",name:"Smooth Pill",desc:"Elongated capsule form",price:100,rarity:"common",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(210,225,255,0.9)";c.fillStyle=col;
    c.beginPath();c.roundRect(-hw*0.6,-hw,hw*1.2,PS,hw);c.fill();
    if(!d){c.globalAlpha=0.28;c.fillStyle="#fff";c.beginPath();c.roundRect(-hw*0.3,-hw+3,hw*0.6,4,2);c.fill();c.globalAlpha=1;}
  });}},

  // ═══ RARE ═══
  {id:"void_arrow",name:"Void Arrow",desc:"Sharp upward arrow",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(130,200,255,0.9)";
    if(!d)_glowColor(c,'#82c8ff',hw,0.22);
    c.fillStyle=col;c.beginPath();c.moveTo(0,-hw+1);c.lineTo(hw-2,4);c.lineTo(hw*0.4,4);c.lineTo(hw*0.4,hw-1);c.lineTo(-hw*0.4,hw-1);c.lineTo(-hw*0.4,4);c.lineTo(-(hw-2),4);c.closePath();c.fill();
    if(!d){c.globalAlpha=0.28;c.fillStyle="#fff";c.beginPath();c.moveTo(0,-hw+3);c.lineTo(hw*0.48,2);c.lineTo(-hw*0.48,2);c.closePath();c.fill();c.globalAlpha=1;}
  });}},

  {id:"phantom_hex",name:"Phantom Hex",desc:"Hollow hexagon outline",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(150,240,210,0.9)";
    c.strokeStyle=col;c.lineWidth=2.4;_poly(c,6,hw-1,f*0.008);c.stroke();
  });}},

  {id:"dream_diamond",name:"Dream Diamond",desc:"Classic sharp diamond",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(180,220,255,0.95)";
    if(!d)_glowColor(c,'#aad8ff',hw,0.22);
    c.fillStyle=col;c.beginPath();c.moveTo(0,-hw);c.lineTo(hw*0.72,0);c.lineTo(0,hw);c.lineTo(-hw*0.72,0);c.closePath();c.fill();
  });}},

  {id:"crystal_split",name:"Crystal Split",desc:"Two diagonal shards",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    
    c.fillStyle=d?_D:"rgba(200,180,255,0.9)";
    c.beginPath();c.moveTo(-hw+2,-hw);c.lineTo(1,-hw);c.lineTo(hw-2,hw);c.lineTo(-1,hw);c.closePath();c.fill();
    c.fillStyle=d?_D:"rgba(160,220,255,0.9)";
    c.beginPath();c.moveTo(1,-hw);c.lineTo(hw-2,-hw);c.lineTo(-1,hw);c.lineTo(-(hw-2),hw);c.closePath();c.fill();
  });}},

  {id:"velocity_wing",name:"Velocity Wing",desc:"Forward-facing chevron",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(130,230,200,0.9)";c.fillStyle=col;
    c.beginPath();c.moveTo(0,-hw+2);c.lineTo(hw-2,2);c.lineTo(hw*0.5,hw-2);c.lineTo(0,hw*0.3);c.lineTo(-hw*0.5,hw-2);c.lineTo(-(hw-2),2);c.closePath();c.fill();
  });}},

  {id:"silent_eye",name:"Silent Eye",desc:"Minimal almond eye",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(210,190,255,0.95)";c.fillStyle=col;
    c.beginPath();c.moveTo(-hw+2,0);c.quadraticCurveTo(0,-hw+4,hw-2,0);c.quadraticCurveTo(0,hw-4,-hw+2,0);c.closePath();c.fill();
    if(!d){const p=4+Math.sin(f*0.05)*1;c.fillStyle="rgba(10,10,20,0.82)";c.beginPath();c.arc(0,0,p,0,Math.PI*2);c.fill();c.fillStyle="rgba(255,255,255,0.6)";c.beginPath();c.arc(-1.5,-1.5,1.4,0,Math.PI*2);c.fill();}
  });}},

  {id:"guard_shield",name:"Guard Shield",desc:"Rounded pentagon shield",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(160,200,240,0.9)";c.fillStyle=col;
    c.beginPath();c.moveTo(0,-hw+1);c.lineTo(hw-2,-hw*0.3);c.lineTo(hw*0.7,hw-2);c.lineTo(-hw*0.7,hw-2);c.lineTo(-(hw-2),-hw*0.3);c.closePath();c.fill();
    if(!d){c.strokeStyle="rgba(255,255,255,0.22)";c.lineWidth=1;c.beginPath();c.moveTo(0,-hw+5);c.lineTo(hw-6,-hw*0.28);c.lineTo(hw*0.6,hw-6);c.lineTo(-hw*0.6,hw-6);c.lineTo(-(hw-6),-hw*0.28);c.closePath();c.stroke();}
  });}},

  {id:"pearl_orb",name:"Pearl Orb",desc:"Smooth iridescent sphere",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const r=hw-1;const gr=c.createRadialGradient(-r*0.3,-r*0.3,1,0,0,r);
    gr.addColorStop(0,"rgba(255,255,255,0.96)");gr.addColorStop(0.6,"rgba(195,215,240,0.82)");gr.addColorStop(1,"rgba(120,150,190,0.6)");
    c.fillStyle=d?_D:gr;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
    if(!d){c.fillStyle="rgba(255,255,255,0.48)";c.beginPath();c.ellipse(-r*0.25,-r*0.28,r*0.24,r*0.12,-0.4,0,Math.PI*2);c.fill();c.strokeStyle="rgba(180,200,230,0.2)";c.lineWidth=1;const ra=(f*0.055)%(Math.PI*2);c.beginPath();c.arc(0,0,r*0.6,ra,ra+Math.PI);c.stroke();}
  });}},

  {id:"power_btn",name:"Power Circle",desc:"Classic power symbol",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(160,230,190,0.9)";c.strokeStyle=col;c.lineWidth=2.5;
    const r=hw-3;c.beginPath();c.arc(0,0,r,-Math.PI*0.75,Math.PI*0.75,false);c.stroke();
    c.beginPath();c.moveTo(0,-hw+2);c.lineTo(0,-r*0.35);c.stroke();
  });}},

  {id:"star_5",name:"Stellar Mark",desc:"Five-point star form",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(255,220,140,0.95)";c.fillStyle=col;
    _star(c,5,hw-1,hw*0.42,-Math.PI/2);c.fill();
  });}},

  {id:"octagon",name:"Vault Octagon",desc:"Clean octagon silhouette",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(190,220,255,0.9)";c.fillStyle=col;
    _poly(c,8,hw-1,Math.PI/8);c.fill();
  });}},

  {id:"drift_tear",name:"Drift Tear",desc:"Teardrop falling form",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(170,210,255,0.92)";c.fillStyle=col;
    c.beginPath();c.arc(0,-hw*0.2,hw*0.62,0,Math.PI*2);c.moveTo(-hw*0.15,hw*0.2);c.quadraticCurveTo(0,hw-1,hw*0.15,hw*0.2);c.fill();
  });}},

  {id:"code_frame",name:"Code Frame",desc:"Square bracket silhouette",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(180,240,200,0.9)";c.strokeStyle=col;c.lineWidth=2.5;const g=4;
    c.beginPath();c.moveTo(-hw+g+5,-hw+g);c.lineTo(-hw+g,-hw+g);c.lineTo(-hw+g,hw-g);c.lineTo(-hw+g+5,hw-g);c.stroke();
    c.beginPath();c.moveTo(hw-g-5,-hw+g);c.lineTo(hw-g,-hw+g);c.lineTo(hw-g,hw-g);c.lineTo(hw-g-5,hw-g);c.stroke();
  });}},

  // ═══ EPIC ═══
  {id:"pulse_core",name:"Pulse Core",desc:"Radiating energy core",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(130,200,255,0.95)";const p=0.7+Math.sin(f*0.1)*0.3;
    c.fillStyle=col;c.beginPath();c.arc(0,0,hw*0.45,0,Math.PI*2);c.fill();
    if(!d){for(let i=0;i<3;i++){const r=hw*(0.55+i*0.18);const a=(f*0.06+i*Math.PI*0.66)%(Math.PI*2);
    c.strokeStyle=`rgba(130,200,255,${0.5-i*0.14})`;c.lineWidth=1.2-i*0.28;c.beginPath();c.arc(0,0,r,a,a+Math.PI*1.5);c.stroke();}}
  });}},

  {id:"neon_prism",name:"Neon Prism",desc:"Glowing hexagonal prism",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(100,240,200,0.9)";
    c.strokeStyle=col;c.lineWidth=2.2;_poly(c,6,hw-1,f*0.01);c.stroke();
  });}},

  {id:"halo_ring",name:"Halo Ring",desc:"Elegant glowing halo",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(220,190,255,0.9)";const p=0.8+Math.sin(f*0.07)*0.2;
    c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(0,0,hw-3,0,Math.PI*2);c.stroke();
    if(!d){c.strokeStyle="rgba(255,255,255,0.15)";c.lineWidth=1;c.beginPath();c.arc(0,0,hw-7,0,Math.PI*2);c.stroke();const a=f*0.07;c.fillStyle="rgba(220,190,255,0.7)";c.beginPath();c.arc(Math.cos(a)*(hw-3),Math.sin(a)*(hw-3),2.5,0,Math.PI*2);c.fill();}
  });}},

  {id:"quantum_slice",name:"Quantum Slice",desc:"Parallel offset planes",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(160,210,255,0.9)";const off=Math.sin(f*0.06)*3;
    c.fillStyle=d?_D:"rgba(160,210,255,0.28)";c.beginPath();c.roundRect(-hw+off,-hw,PS-2,PS-4,5);c.fill();
    c.fillStyle=d?_D:"rgba(200,230,255,0.5)";c.beginPath();c.roundRect(-hw-off,-hw+4,PS-2,PS-4,5);c.fill();
    c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.roundRect(-hw,-hw+2,PS-1,PS-4,6);c.stroke();
  });}},

  {id:"eclipse_frame",name:"Eclipse Frame",desc:"Orbiting eclipse ring",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(255,200,120,0.9)";
    c.strokeStyle=col;c.lineWidth=2.8;c.beginPath();c.arc(0,0,hw-2,0,Math.PI*2);c.stroke();
    if(!d){const a=f*0.04;c.fillStyle="rgba(255,200,120,0.8)";c.beginPath();c.arc(Math.cos(a)*(hw-4),Math.sin(a)*(hw-4),4,0,Math.PI*2);c.fill();c.fillStyle="rgba(255,230,160,0.3)";c.beginPath();c.arc(0,0,hw-6,0,Math.PI*2);c.fill();}
  });}},

  {id:"aurora_edge",name:"Aurora Edge",desc:"Rotating chromatic triangle",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(180+(f*1.5)%80);const col=d?_D:`hsl(${h},80%,72%)`;
    c.save();c.rotate(f*0.025);c.strokeStyle=col;c.lineWidth=2.2;_poly(c,3,hw-2,0);c.stroke();
    c.restore();
  });}},

  {id:"binary_pulse",name:"Binary Pulse",desc:"Two orbiting nodes",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(120,220,200,0.9)";const a=f*0.09;const r1=hw*0.45;
    
    if(d){c.fillStyle=_D;c.beginPath();c.arc(-r1,0,4.5,0,Math.PI*2);c.fill();c.beginPath();c.arc(r1,0,4.5,0,Math.PI*2);c.fill();}
    else{c.strokeStyle="rgba(120,220,200,0.22)";c.lineWidth=1;c.beginPath();c.arc(0,0,r1,0,Math.PI*2);c.stroke();
    c.fillStyle=col;c.beginPath();c.arc(Math.cos(a)*r1,Math.sin(a)*r1,5,0,Math.PI*2);c.fill();
    c.fillStyle="rgba(180,240,220,0.7)";c.beginPath();c.arc(Math.cos(a+Math.PI)*(r1*0.6),Math.sin(a+Math.PI)*(r1*0.6),3,0,Math.PI*2);c.fill();}
    
  });}},

  {id:"glass_fang",name:"Glass Fang",desc:"Sharp upward spike",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(200,240,255,0.95)";c.fillStyle=col;
    c.beginPath();c.moveTo(0,-hw);c.lineTo(hw*0.5,hw-3);c.lineTo(0,hw*0.5);c.lineTo(-hw*0.5,hw-3);c.closePath();c.fill();
  });}},

  {id:"frame_box",name:"Frame Box",desc:"Precise hollow square",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(190,210,255,0.9)";
    c.strokeStyle=col;c.lineWidth=2.8;c.beginPath();c.roundRect(-hw+2,-hw+2,PS-4,PS-4,5);c.stroke();
    if(!d){c.strokeStyle="rgba(255,255,255,0.16)";c.lineWidth=1;c.beginPath();c.roundRect(-hw+6,-hw+6,PS-12,PS-12,3);c.stroke();}
  });}},

  {id:"compass_rose",name:"Compass Rose",desc:"Four-direction compass",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(210,230,255,0.9)";c.fillStyle=col;
    for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+f*0.006);
    c.beginPath();c.moveTo(0,-hw+1);c.lineTo(hw*0.3,-hw*0.35);c.lineTo(0,-hw*0.18);c.lineTo(-hw*0.3,-hw*0.35);c.closePath();c.fill();c.restore();}
    c.fillStyle=d?_D:"rgba(200,220,255,0.6)";c.beginPath();c.arc(0,0,4,0,Math.PI*2);c.fill();
  });}},

  {id:"linked_rings",name:"Linked Rings",desc:"Two overlapping rings",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(150,220,255,0.9)";c.strokeStyle=col;c.lineWidth=2.2;
    const r=hw*0.5,ox=hw*0.28;
    c.beginPath();c.arc(-ox,0,r,0,Math.PI*2);c.stroke();c.beginPath();c.arc(ox,0,r,0,Math.PI*2);c.stroke();
  });}},

  {id:"crown",name:"Crown Form",desc:"Minimal crown silhouette",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(255,215,120,0.95)";c.fillStyle=col;
    c.beginPath();c.moveTo(-hw+1,hw-2);c.lineTo(-hw+1,-hw*0.1);c.lineTo(-hw*0.3,-hw+3);c.lineTo(0,-hw*0.3);c.lineTo(hw*0.3,-hw+3);c.lineTo(hw-1,-hw*0.1);c.lineTo(hw-1,hw-2);c.closePath();c.fill();
    if(!d){c.fillStyle="rgba(255,240,180,0.28)";c.beginPath();c.roundRect(-hw+4,hw*0.2,PS-8,4,2);c.fill();}
  });}},

  {id:"pulse_wave",name:"Pulse Wave",desc:"Standing wave form",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(140,230,200,0.9)";c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();
    const amp=hw*0.42;for(let x=-hw;x<=hw;x+=1){const y=Math.sin(x*0.24+f*0.12)*amp;x===-hw?c.moveTo(x,y):c.lineTo(x,y);}
    c.stroke();
  });}},

  {id:"silent_arch",name:"Silent Arch",desc:"Minimal arch doorway",price:500,rarity:"rare",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(200,215,245,0.9)";c.strokeStyle=col;c.lineWidth=2.4;
    c.beginPath();c.moveTo(-hw+3,hw-2);c.lineTo(-hw+3,-hw*0.1);c.arc(0,-hw*0.1,hw-3,-Math.PI,0,false);c.lineTo(hw-3,hw-2);c.stroke();
  });}},

  {id:"comet",name:"Comet Trail",desc:"Asymmetric comet shape",price:1000,rarity:"epic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(220,200,255,0.9)";c.fillStyle=col;
    c.beginPath();c.arc(0,-hw*0.2,hw*0.52,0,Math.PI*2);c.fill();
    c.globalAlpha=0.45;c.fillStyle=d?_D:"rgba(200,180,255,0.7)";
    c.beginPath();c.moveTo(hw*0.4,-hw*0.4);c.lineTo(-hw,hw-2);c.lineTo(hw*0.05,hw*0.2);c.closePath();c.fill();c.globalAlpha=1;
  });}},

  // ═══ LEGENDARY ═══
  {id:"phantom_wisp",name:"Phantom Wisp",desc:"Translucent drifting form",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const a=d?0.9:(0.42+Math.sin(f*0.07)*0.13);
    
    if(!d)_glowColor(c,'#c0bcff',hw+6,0.20*a);
    c.fillStyle=d?`rgba(230,83,102,${a})`:`rgba(210,212,255,${a})`;
    c.beginPath();c.roundRect(-hw,-hw,PS,PS,13);c.fill();
  });}},

  {id:"velvet_spike",name:"Velvet Spike",desc:"Slow oscillating spike",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(260+(f*0.8)%60);const col=d?_D:`hsl(${h},60%,72%)`;c.fillStyle=col;
    const w=hw*0.55;c.beginPath();c.moveTo(0,-hw);c.lineTo(w,(hw-1)*0.3);c.lineTo(w*0.5,hw-1);c.lineTo(-w*0.5,hw-1);c.lineTo(-w,(hw-1)*0.3);c.closePath();c.fill();
    if(!d){c.fillStyle=`hsla(${h+30},70%,82%,0.32)`;c.beginPath();c.moveTo(0,-hw+2);c.lineTo(w*0.48,(hw-1)*0.25);c.lineTo(-w*0.48,(hw-1)*0.25);c.closePath();c.fill();}
  });}},

  {id:"holographic",name:"Holographic Drift",desc:"Shifting chromatic planes",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    if(d){c.fillStyle=_D;c.beginPath();c.roundRect(-hw,-hw,PS,PS,8);c.fill();return;}
    const h=f*2%360;
    for(let i=0;i<3;i++){const off=Math.sin(f*0.08+i*1.2)*4;c.globalAlpha=0.26;c.fillStyle=`hsl(${h+i*60},70%,70%)`;c.beginPath();c.roundRect(-hw+off,-hw+i*1.5,PS,PS-i*3,8);c.fill();}
    c.globalAlpha=1;c.strokeStyle=`hsla(${h},60%,78%,0.58)`;c.lineWidth=1.4;c.beginPath();c.roundRect(-hw,-hw,PS,PS,8);c.stroke();
  });}},

  {id:"aurora_orb",name:"Aurora Orb",desc:"Shifting aurora sphere",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const r=hw-1;const h=f*1.8%360;
    if(d){c.fillStyle=_D;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();return;}
    const gr=c.createRadialGradient(-r*0.3,-r*0.3,1,0,0,r);
    gr.addColorStop(0,`hsl(${h},70%,82%)`);gr.addColorStop(0.5,`hsl(${h+60},60%,65%)`);gr.addColorStop(1,`hsl(${h+120},50%,45%)`);
    c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
    c.fillStyle="rgba(255,255,255,0.4)";c.beginPath();c.ellipse(-r*0.25,-r*0.28,r*0.24,r*0.12,-0.4,0,Math.PI*2);c.fill();
  });}},

  {id:"silent_apex",name:"Silent Apex",desc:"Tall minimal apex triangle",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(210+(f*0.6)%50);const col=d?_D:`hsl(${h},55%,75%)`;
    c.fillStyle=col;_poly(c,3,hw-1,-Math.PI/2+f*0.008);c.fill();
  });}},

  {id:"void_crystal",name:"Void Crystal",desc:"Dark cycling prism",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(220+(f*1.2)%80);const col=d?_D:`hsl(${h},55%,72%)`;
    const gr=c.createLinearGradient(0,-hw,0,hw);gr.addColorStop(0,`hsl(${h},40%,78%)`);gr.addColorStop(0.4,"rgba(240,245,255,0.95)");gr.addColorStop(1,`hsl(${h+40},35%,58%)`);
    c.fillStyle=d?_D:gr;c.beginPath();c.moveTo(0,-hw);c.lineTo(hw*0.7,0);c.lineTo(0,hw);c.lineTo(-hw*0.7,0);c.closePath();c.fill();
  });}},

  {id:"flux_ribbon",name:"Flux Ribbon",desc:"Twisted möbius ribbon",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(f*1.5)%360;const col=d?_D:`hsl(${h},60%,72%)`;c.fillStyle=col;
    const turns=2.5;for(let t=0;t<turns*Math.PI*2;t+=0.09){const r=(hw-2)*(1-t/(turns*Math.PI*2));const a=t+f*0.04;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,1.2,0,Math.PI*2);c.fill();}
    
  });}},

  {id:"liquid_drop",name:"Liquid Drop",desc:"Flowing liquid drop",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=d?0:(200+(f*0.8)%60);const col=d?_D:`hsl(${h},60%,72%)`;c.fillStyle=col;
    c.beginPath();c.arc(0,hw*0.05,hw*0.68,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(-hw*0.22,-hw*0.5);c.quadraticCurveTo(0,-hw+1,hw*0.22,-hw*0.5);c.arc(0,hw*0.05,hw*0.68,Math.PI*1.17,Math.PI*1.83,true);c.closePath();c.fill();
    if(!d){c.fillStyle="rgba(255,255,255,0.33)";c.beginPath();c.ellipse(-hw*0.2,-hw*0.3,hw*0.18,hw*0.1,-0.5,0,Math.PI*2);c.fill();}
  });}},

  {id:"spiral_node",name:"Spiral Node",desc:"Inward spiral path",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(170,200,255,0.9)";c.strokeStyle=col;c.lineWidth=1.8;c.beginPath();
    for(let t=0;t<2.5*Math.PI*2;t+=0.06){const r=(hw-2)*(1-t/(2.5*Math.PI*2));const a=t+f*0.04;t===0?c.moveTo(Math.cos(a)*r,Math.sin(a)*r):c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
    c.stroke();c.fillStyle=col;c.beginPath();c.arc(0,0,2.5,0,Math.PI*2);c.fill();
  });}},

  {id:"orbit_node",name:"Orbit Node",desc:"Dot orbiting a core",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(140,220,200,0.9)";c.fillStyle=col;c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.fill();
    if(!d){c.strokeStyle="rgba(140,220,200,0.2)";c.lineWidth=1;c.beginPath();c.arc(0,0,hw-4,0,Math.PI*2);c.stroke();const a=f*0.1;c.fillStyle="rgba(180,240,220,0.85)";c.beginPath();c.arc(Math.cos(a)*(hw-4),Math.sin(a)*(hw-4),4,0,Math.PI*2);c.fill();}
  });}},

  {id:"twin_blades",name:"Twin Blades",desc:"Two opposing blade forms",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt+frame*0.15,frame,dead,inv,0.4,(c,f,d)=>{
    const col=d?_D:"rgba(220,200,255,0.92)";c.fillStyle=col;
    c.beginPath();c.moveTo(0,-hw+1);c.lineTo(hw*0.25,-hw*0.1);c.lineTo(0,hw*0.6);c.lineTo(-hw*0.25,-hw*0.1);c.closePath();c.fill();
    c.save();c.rotate(Math.PI);c.fillStyle=d?_D:"rgba(200,180,255,0.68)";
    c.beginPath();c.moveTo(0,-hw+1);c.lineTo(hw*0.25,-hw*0.1);c.lineTo(0,hw*0.6);c.lineTo(-hw*0.25,-hw*0.1);c.closePath();c.fill();c.restore();
  });}},

  // ═══ MYTHIC ═══
  {id:"chromatic_hex",name:"Phantom Hex Mythic",desc:"Pulsing rainbow hexagon",price:4000,rarity:"mythic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=(f*2)%360;const col=d?_D:`hsl(${h},75%,68%)`;const p=0.6+Math.sin(f*0.09)*0.4;
    c.strokeStyle=col;c.lineWidth=2.5;_poly(c,6,hw-1,f*0.012);c.stroke();
  });}},

  {id:"supernova",name:"Supernova",desc:"Mythic radiant burst star",price:4000,rarity:"mythic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=(f*1.5)%360;const p=0.5+Math.sin(f*0.08)*0.5;const col=d?_D:`hsl(${h},80%,70%)`;
    if(d){c.fillStyle=_D;_star(c,5,hw-2,hw*0.42,-Math.PI/2);c.fill();return;}
    c.fillStyle=`hsla(${h},70%,65%,0.9)`;_star(c,5,hw-2,hw*0.42,-Math.PI/2+f*0.018);c.fill();
    c.fillStyle=`hsla(${h+60},80%,80%,0.32)`;_star(c,5,(hw-2)*0.6,(hw*0.42)*0.6,-Math.PI/2+f*0.018+Math.PI/5);c.fill();
    c.fillStyle="rgba(255,255,255,0.55)";c.beginPath();c.arc(0,0,3.5,0,Math.PI*2);c.fill();
  });}},

  {id:"infinity_loop",name:"Infinity Loop",desc:"Mythic figure-eight form",price:4000,rarity:"mythic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const col=d?_D:"rgba(180,150,255,0.95)";const p=0.7+Math.sin(f*0.1)*0.3;
    c.strokeStyle=col;c.lineWidth=3;const r=hw*0.42,cx=hw*0.32;
    c.beginPath();c.arc(-cx,0,r,0,Math.PI*2);c.stroke();c.beginPath();c.arc(cx,0,r,0,Math.PI*2);c.stroke();
    if(!d){const a=f*0.12;c.fillStyle="rgba(200,175,255,0.8)";c.beginPath();c.arc(Math.cos(a)*(cx+r*0.5),Math.sin(a)*r*0.5,2.8,0,Math.PI*2);c.fill();}
  });}},

  {id:"nexus_gate",name:"Nexus Gate",desc:"Mythic layered portal rings",price:4000,rarity:"mythic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    const h=(f*1.2)%360;if(d){c.strokeStyle=_D;c.lineWidth=3;c.beginPath();c.arc(0,0,hw-3,0,Math.PI*2);c.stroke();return;}
    for(let i=0;i<4;i++){const r=hw-(i*4);const a=f*(0.04+i*0.012)*(i%2?1:-1);
    c.strokeStyle=`hsla(${h+i*30},70%,68%,${0.9-i*0.15})`;c.lineWidth=2-i*0.3;
    c.beginPath();c.arc(0,0,r,a,a+Math.PI*(1.5+i*0.1));c.stroke();}
    c.fillStyle=`hsla(${h+60},60%,75%,0.24)`;c.beginPath();c.arc(0,0,4,0,Math.PI*2);c.fill();
  });}},

  {id:"singularity",name:"Singularity",desc:"Mythic black hole core",price:4000,rarity:"mythic",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    if(d){c.fillStyle=_D;c.beginPath();c.arc(0,0,hw-2,0,Math.PI*2);c.fill();return;}
    const h=(f*1)%360;const p=0.5+Math.sin(f*0.07)*0.5;
    for(let i=4;i>=0;i--){const r=hw*(0.22+i*0.16);
    c.strokeStyle=`hsla(${h+i*30},70%,62%,${0.8-i*0.12})`;c.lineWidth=1.5-i*0.18;
    const a=f*(0.06+i*0.018)*(i%2?1:-1);c.beginPath();c.arc(0,0,r,a,a+Math.PI*1.6);c.stroke();}
    c.fillStyle="rgba(255,255,255,0.82)";c.beginPath();c.arc(0,0,2.5,0,Math.PI*2);c.fill();
  });}},

  // ═══ SPECIAL ═══
  {id:"sixtyseven",name:"67",desc:"Bold. Iconic. Legendary.",price:2000,rarity:"legendary",
   draw(ctx,px,py,sx,sy,tilt,frame,dead,inv){_S(ctx,px,py,sx,sy,tilt,frame,dead,inv,0,(c,f,d)=>{
    if(d){
      // Death: flat red flash
      c.fillStyle=_D;
      c.font="900 18px 'Orbitron',sans-serif";
      c.textAlign="center";c.textBaseline="middle";
      c.fillText("67",0,1);
      return;
    }

    // Very subtle float
    const fy=Math.sin(f*0.042)*1.6;

    // ── Helper: draw one bold 3D digit ─────────────────────────
    // x offset, color scheme {body, shadow, shine, mid}
    function draw3DDigit(text, ox, bodyCol, shadowCol, shineCol) {
      c.save();
      c.translate(ox, fy);

      // Drop shadow (offset down-right)
      c.fillStyle = shadowCol;
      c.font = "900 22px 'Orbitron',sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, 1.5, 2.2);

      // Main body
      c.fillStyle = bodyCol;
      c.fillText(text, 0, 0);

      // Shine highlight — top-left white stripe, clipped to text area
      // We use a gradient overlay drawn on top with globalCompositeOperation
      const shineGr = c.createLinearGradient(-9,-13,4,2);
      shineGr.addColorStop(0, shineCol);
      shineGr.addColorStop(0.45, "rgba(255,255,255,0)");
      c.fillStyle = shineGr;
      c.fillText(text, 0, 0);

      // Inner depth line (gives 3D carved feeling)
      c.strokeStyle = shadowCol;
      c.lineWidth = 0.6;
      c.fillStyle = "transparent";
      c.font = "900 22px 'Orbitron',sans-serif";

      c.restore();
    }

    // ── Draw "6" — bold blue ────────────────────────────────────
    draw3DDigit(
      "6", -8.5,
      "#3fb3e8",              // vivid sky blue body
      "rgba(20,80,140,0.75)", // dark blue shadow
      "rgba(255,255,255,0.55)" // white shine
    );

    // ── Draw "7" — bold red ─────────────────────────────────────
    draw3DDigit(
      "7", 8.5,
      "#e84040",              // bold red body
      "rgba(120,15,15,0.75)", // dark red shadow
      "rgba(255,255,255,0.5)" // white shine
    );

    // ── Ambient glow pulse behind the whole skin ────────────────
    const pulse = 0.22 + Math.sin(f*0.055)*0.1;
    _glowColor(c,'#8888ff', hw+2, pulse);

  });}},
];

