// ── Audio engine (Web Audio API) ───────────────────────────────
function createAudio() {
  let ctx=null, gVol=null, lp=null, hp=null, comp=null;
  let slowMoActive=false;

  // ── CALM track nodes ─────────────────────────────────────────
  let calmInt=null;
  let cPadG=null, cArpG=null, cBassG=null, cAtmG=null;

  // ── INTENSE track nodes ───────────────────────────────────────
  let intInt=null;
  let iLeadG=null, iArpG=null, iBassG=null, iPercG=null, iPadG=null;

  // ── MASTERY track nodes ───────────────────────────────────────
  let mastInt=null;
  let mLeadG=null, mBassG=null, mPercG=null, mAtmG=null;

  let phase=1; // 1=calm 2=intense 3=mastery

  // Shared chord loop — same identity in both tracks
  const CHORDS=[
    [196,247,294,392],   // Gm
    [220,262,330,440],   // Am
    [165,196,247,330],   // F
    [175,220,262,349],   // Gm/F
  ];

  function ac() {
    if (!ctx) {
      ctx=new(window.AudioContext||window.webkitAudioContext)();
      // High-pass: cut mud below 36Hz
      hp=ctx.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=36;
      // Low-pass: warmth filter
      lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=940; lp.Q.value=0.6;
      // Soft limiter — prevents clipping when layers build up
      comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-10; comp.knee.value=10;
      comp.ratio.value=3; comp.attack.value=0.004; comp.release.value=0.18;
      // Master volume — raised from 0.62 to 0.88
      gVol=ctx.createGain(); gVol.gain.value=0.88;
      hp.connect(lp); lp.connect(comp); comp.connect(gVol); gVol.connect(ctx.destination);
    }
    if (ctx.state==="suspended") ctx.resume();
    return ctx;
  }

  // ── SFX helper ────────────────────────────────────────────────
  function osc(freq,type,dur,vol_a,delay_a,det_a) {
    const vol=vol_a===undefined?0.07:vol_a; const delay=delay_a===undefined?0:delay_a; const det=det_a===undefined?0:det_a;
    try {
      const c=ac(), t=c.currentTime+delay;
      const o=c.createOscillator(), g=c.createGain();
      o.connect(g); g.connect(gVol||c.destination);
      o.type=type; o.frequency.value=freq; o.detune.value=det;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(vol,t+0.005);
      g.gain.exponentialRampToValueAtTime(0.001,t+dur);
      o.start(t); o.stop(t+dur);
    } catch {}
  }
  function chordPad(freqs,vol_a,dur_a){
    const vol=vol_a===undefined?0.018:vol_a; const dur=dur_a===undefined?1.6:dur_a;
    freqs.forEach((f,i)=>osc(f/2,"sine",dur,vol,i*0.014));
  }

  // ── Note helper used by both tracks ──────────────────────────
  function note(freq,type,dur,vol,dest,t,det_a){
    const det=det_a===undefined?0:det_a;
    try {
      const c=ac();
      const o=c.createOscillator(), g=c.createGain();
      o.type=type; o.frequency.value=freq; o.detune.value=det;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(vol,t+0.005);
      g.gain.exponentialRampToValueAtTime(0.001,t+dur);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t+dur+0.01);
    } catch {}
  }

  // ══════════════════════════════════════════════════════════════
  // CALM TRACK — atmospheric synthwave, pads + gentle arp + sub
  // ══════════════════════════════════════════════════════════════
  function startCalmTrack(c) {
    //if(cPadG) return;
    if(cPadG){
  try{
    cPadG.disconnect();
    cArpG.disconnect();
    cBassG.disconnect();
    cAtmG.disconnect();
  } catch {}
}
    const n0=c.currentTime;

    cPadG =c.createGain(); cPadG.gain.value =0.4;    cPadG.connect(hp);
    cArpG =c.createGain(); cArpG.gain.value =0.4;    cArpG.connect(hp);
    cBassG=c.createGain(); cBassG.gain.value=0.4;    cBassG.connect(hp);
    cAtmG =c.createGain(); cAtmG.gain.value =0.4;    cAtmG.connect(hp);

    // Fade-in: snappier — audible within 2s, full presence by 5s
    cPadG.gain.linearRampToValueAtTime(0.72, n0+0.1);
    cBassG.gain.linearRampToValueAtTime(0.60, n0+0.1);
    cArpG.gain.linearRampToValueAtTime(0.36, n0+0.1);
    cAtmG.gain.linearRampToValueAtTime(0.42, n0+0.1);

    let step=0, ci=0;
    calmInt=setInterval(()=>{
      try {
        const t=c.currentTime, ch=CHORDS[ci];

        // PAD layer — octave-down long sine sustain chords
        if(step%4===0) {
          ch.forEach(freq=>{
            note(freq/2,"sine",1.65,0.055,cPadG,t);
          });
          // ATMOSPHERE — detuned 8 cents for width
          ch.forEach(freq=>{
            note(freq/2,"sine",1.90,0.035,cAtmG,t,8);
          });
        }

        // BASS — sub root, every 2 steps
        if(step%2===0) {
          note(ch[0]/4,"sine",0.38,0.22,cBassG,t);
        }

        // ARP — main melody, sine, same chord tones
        note(ch[step%ch.length],"sine",0.22,0.065,cArpG,t);

        // Soft upper harmony every 4 steps (5th above arp note)
        if(step%4===2) {
          note(ch[step%ch.length]*1.5,"sine",0.18,0.028,cArpG,t);
        }

        step++; if(step%8===0) ci=(ci+1)%CHORDS.length;
      } catch {}
    },175);
  }

  // ══════════════════════════════════════════════════════════════
  // INTENSE TRACK — competitive focused synthwave
  // Tighter rhythm, driving bass, brighter lead, sharp perc pulse
  // Same chord loop — musical identity preserved
  // ══════════════════════════════════════════════════════════════
  function startIntenseTrack(c) {
    if(iLeadG) return;
    const n0=c.currentTime;

    iLeadG=c.createGain(); iLeadG.gain.value=0.4; iLeadG.connect(hp);
    iArpG =c.createGain(); iArpG.gain.value =0.4; iArpG.connect(hp);
    iBassG=c.createGain(); iBassG.gain.value=0.4; iBassG.connect(hp);
    iPercG=c.createGain(); iPercG.gain.value=0.4; iPercG.connect(hp);
    iPadG =c.createGain(); iPadG.gain.value =0.4; iPadG.connect(hp);

    // Staggered ramp-in OVER 10s — matches calm fade duration
    // Starts silent; fully present only after calm is gone
    iBassG.gain.linearRampToValueAtTime(0.70, n0+4.0);
    iPercG.gain.linearRampToValueAtTime(0.58, n0+6.0);
    iArpG.gain.linearRampToValueAtTime(0.42,  n0+7.5);
    iLeadG.gain.linearRampToValueAtTime(0.55, n0+9.0);
    iPadG.gain.linearRampToValueAtTime(0.30,  n0+10.0);

    // Open LP filter gradually — matches transition window
    lp.frequency.linearRampToValueAtTime(1200, n0+10.0);

    let step=0, ci=0;
    // Intense track runs at DOUBLE step rate (87ms) — same melody, twice the drive
    intInt=setInterval(()=>{
      try {
        const t=c.currentTime, ch=CHORDS[ci];

        // BASS — punchy sawtooth root, every step for drive
        {
          // Sub sine
          note(ch[0]/4,"sine",0.20,0.32,iBassG,t);
          // Triangle octave up for presence
          note(ch[0]/2,"triangle",0.12,0.18,iBassG,t,-3);
        }

        // LEAD — bright sine melody, same chord tones as calm arp
        // Uses the full chord array but at normal octave (not half)
        note(ch[step%ch.length],"sine",0.16,0.08,iLeadG,t);

        // ARP — faster 8th-note pattern: uses consecutive chord tones
        {
          const arpNote=ch[step%ch.length]*1.0;
          note(arpNote,"sine",0.12,0.042,iArpG,t);
        }

        // PAD — sparse sustained chord every 4 steps for atmosphere
        if(step%4===0) {
          ch.forEach(freq=>{
            note(freq/2,"sine",1.4,0.042,iPadG,t);
          });
        }

        // PERC — two-layer rhythmic pulse
        // On-beat: click
        if(step%2===0) {
          note(3200+Math.random()*400,"sine",0.045,0.06,iPercG,t);   // hi-hat
          note(ch[0]/2,"sine",0.08,0.14,iPercG,t);                    // thump
        }
        // Off-beat: lighter accent
        if(step%4===2) {
          note(1600,"sine",0.038,0.048,iPercG,t);
        }
        // Every 8 steps: soft snare-like impact
        if(step%8===0 && step>0) {
          note(220,"sawtooth",0.06,0.055,iPercG,t);
          note(180,"sine",0.07,0.065,iPercG,t,5);
        }

        step++; if(step%16===0) ci=(ci+1)%CHORDS.length;
      } catch {}
    },87); // 87ms = snappy tight rhythm
  }

  // ══════════════════════════════════════════════════════════════
  // MASTERY TRACK — survival phase, powerful cinematic synthwave
  // Faster arp, driving bass pulse, bigger perc, wide atmosphere
  // Same chord loop — identity preserved through all three phases
  // ══════════════════════════════════════════════════════════════
  function startMasteryTrack(c) {
    if(mLeadG) return;
    const n0=c.currentTime;

    mLeadG=c.createGain(); mLeadG.gain.value=0.4; mLeadG.connect(hp);
    mBassG=c.createGain(); mBassG.gain.value=0.4; mBassG.connect(hp);
    mPercG=c.createGain(); mPercG.gain.value=0.4; mPercG.connect(hp);
    mAtmG =c.createGain(); mAtmG.gain.value =0.4; mAtmG.connect(hp);

    // Ramp in over 6s — bass first, then perc, then lead, then atm
    mBassG.gain.linearRampToValueAtTime(0.80, n0+2.0);
    mPercG.gain.linearRampToValueAtTime(0.72, n0+3.5);
    mLeadG.gain.linearRampToValueAtTime(0.62, n0+5.0);
    mAtmG.gain.linearRampToValueAtTime(0.50,  n0+6.0);

    // Brighten the filter further for a crisp, powerful feel
    lp.frequency.linearRampToValueAtTime(1400, n0+6.0);

    let step=0, ci=0;
    // 62ms per step = 16 steps/sec — fastest, most driven rhythm
    mastInt=setInterval(()=>{
      try {
        const t=c.currentTime, ch=CHORDS[ci];

        // BASS — punchy on every step, double-layered
        {
          note(ch[0]/4,"sine",    0.16, 0.38, mBassG, t);
          note(ch[0]/2,"triangle",0.10, 0.22, mBassG, t, -6);
        }

        // LEAD — melody at 2x octave for brightness + clarity
        note(ch[step%ch.length]*2,"sine",0.13,0.055,mLeadG,t);

        // Counter-melody: offset by 2 steps creates tension
        if(step%2===1) {
          note(ch[(step+2)%ch.length]*2,"sine",0.10,0.032,mLeadG,t);
        }

        // ATMOSPHERE — detuned pad every 4 steps
        if(step%4===0) {
          ch.forEach(freq=>{
            note(freq/2,"sine",1.2,0.048,mAtmG,t);
            note(freq/2,"sine",1.2,0.028,mAtmG,t,12);  // +12 cents for width
          });
        }

        // PERC — layered aggressive pulse
        // Tight hi-hat every step
        note(3400+Math.random()*400,"sine",0.038,0.068,mPercG,t);
        // Thump on beats 0,4,8,12
        if(step%4===0) {
          note(ch[0]/2,"sine",0.12,0.18,mPercG,t);
        }
        // Snare on beats 2,6,10,14
        if(step%4===2) {
          note(220,"sawtooth",0.07,0.072,mPercG,t);
          note(280,"sine",    0.07,0.065,mPercG,t,8);
        }
        // Hard accent every 8 steps — cinematic pulse
        if(step%8===0 && step>0) {
          note(ch[0]/4,"sine",0.22,0.28,mBassG,t);   // bass drop accent
          note(3000,"sine",0.04,0.06,mPercG,t);        // bright click
        }

        step++; if(step%16===0) ci=(ci+1)%CHORDS.length;
      } catch {}
    },62);
  }

  return {
    // ── SFX ──────────────────────────────────────────────────
    tap()      { osc(540,"sine",0.04,0.05); osc(810,"sine",0.025,0.022,0.015); },
    nearMiss() {
      // Primary impact tone
      osc(780,"sine",0.08,0.13);
      // Sharp high accent
      osc(1320,"sine",0.045,0.06,0.018);
      // Low body resonance
      osc(220,"sine",0.12,0.08,0.008);
      // Chord swell — feels like "whew"
      try {
        const c=ac(), t=c.currentTime+0.02;
        [330,415,523].forEach((f,i)=>{
          const o=c.createOscillator(),g=c.createGain();
          o.type="sine"; o.frequency.value=f;
          g.gain.setValueAtTime(0,t+i*0.012);
          g.gain.linearRampToValueAtTime(0.04,t+i*0.012+0.015);
          g.gain.exponentialRampToValueAtTime(0.001,t+0.22);
          o.connect(g); g.connect(gVol||c.destination); o.start(t+i*0.012); o.stop(t+0.25);
        });
      } catch {}
    },
    hurt()     { osc(200,"sine",0.12,0.13); osc(140,"sine",0.15,0.10,0.025,-8); },
    death()    { osc(90,"sine",0.55,0.22); osc(62,"sine",0.65,0.16,0.05); osc(180,"sawtooth",0.15,0.06); osc(90,"sine",0.9,0.08,0.1,-12); },
    speedUp()  {
      try {
        const c=ac(), t=c.currentTime;
        const o=c.createOscillator(), g=c.createGain();
        o.type="sine"; o.frequency.setValueAtTime(80,t); o.frequency.linearRampToValueAtTime(110,t+0.6);
        g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.025,t+0.15); g.gain.linearRampToValueAtTime(0,t+0.7);
        o.connect(g); g.connect(gVol||c.destination); o.start(t); o.stop(t+0.75);
      } catch {}
    },
    coin()    { osc(1050,"sine",0.045,0.14); osc(1400,"sine",0.038,0.08,0.012); osc(1800,"sine",0.022,0.04,0.025); },
    buy()     { osc(520,"sine",0.04,0.07); osc(660,"sine",0.04,0.07,0.022); osc(780,"sine",0.035,0.06,0.045); },
    uiClick() { osc(480,"sine",0.03,0.04); },
    checkpoint() {
      // Rising 4-note triumphant swell
      try {
        const c=ac(), t=c.currentTime;
        [[440,0],[554,0.07],[659,0.14],[880,0.22]].forEach(([freq,delay])=>{
          const o=c.createOscillator(),g=c.createGain();
          o.type="sine"; o.frequency.value=freq;
          g.gain.setValueAtTime(0,t+delay);
          g.gain.linearRampToValueAtTime(0.09,t+delay+0.03);
          g.gain.exponentialRampToValueAtTime(0.001,t+delay+0.4);
          o.connect(g); g.connect(gVol||c.destination);
          o.start(t+delay); o.stop(t+delay+0.45);
        });
        [220,277,330].forEach((freq,i)=>{
          const o=c.createOscillator(),g2=c.createGain();
          o.type="sine"; o.frequency.value=freq;
          g2.gain.setValueAtTime(0,t+0.05+i*0.04);
          g2.gain.linearRampToValueAtTime(0.04,t+0.15);
          g2.gain.exponentialRampToValueAtTime(0.001,t+0.9);
          o.connect(g2); g2.connect(gVol||c.destination);
          o.start(t+0.05); o.stop(t+1.0);
        });
      } catch {}
    },

    startSlowMo() {
      if(!ctx||slowMoActive) return; slowMoActive=true;
      try {
        const now=ctx.currentTime;
        lp.frequency.cancelScheduledValues(now);
        lp.frequency.linearRampToValueAtTime(280,now+0.30);
        gVol.gain.linearRampToValueAtTime(0.55,now+0.30);
      } catch {}
    },
    stopSlowMo() {
      if(!ctx||!slowMoActive) return; slowMoActive=false;
      try {
        const now=ctx.currentTime;
        lp.frequency.linearRampToValueAtTime(intensified?1200:940,now+0.45);
        gVol.gain.linearRampToValueAtTime(0.88,now+0.45);
      } catch {}
    },

    // ── MUSIC ────────────────────────────────────────────────
   startMusic() {
  try {
    const c=ac(); 
    c.resume?.();
    this.stopMusic();
    intensified=false;
    startCalmTrack(c);


  } catch {}
},

    goIntense() {
      if(!ctx||phase>=2) return;
      phase=2;
      try {
        const c=ac(), n=ctx.currentTime;
        const FADE=10.0; // total crossfade duration in seconds

        // Fade calm layers out — staggered so it feels like the song dissolving
        if(cArpG)  cArpG.gain.linearRampToValueAtTime(0, n+FADE*0.55);
        if(cBassG) cBassG.gain.linearRampToValueAtTime(0, n+FADE*0.65);
        if(cPadG)  cPadG.gain.linearRampToValueAtTime(0, n+FADE*0.80);
        if(cAtmG)  cAtmG.gain.linearRampToValueAtTime(0, n+FADE*0.95);
        setTimeout(()=>{ if(calmInt){clearInterval(calmInt);calmInt=null;} }, (FADE+1)*1000);

        // Start intense track — its own internal ramp matches the fade window
        startIntenseTrack(c, FADE);
      } catch {}
    },

    goMastery() {
      if(!ctx||phase>=3) return;
      phase=3;
      try {
        const c=ac(), n=ctx.currentTime;
        const FADE=8.0;

        // Fade intense layers out — staggered
        if(iArpG)  iArpG.gain.linearRampToValueAtTime(0, n+FADE*0.50);
        if(iLeadG) iLeadG.gain.linearRampToValueAtTime(0, n+FADE*0.60);
        if(iBassG) iBassG.gain.linearRampToValueAtTime(0, n+FADE*0.70);
        if(iPadG)  iPadG.gain.linearRampToValueAtTime(0, n+FADE*0.80);
        if(iPercG) iPercG.gain.linearRampToValueAtTime(0, n+FADE*0.95);
        setTimeout(()=>{ if(intInt){clearInterval(intInt);intInt=null;} }, (FADE+1)*1000);

        // Start mastery track — ramp matches the fade window
        startMasteryTrack(c, FADE);
      } catch {}
    },

    updateIntensity() {},
    stopMusic() {
      if(calmInt)  { clearInterval(calmInt);  calmInt=null;  }
      if(intInt)   { clearInterval(intInt);   intInt=null;   }
      if(mastInt)  { clearInterval(mastInt);  mastInt=null;  }
      cPadG=null; cArpG=null; cBassG=null; cAtmG=null;
      iLeadG=null; iArpG=null; iBassG=null; iPercG=null; iPadG=null;
      mLeadG=null; mBassG=null; mPercG=null; mAtmG=null;
      phase=1; slowMoActive=false;
    },
    setVolume(f) {
      if(!gVol||!ctx) return;
      try { gVol.gain.linearRampToValueAtTime(0.88*f, ctx.currentTime+0.28); } catch {}
    },
  };
}
// ═══════════════════════════════════════════════════════════════
// APP
// ═══════════════════════════════════════════════════════════════

// Rarity config — drives shop card borders, glows, badges
// Must be defined BEFORE App so it's available inside the component

export { createAudio };
