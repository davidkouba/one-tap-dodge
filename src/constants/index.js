// ── Game constants & defaults ──────────────────────────────────
export const LANES = 3;
export const CH    = 600;
export const PS    = 36;
export const OH    = 22;
export const CR    = 10;
export const PY    = CH - 100;
export const LW    = 110;
export const CW    = LANES * LW;
export const OW    = 80;

export function laneX(i) { return LW / 2 + i * LW; }

export const SAVE_KEY = "otd_v8";

export const DEF = {
  coins:0, best:0, equipped:"classic", owned:["classic"],
  musicEnabled:true, sfxEnabled:true, vibrationEnabled:true,
  ownedThemes:["dark"], theme:"dark",
  ownedTrails:["none"], trail:"none",
  totalGames:0, totalCoins:0,
  totalNearMisses:0, totalObstacles:0, totalPlaySecs:0,
};
