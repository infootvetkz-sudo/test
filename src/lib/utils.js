// Storage is per-browser only (prototype). Replace with a real backend later.
export const KEY = 'nwz-state-v1';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
export const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };

/* ---------- Small UI atoms ---------- */
export const cx = (...a) => a.filter(Boolean).join(' ');
export const nowTime = () => { const d = new Date(); return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0'); };
