// ── Obstacle constructors & pattern picker ─────────────────────
import { OH, OW, LANES, laneX, CH, PS } from '../constants/index.js';
import { LW, PY } from "../constants/index.js";
// ── Obstacles & patterns ──────────────────────────────────────
function makeObs(lane) {
  return { x:laneX(lane), y:-OH-10, lane, nearMissed:false,
           driftBase:laneX(lane), driftPhase:Math.random()*Math.PI*2,
           driftAmp:26, driftSpeed:0.035, type:"normal" };
}

// Mover: patrols smoothly between exactly TWO lanes at a medium speed
// Creates tension and near-miss moments — smooth, predictable, skill-readable
// laneA / laneB = the two lane centers it bounces between
// patrolT = normalized 0→1 progress between lanes (eased with smoothstep)
// patrolDir = +1 or -1 (which direction currently traveling)
// patrolSpeed = fraction of lane distance crossed per ms (medium pace)
function makeMover() {
  // Pick two distinct adjacent lanes to patrol between
  const laneA = Math.floor(Math.random() * (LANES - 1)); // 0 or 1 for 3-lane grid
  const laneB = laneA + 1;
  const o = makeObs(laneA);
  o.type        = "mover";
  o.laneA       = laneA;
  o.laneB       = laneB;
  o.patrolT     = Math.random();            // start at a random point in the patrol
  o.patrolDir   = Math.random() < 0.5 ? 1 : -1; // random initial direction
  // Medium speed: ~1.8-2.5 seconds to fully cross one lane gap
  o.patrolSpeed = 0.00040 + Math.random() * 0.00020;
  o.x           = laneX(laneA) + o.patrolT * (laneX(laneB) - laneX(laneA));
  // Zero legacy drift fields so old code paths don't interfere
  o.driftAmp = 0; o.driftSpeed = 0; o.driftPhase = 0; o.driftBase = o.x;
  return o;
}

// Smoothstep easing — makes patrol decelerate at lane edges for cinematic feel
 function smoothstep(t) { return t * t * (3 - 2 * t); }

// Small cube — falls from above OR rises from below
// Hitbox is ultra-precise — cHalf = 2.2px (visual sz=13, hitbox is ~34% of visual width)
// Even smaller than the coin pickup radius (CR=10px) — feels extremely fair to dodge
function makeSmall(lane, dir_a) {
  const dir=dir_a===undefined?"down":dir_a;
  const sz = 13;
  const startY = dir==="down" ? -sz-8 : CH+sz+8;
  return {
    x: laneX(lane), y: startY, lane,
    nearMissed: false, type: "small", dir,
    w: sz, h: sz,
    // cHalf: true collision half-extent — significantly smaller than coin pickup radius
    // Coin pickup radius ≈ CR(10) = 10px. Small cube cHalf = 2.2px — even tighter, extremely precise
    cHalf: 2.2,
    driftBase:laneX(lane), driftPhase:0, driftAmp:0, driftSpeed:0,
  };
}

// Two-lane block: covers two adjacent lanes — same height as normal block, just double-wide
// Appears from score 2000+. Spawns centered between two lanes.
// Visual: a single solid premium block spanning two lanes — player must dodge to the remaining lane.
function makeTall(lane) {
  // Span two lanes: left=lane 0+1, right=lane 1+2 — pick whichever lane is passed in
  // Center the block between lane and lane+1 (clamped so it never exceeds canvas)
  const lane2 = Math.min(lane, LANES-2); // ensure second lane exists
  const x = (laneX(lane2) + laneX(lane2+1)) / 2; // center between two lanes
  const w = LW * 2 - 8;   // two full lanes minus a small gap on each side
  const h = OH;            // same height as normal block — a real block, not a bar
  return {
    x, y: -h-8, lane: lane2,
    nearMissed: false, type: "tall",
    w, h,
    driftBase:x, driftPhase:0, driftAmp:0, driftSpeed:0,
  };
}

// Spinner: rotates as it falls — appears from 2500+ score
// Visual: rotating diamond/cross shape — the rotation makes it distinctive
// Hitbox: circular radius (fairest for a rotating object — no invisible corners)
// rotSpeed is slow-medium so the rotation is readable, not a blur
function makeSpinner(lane) {
  const sz = OH * 1.15;  // slightly larger than normal block
  return {
    x: laneX(lane), y: -sz-8, lane,
    nearMissed: false, type: "spinner",
    rot: Math.random()*Math.PI*2,          // random start angle
    rotSpeed: (0.06 + Math.random()*0.05)* (Math.random()<0.5?1:-1), // CW or CCW, slightly more dynamic
    w: sz, h: sz,
    // circR: circular collision radius — fair for a rotating shape
    circR: sz * 0.38,   // ~9.5px radius — inscribed circle of the visual
    driftBase:laneX(lane), driftPhase:0, driftAmp:0, driftSpeed:0,
  };
}

const PATTERNS = {
  single()     { return [Math.floor(Math.random()*LANES)]; },
  zigzag(s)    { return [[0,2,1,0,2,1][s%6]]; },
  wall()       { const g=Math.floor(Math.random()*LANES); return [0,1,2].filter(l=>l!==g); },
  wave()       { return [0,1,2].sort(()=>Math.random()-0.5); },
  cross()      { return [0,2]; },
};

// Phase-aware pattern picker — returns { lanes, mover, smalls, extras, isWall }
// extras: array of {lane, tall|spinner} for new obstacle types
// Score thresholds:
//   movers:  1200+  (smooth side-to-side)
//   tall:    2000+  (wide horizontal bars)
//   spinner: 2500+  (rotating diamonds)
function pickPattern(lv, step, phase, g) {
  const r  = Math.random();
  const sc = g?.score || 0;
  let lanes, mover=false, smalls=[], extras=[], isWall=false;
  const wallBlocked = (g?.wallCooldown||0) > 0;

  // ── 0→1000: EASY — singles & zigzag only, no specials ─────────
  if (sc < 1000) {
    if (wallBlocked || sc < 400) {
      lanes = r < 0.65 ? PATTERNS.single() : PATTERNS.zigzag(step);
    } else {
      lanes = r < 0.50 ? PATTERNS.single()
            : r < 0.80 ? PATTERNS.zigzag(step)
            : PATTERNS.wall();
      isWall = lanes.length > 1;
    }
    // No movers yet — they start at 1200
  }

  // ── 1000→2000: MEDIUM — walls + movers from 1200 ──────────────
  else if (sc < 2000) {
    if (wallBlocked) {
      lanes = r < 0.60 ? PATTERNS.single() : PATTERNS.zigzag(step);
    } else {
      const t = (sc-1000)/1000;
      const wallChance = 0.15 + t*0.10;
      lanes = r < 0.38 ? PATTERNS.single()
            : r < 0.68 ? PATTERNS.zigzag(step)
            : r < 0.68+wallChance ? PATTERNS.wall()
            : PATTERNS.cross();
      isWall = lanes.length > 1;
    }
    // Movers from 1200 — smooth, predictable, low rate at first
    if (sc >= 1200 && !wallBlocked && lanes.length===1) {
      const moverChance = Math.min(0.14, (sc - 1200) / 8000 + 0.05);
      mover = Math.random() < moverChance;
    }
    // Small cubes from 1400
    if (!wallBlocked && sc > 1400 && Math.random()<0.16)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"down"});
  }

  // ── 2000→3000: MED-HARD — wide bars join the mix ──────────────
  else if (sc < 3000) {
    if (wallBlocked) {
      lanes = r < 0.55 ? PATTERNS.single() : PATTERNS.zigzag(step);
    } else {
      lanes = r < 0.25 ? PATTERNS.single()
            : r < 0.50 ? PATTERNS.zigzag(step)
            : r < 0.74 ? PATTERNS.wall()
            : PATTERNS.cross();
      isWall = lanes.length > 1;
    }
    // Movers — ramping up
    if (!wallBlocked && lanes.length===1) {
      const moverChance = Math.min(0.18, (sc - 2000) / 5000 + 0.10);
      mover = Math.random() < moverChance;
    }
    if (!wallBlocked && Math.random()<0.22)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"down"});
    // Wide horizontal bars from 2000 — moderate rate
    if (!wallBlocked && Math.random()<0.14)
      extras.push({lane:Math.floor(Math.random()*LANES), tall:true});
  }

  // ── 3000→5000: HARD — spinners join at 2500 ────────────────────
  else if (sc < 5000) {
    if (wallBlocked) {
      lanes = r < 0.50 ? PATTERNS.single() : PATTERNS.zigzag(step);
    } else {
      lanes = r < 0.15 ? PATTERNS.single()
            : r < 0.35 ? PATTERNS.zigzag(step)
            : r < 0.58 ? PATTERNS.wall()
            : r < 0.78 ? PATTERNS.cross()
            : PATTERNS.wave();
      isWall = lanes.length > 1;
    }
    if (!wallBlocked && lanes.length===1)
      mover = Math.random() < 0.16;
    if (!wallBlocked && Math.random()<0.30)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"down"});
    if (!wallBlocked && Math.random()<0.14)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"up"});
    if (!wallBlocked && Math.random()<0.16)
      extras.push({lane:Math.floor(Math.random()*LANES), tall:true});
    // Spinners from 2500 (already in this band)
    if (!wallBlocked && Math.random()<0.10)
      extras.push({lane:Math.floor(Math.random()*LANES), spinner:true});
  }

  // ── 5000+: HARD+ — everything maxed ────────────────────────────
  else {
    if (wallBlocked) {
      lanes = r < 0.45 ? PATTERNS.single() : PATTERNS.zigzag(step);
    } else {
      lanes = r < 0.10 ? PATTERNS.single()
            : r < 0.28 ? PATTERNS.zigzag(step)
            : r < 0.52 ? PATTERNS.wall()
            : r < 0.72 ? PATTERNS.cross()
            : PATTERNS.wave();
      isWall = lanes.length > 1;
    }
    if (!wallBlocked && lanes.length===1)
      mover = Math.random() < 0.18;
    if (!wallBlocked && Math.random()<0.38)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"down"});
    if (!wallBlocked && Math.random()<0.20)
      smalls.push({lane:Math.floor(Math.random()*LANES), dir:"up"});
    if (!wallBlocked && Math.random()<0.20)
      extras.push({lane:Math.floor(Math.random()*LANES), tall:true});
    if (!wallBlocked && Math.random()<0.15)
      extras.push({lane:Math.floor(Math.random()*LANES), spinner:true});
  }

  return { lanes, mover, smalls, extras, isWall };
}


export { makeObs, makeMover, makeSmall, makeTall, makeSpinner, PATTERNS, pickPattern };
