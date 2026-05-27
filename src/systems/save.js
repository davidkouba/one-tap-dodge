// ── Save / localStorage system ─────────────────────────────────
import { SAVE_KEY, DEF } from '../constants/index.js';

// ── Save ──────────────────────────────────────────────────────

function loadSave() { try { const v=localStorage.getItem(SAVE_KEY); return v?{...DEF,...JSON.parse(v)}:{...DEF}; } catch { return {...DEF}; } }
function writeSave(d) { try { localStorage.setItem(SAVE_KEY,JSON.stringify(d)); } catch {} }


export { loadSave, writeSave };
