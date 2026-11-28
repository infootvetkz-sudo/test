import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from '../lib/data.js';
import { load, save, cx, nowTime } from '../lib/utils.js';

export function Avatar({ user, size = 48, photo }) {
  const initials = user.name.slice(0, 1);
  if (photo) return <img src={photo} alt="" className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />;
  return (
    <div className="photo-grad rounded-full grid place-items-center text-white font-display shrink-0" style={{ width: size, height: size, '--g1': user.g[0], '--g2': user.g[1], fontSize: size * 0.4 }}>
      {initials}
    </div>
  );
}

export function Chip({ on, children, onClick, small }) {
  return (
    <button type="button" onClick={onClick}
      className={cx('border rounded-full transition-colors', small ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm', on ? 'chip-on' : 'border-line text-ink bg-surface hover:border-accent')}>
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return <label className="flex flex-col gap-1.5"><span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>{children}</label>;
}
export const inputCls = 'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-ink outline-none focus:border-accent';

export function Toggle({ on, onChange, label, id }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={cx('relative w-11 h-6 rounded-full transition-colors shrink-0', on ? 'bg-accent' : 'bg-line')}>
      <span className={cx('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-surface shadow transition-transform', on && 'translate-x-5')} />
    </button>
  );
}

/* ---------- Mode-specific field editors (shared by onboarding & profile) ---------- */
export function ModeFields({ mode, data, set, t, noteAction }) {
  const toggleIn = (key, val) => {
    const arr = data[key] || [];
    set({ ...data, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] });
  };
  if (mode === 'love') return (
    <div className="flex flex-col gap-4">
      <Field label={t.goal}><div className="flex flex-wrap gap-2">{LOVE_GOALS.map(g => <Chip key={g} on={data.goal === g} onClick={() => set({ ...data, goal: g })}>{g}</Chip>)}</div></Field>
      <Field label={t.kids}><div className="flex flex-wrap gap-2">{KIDS.map(g => <Chip key={g} on={data.kids === g} onClick={() => set({ ...data, kids: g })}>{g}</Chip>)}</div></Field>
      <Field label={t.interests}><div className="flex flex-wrap gap-2">{LOVE_INTERESTS.map(g => <Chip key={g} small on={(data.interests || []).includes(g)} onClick={() => toggleIn('interests', g)}>{g}</Chip>)}</div></Field>
    </div>
  );
  if (mode === 'friends') return (
    <div className="flex flex-col gap-4">
      <Field label={t.activities}><div className="flex flex-wrap gap-2">{ACTIVITIES.map(g => <Chip key={g} small on={(data.activities || []).includes(g)} onClick={() => toggleIn('activities', g)}>{g}</Chip>)}</div></Field>
      <Field label={t.free_time}><div className="flex flex-wrap gap-2">{FREE_TIME.map(g => <Chip key={g} on={data.time === g} onClick={() => set({ ...data, time: g })}>{g}</Chip>)}</div></Field>
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <Field label={t.role}><div className="flex flex-wrap gap-2">{ROLES.map(g => <Chip key={g} on={data.role === g} onClick={() => set({ ...data, role: g })}>{g}</Chip>)}</div></Field>
      <Field label={t.industry}>
        <select id="biz-industry" className={inputCls} value={data.industry} onChange={e => set({ ...data, industry: e.target.value })}>
          {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
        </select>
      </Field>
      <Field label={t.request}><div className="flex flex-wrap gap-2">{REQUESTS.map(g => <Chip key={g} small on={data.request === g} onClick={() => set({ ...data, request: g })}>{g}</Chip>)}</div></Field>
      <div className="grid grid-cols-[1fr_auto] gap-2 items-end">
        <Field label={t.check}><input id="biz-amount" className={inputCls} placeholder="напр. до 20 млн" value={data.amount} onChange={e => set({ ...data, amount: e.target.value })} /></Field>
        <div className="flex rounded-xl border border-line overflow-hidden h-[46px]">
          {['₸', '$'].map(c => <button key={c} type="button" onClick={() => set({ ...data, currency: c })} className={cx('px-4 font-semibold', data.currency === c ? 'bg-accent text-accentink' : 'bg-surface text-muted')}>{c}</button>)}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Field label="Подробнее"><textarea id="biz-note" rows={3} className={inputCls} value={data.note} onChange={e => set({ ...data, note: e.target.value })} /></Field>
        {noteAction ? noteAction(data, set) : null}
      </div>
    </div>
  );
}


export function Logo() {
  return (
    <div className="flex items-baseline gap-0.5 font-display font-semibold text-[17px]">
      <span>networking</span><span style={{ color: '#F07022' }}>z</span><span className="text-muted text-xs font-medium">.kz</span>
    </div>
  );
}
export function LangSwitch({ lang, setLang }) {
  return (
    <div className="flex rounded-full border border-line bg-surface p-0.5 text-xs font-semibold" role="group" aria-label="Язык / Тіл">
      {['ru', 'kz'].map(l => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={cx('px-2.5 py-1 rounded-full uppercase transition-colors', lang === l ? 'bg-ink text-bg' : 'text-muted')}>{l}</button>
      ))}
    </div>
  );
}
export function ModeSwitcher({ mode, setMode, t, enabled }) {
  return (
    <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-surface2 border border-line" role="tablist">
      {MODES.map(m => { const Ic = MODE_ICON[m]; const active = mode === m; return (
        <button key={m} type="button" role="tab" aria-selected={active} data-mode={m} onClick={() => setMode(m)}
          className={cx('relative flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all', active ? 'bg-accent text-accentink shadow-sm' : 'text-muted hover:text-ink')}>
          <Ic size={16} fill={active && m === 'love' ? 'currentColor' : 'none'} />
          <span className="truncate">{t['mode_' + m]}</span>
          {!enabled[m] && <EyeOff size={11} className="opacity-70" />}
        </button>
      ); })}
    </div>
  );
}


export function Tag({ children, strong }) {
  return <span className={cx('text-xs px-2.5 py-1 rounded-full', strong ? 'bg-accentsoft text-accent font-semibold' : 'bg-surface2 text-ink border border-line')}>{children}</span>;
}


export function Sheet({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative w-full max-w-[460px] bg-surface rounded-t-3xl p-5 pb-6 bottom-safe anim-rise gutter" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 rounded-full bg-line mx-auto mb-4" />
        {children}
      </div>
    </div>
  );
}


export function ModeBadge({ mode, t, compact }) {
  const Ic = MODE_ICON[mode];
  return (
    <span data-mode={mode} className={cx('inline-flex items-center gap-1 rounded-full bg-accentsoft text-accent font-semibold', compact ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5')}>
      <Ic size={compact ? 10 : 12} fill={mode === 'love' ? 'currentColor' : 'none'} />{!compact && t['mode_' + mode]}
    </span>
  );
}
