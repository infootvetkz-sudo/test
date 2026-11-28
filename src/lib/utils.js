// Storage is per-browser only (prototype). Replace with a real backend later.
export const KEY = 'nwz-state-v1';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
// If the browser storage is full (photos are large), keep the profile and chats without photos instead of losing everything.
export const save = (s) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return; } catch (e) {}
  try {
    const lite = { ...s,
      me: s.me ? { ...s.me, photos: (s.me.photos || []).slice(0, 1) } : s.me,
      chats: (s.chats || []).map(c => ({ ...c, msgs: c.msgs.map(({ img, ...m }) => (img ? { ...m, t: m.t || '📷' } : m)) })) };
    localStorage.setItem(KEY, JSON.stringify(lite));
  } catch (e) {}
};

/* ---------- Small UI atoms ---------- */
export const cx = (...a) => a.filter(Boolean).join(' ');
export const nowTime = () => { const d = new Date(); return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0'); };
