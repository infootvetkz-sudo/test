import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from '../lib/data.js';
import { load, save, cx, nowTime } from '../lib/utils.js';
import { AiButton, AiErrorNote, MatchReason, useAi } from './AiTools.jsx';
import { generateIcebreakers } from '../lib/ai.js';
import { Avatar, Chip, Field, inputCls, Toggle, ModeFields, Logo, LangSwitch, ModeSwitcher, Tag, Sheet, ModeBadge } from './ui.jsx';

export function PersonCard({ user, mode, t, anim }) {
  const d = user.modes[mode];
  if (mode === 'business') {
    return (
      <article className={cx('bg-surface rounded-3xl border border-line overflow-hidden', anim)}>
        <div className="h-20 relative" style={{ background: 'linear-gradient(120deg, var(--accent), color-mix(in srgb, var(--accent) 70%, var(--accent-2)))' }}>
          <span className="absolute right-4 top-3 text-[11px] uppercase tracking-widest font-semibold text-accentink opacity-80 flex items-center gap-1"><Briefcase size={12} />{d.role}</span>
        </div>
        <div className="px-5 pb-5 -mt-9 flex flex-col gap-4">
          <div className="flex items-end gap-3">
            <div className="rounded-2xl p-1 bg-surface"><div className="rounded-xl overflow-hidden"><Avatar user={user} size={68} /></div></div>
            <div className="pb-1 min-w-0">
              <h3 className="font-display text-lg font-semibold leading-tight">{user.name}, <span className="tabular">{user.age}</span></h3>
              <p className="text-sm text-muted truncate">{user.job}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Tag strong>{d.industry}</Tag>
            <Tag><span className="inline-flex items-center gap-1"><MapPin size={11} />{user.city}</span></Tag>
          </div>
          <div className="rounded-2xl border border-line bg-surface2 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-muted flex items-center gap-1"><Target size={12} />{t.request}</span>
              {d.amount && <span className="font-display font-semibold text-accent2 tabular whitespace-nowrap">{d.amount} {d.currency === '$' && d.amount.startsWith('$') ? '' : d.currency}</span>}
            </div>
            <p className="font-semibold">{d.request}</p>
            <p className="text-sm text-muted leading-relaxed">{d.note}</p>
          </div>
          <p className="text-sm leading-relaxed">{user.bio}</p>
        </div>
      </article>
    );
  }
  const list = mode === 'love' ? d.interests : d.activities;
  return (
    <article className={cx('bg-surface rounded-3xl border border-line overflow-hidden', anim)}>
      <div className="photo-grad relative aspect-[4/4.2] max-w-full grid place-items-center" style={{ '--g1': user.g[0], '--g2': user.g[1] }}>
        <span className="font-display text-white/90 text-[96px] font-semibold select-none">{user.name[0]}</span>
        <div className="absolute inset-x-0 bottom-0 p-5 pt-16" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.55))' }}>
          <h3 className="font-display text-2xl font-semibold text-white leading-tight">{user.name}, <span className="tabular">{user.age}</span></h3>
          <p className="text-white/85 text-sm flex items-center gap-1 mt-0.5"><MapPin size={13} />{user.city}{mode === 'friends' && <> · {user.job}</>}</p>
        </div>
        <span className="absolute top-4 left-4 text-xs font-semibold px-2.5 py-1 rounded-full bg-surface text-accent flex items-center gap-1">
          {mode === 'love' ? <><Target size={12} />{d.goal}</> : <><Clock size={12} />{d.time}</>}
        </span>
      </div>
      <div className="p-5 flex flex-col gap-3">
        <p className="text-sm leading-relaxed">{user.bio}</p>
        {mode === 'love' && <p className="text-sm text-muted flex items-center gap-1.5"><Baby size={14} />{d.kids}</p>}
        <div className="flex flex-wrap gap-2">{list.map(x => <Tag key={x}>{x}</Tag>)}</div>
      </div>
    </article>
  );
}

export function Discovery({ mode, t, me, onConnect, seen, setSeen }) {
  const [city, setCity] = useState('');
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(45);
  const [roleGroup, setRoleGroup] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [anim, setAnim] = useState('');
  const [intro, setIntro] = useState(null);

  const deck = useMemo(() => USERS.filter(u => u.modes[mode]
    && !(seen[mode] || []).includes(u.id)
    && (!city || u.city === city)
    && u.age >= ageMin && u.age <= ageMax
    && (mode !== 'business' || roleGroup === 'all' || ROLE_GROUP[u.modes.business.role] === roleGroup)
  ), [mode, seen, city, ageMin, ageMax, roleGroup]);
  const current = deck[0];

  const advance = (dir, after) => {
    setAnim(dir === 'left' ? 'fly-left' : 'fly-right');
    setTimeout(() => { setSeen(s => ({ ...s, [mode]: [...(s[mode] || []), current.id] })); setAnim(''); after && after(); }, 300);
  };
  const doPass = () => current && advance('left');
  const doSend = (text) => { const u = current; setIntro(null); advance('right', () => onConnect(u, mode, text)); };

  const activeFilters = (city ? 1 : 0) + (ageMin !== 18 || ageMax !== 45 ? 1 : 0) + (mode === 'business' && roleGroup !== 'all' ? 1 : 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}
          className={cx('flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-semibold', showFilters ? 'border-accent text-accent bg-accentsoft' : 'border-line bg-surface')}>
          <SlidersHorizontal size={15} />{t.filters}{activeFilters > 0 && <span className="ml-0.5 w-5 h-5 rounded-full bg-accent text-accentink text-[11px] grid place-items-center tabular">{activeFilters}</span>}
        </button>
        {mode === 'business' && (
          <div className="flex gap-1.5 scroll-x min-w-0">
            {[['all', t.all], ['investors', t.roles_investors], ['startups', t.roles_startups], ['experts', t.roles_experts]].map(([k, l]) =>
              <Chip key={k} small on={roleGroup === k} onClick={() => setRoleGroup(k)}>{l}</Chip>)}
          </div>
        )}
      </div>

      {showFilters && (
        <div className="bg-surface border border-line rounded-2xl p-4 grid grid-cols-2 gap-3 anim-pop">
          <div className="col-span-2"><Field label={t.city}>
            <select id="f-city" className={inputCls} value={city} onChange={e => setCity(e.target.value)}>
              <option value="">{t.any_city}</option>{CITIES.map(c => <option key={c}>{c}</option>)}
            </select></Field></div>
          <Field label={t.age + ' от'}><input id="f-agemin" type="number" className={inputCls + ' tabular'} value={ageMin} onChange={e => setAgeMin(+e.target.value || 18)} /></Field>
          <Field label={t.age + ' до'}><input id="f-agemax" type="number" className={inputCls + ' tabular'} value={ageMax} onChange={e => setAgeMax(+e.target.value || 99)} /></Field>
        </div>
      )}

      {!me.modes[mode].on || !me.modes[mode].visible ? (
        <div className="flex items-start gap-2 text-xs text-muted bg-surface border border-line rounded-xl px-3 py-2">
          <EyeOff size={14} className="shrink-0 mt-0.5" />
          <span>{me.modes[mode].on ? t.invisible_on : t.mode_off}. Вы можете смотреть ленту, но вашу анкету здесь не видят.</span>
        </div>
      ) : null}

      {current ? (
        <>
          <PersonCard key={current.id + mode} user={current} mode={mode} t={t} anim={anim || 'anim-pop'} />
          {!anim && <MatchReason key={'why-' + current.id + mode} me={me} user={current} mode={mode} t={t} />}
          <div className="flex items-center gap-3">
            <button type="button" onClick={doPass} aria-label={t.pass}
              className="w-14 h-14 rounded-full border-2 border-line bg-surface grid place-items-center text-pass hover:text-ink shrink-0"><X size={26} /></button>
            <button type="button" onClick={() => setIntro('')}
              className="flex-1 h-14 rounded-full bg-accent text-accentink font-semibold flex items-center justify-center gap-2 shadow-lg shadow-black/5">
              {mode === 'love' ? <><Heart size={20} fill="currentColor" />{t.connect_love}</> : <><Send size={18} />{t.connect}</>}
            </button>
          </div>
          <p className="text-[11px] text-muted text-center flex items-center justify-center gap-1"><Info size={12} />{t.only_mode_info} «{t['mode_' + mode]}»</p>
        </>
      ) : (
        <div className="bg-surface border border-line rounded-3xl p-8 text-center flex flex-col items-center gap-3 anim-pop">
          <span className="w-14 h-14 rounded-2xl bg-accentsoft text-accent grid place-items-center"><Compass size={26} /></span>
          <h3 className="font-display font-semibold text-lg">{t.empty_title}</h3>
          <p className="text-sm text-muted max-w-[30ch]">{t.empty_text}</p>
          <button type="button" onClick={() => { setSeen(s => ({ ...s, [mode]: [] })); setCity(''); setAgeMin(18); setAgeMax(45); setRoleGroup('all'); }}
            className="mt-1 px-4 py-2 rounded-xl bg-accent text-accentink font-semibold flex items-center gap-1.5"><RotateCcw size={15} />{t.reset}</button>
        </div>
      )}

      {intro !== null && current && <IntroSheet user={current} me={me} mode={mode} t={t} onClose={() => setIntro(null)} onSend={doSend} />}
    </div>
  );
}


export function IntroSheet({ user, me, mode, t, onClose, onSend }) {
  const [text, setText] = useState('');
  const [aiList, setAiList] = useState([]);
  const ai = useAi(t.code);
  const suggest = async () => {
    const list = await ai.run(() => generateIcebreakers({ me, user, mode, lang: t.code }));
    if (list) { setAiList(list); setText(list[0]); }
  };
  return (
    <Sheet onClose={onClose}>
      <div data-mode={mode} className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar user={user} size={44} />
          <div className="min-w-0">
            <h3 className="font-semibold">{t.intro_title}</h3>
            <p className="text-xs text-muted">{user.name} · {MODE_EMOJI[mode]} {t['mode_' + mode]}</p>
          </div>
          <button type="button" onClick={onClose} className="ml-auto text-muted" aria-label="Закрыть"><X size={20} /></button>
        </div>
        <p className="text-sm text-muted">{t.intro_hint}</p>
        <div className="flex flex-col gap-1.5 items-start">
          <AiButton id="intro-ai" onClick={suggest} loading={ai.loading}>{ai.loading ? t.ai_thinking : aiList.length ? t.ai_more : t.ai_icebreakers}</AiButton>
          <AiErrorNote error={ai.error} />
        </div>
        <div className="flex flex-col gap-2 max-h-[34vh] overflow-y-auto">
          {(aiList.length ? aiList : ICEBREAKERS[mode]).map(s => (
            <button key={s} type="button" onClick={() => setText(s)} className={cx('text-left text-sm px-3 py-2 rounded-xl border', text === s ? 'border-accent bg-accentsoft' : 'border-line bg-surface2')}>
              {aiList.length ? <Sparkles size={12} className="inline mr-1 text-accent" /> : <Zap size={12} className="inline mr-1 text-accent" />}{s}
            </button>
          ))}
        </div>
        <textarea id="intro-text" rows={3} className={inputCls} placeholder={t.intro_placeholder} value={text} onChange={e => setText(e.target.value)} maxLength={300} />
        <div className="flex gap-2">
          <button type="button" onClick={() => onSend('')} className="px-4 py-3 rounded-2xl border border-line font-semibold text-sm">{t.send_without}</button>
          <button type="button" onClick={() => onSend(text.trim())} className="flex-1 py-3 rounded-2xl bg-accent text-accentink font-semibold flex items-center justify-center gap-2"><Send size={16} />{t.send}</button>
        </div>
      </div>
    </Sheet>
  );
}

export function MatchModal({ user, mode, t, me, onWrite, onClose }) {
  const Ic = MODE_ICON[mode];
  return (
    <div data-mode={mode} className="fixed inset-0 z-50 grid place-items-center gutter" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55" />
      <div className="relative w-full max-w-[380px] bg-surface rounded-3xl p-6 text-center flex flex-col items-center gap-4 anim-pop overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="absolute inset-x-0 top-0 h-32 mode-glow" />
        <div className="relative flex items-center">
          <div className="rounded-full ring-4 ring-surface"><Avatar user={{ name: me.name, g: ['#F7A35C', '#2E8B57'] }} photo={me.photo} size={76} /></div>
          <span className="relative z-10 -mx-3 w-11 h-11 rounded-full bg-accent text-accentink grid place-items-center ring-4 ring-surface"><Ic size={20} fill={mode === 'love' ? 'currentColor' : 'none'} /></span>
          <div className="rounded-full ring-4 ring-surface"><Avatar user={user} size={76} /></div>
        </div>
        <div className="relative flex flex-col gap-1">
          <h2 className="font-display text-xl font-semibold">{mode === 'love' ? t.match_title_love : t.match_title}</h2>
          <p className="text-sm text-muted">{t.match_text} <b className="text-accent">{MODE_EMOJI[mode]} {t['mode_' + mode]}</b>: {user.name}, {user.city}</p>
        </div>
        <div className="relative flex gap-2 w-full">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-2xl border border-line font-semibold">{t.later}</button>
          <button type="button" onClick={onWrite} className="flex-1 py-3 rounded-2xl bg-accent text-accentink font-semibold flex items-center justify-center gap-1.5"><MessageCircle size={17} />{t.write}</button>
        </div>
      </div>
    </div>
  );
}
