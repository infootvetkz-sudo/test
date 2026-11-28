import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from '../lib/data.js';
import { load, save, cx, nowTime } from '../lib/utils.js';
import { AiImprove } from './AiTools.jsx';
import { compressImage, imageErrorText } from '../lib/image.js';
import { Avatar, Chip, Field, inputCls, Toggle, ModeFields, Logo, LangSwitch, ModeSwitcher, Tag, Sheet, ModeBadge } from './ui.jsx';

export function Onboarding({ t, lang, setLang, initial, onDone }) {
  const [step, setStep] = useState(0);
  const [p, setP] = useState(initial);
  const [detailMode, setDetailMode] = useState(MODES.find(m => initial.modes[m].on) || 'love');
  const fileRef = useRef();
  const activeModes = MODES.filter(m => p.modes[m].on);
  const setMode = (m, data) => setP({ ...p, modes: { ...p.modes, [m]: data } });
  const [photoErr, setPhotoErr] = useState('');
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    setPhotoErr('');
    try { const img = await compressImage(f); setP(prev => ({ ...prev, photo: img, photos: [img, ...(prev.photos || []).slice(1)] })); }
    catch (err) { setPhotoErr(imageErrorText(err, t.code)); }
  };
  const dm = activeModes.includes(detailMode) ? detailMode : activeModes[0];

  return (
    <div data-mode={step === 2 ? dm : 'love'} className="min-h-full bg-bg">
      <div className="mode-glow min-h-full">
        <div className="max-w-[460px] mx-auto gutter py-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <Logo />
            <LangSwitch lang={lang} setLang={setLang} />
          </div>

          {step === 0 && (
            <div className="flex flex-col gap-2 anim-rise">
              <h1 className="font-display text-[28px] leading-tight font-semibold">{t.ob_welcome}</h1>
              <div className="flex gap-2 mt-2">
                {MODES.map(m => { const Ic = MODE_ICON[m]; return (
                  <span key={m} data-mode={m} className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-accentsoft text-accent"><Ic size={13} />{t['mode_' + m]}</span>
                ); })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-line overflow-hidden"><div className="h-full bg-accent transition-all" style={{ width: ((step + 1) / 3 * 100) + '%' }} /></div>
            <span className="text-xs text-muted tabular">{t.ob_step} {step + 1} {t.ob_of} 3</span>
          </div>

          <section className="bg-surface rounded-3xl border border-line p-5 flex flex-col gap-5 anim-rise" key={step}>
            {step === 0 && (<>
              <h2 className="font-display text-lg font-semibold">{t.ob_basics}</h2>
              <div className="flex items-center gap-4">
                <button type="button" onClick={() => fileRef.current.click()} className="relative rounded-full" aria-label={t.upload}>
                  <Avatar user={{ name: p.name || '?', g: ['#F7A35C', '#2E8B57'] }} size={84} photo={p.photo} />
                  <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-accent text-accentink grid place-items-center border-2 border-surface"><Camera size={15} /></span>
                </button>
                <input ref={fileRef} id="ob-photo" type="file" accept="image/*" hidden onChange={onFile} />
                <div className="text-sm text-muted">{t.upload}<br /><span className="text-xs">JPG / PNG / WEBP</span>{photoErr && <span role="alert" className="block text-xs text-accent mt-1">{photoErr}</span>}</div>
              </div>
              <div className="grid grid-cols-[1fr_96px] gap-3">
                <Field label={t.name}><input id="ob-name" className={inputCls} value={p.name} onChange={e => setP({ ...p, name: e.target.value })} /></Field>
                <Field label={t.age_l}><input id="ob-age" type="number" min="18" max="80" className={inputCls + ' tabular'} value={p.age} onChange={e => setP({ ...p, age: +e.target.value })} /></Field>
              </div>
              <Field label={t.city}>
                <select id="ob-city" className={inputCls} value={p.city} onChange={e => setP({ ...p, city: e.target.value })}>{CITIES.map(c => <option key={c}>{c}</option>)}</select>
              </Field>
              <div className="flex flex-col gap-2"><Field label={t.bio}><textarea id="ob-bio" rows={2} className={inputCls} value={p.bio} onChange={e => setP({ ...p, bio: e.target.value })} /></Field><AiImprove id="ob-bio-ai" kind="bio" text={p.bio} me={p} mode={MODES.find(m => p.modes[m].on) || 'love'} t={t} onResult={bio => setP(prev => ({ ...prev, bio }))} /></div>
            </>)}

            {step === 1 && (<>
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-lg font-semibold">{t.ob_modes}</h2>
                <p className="text-sm text-muted">{t.ob_modes_hint}</p>
              </div>
              <div className="flex flex-col gap-3">
                {MODES.map(m => { const Ic = MODE_ICON[m]; const on = p.modes[m].on; return (
                  <button key={m} type="button" data-mode={m} onClick={() => setMode(m, { ...p.modes[m], on: !on })}
                    className={cx('flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-colors', on ? 'border-accent bg-accentsoft' : 'border-line bg-surface')}>
                    <span className={cx('w-11 h-11 rounded-xl grid place-items-center', on ? 'bg-accent text-accentink' : 'bg-surface2 text-muted')}><Ic size={20} /></span>
                    <span className="flex-1 min-w-0"><span className="block font-semibold">{t['mode_' + m]}</span><span className="block text-sm text-muted">{t[m + '_desc']}</span></span>
                    <span className={cx('w-6 h-6 rounded-full grid place-items-center border-2', on ? 'bg-accent border-accent text-accentink' : 'border-line')}>{on && <Check size={14} />}</span>
                  </button>
                ); })}
              </div>
            </>)}

            {step === 2 && (<>
              <h2 className="font-display text-lg font-semibold">{t.ob_details}</h2>
              <div className="flex gap-2 scroll-x">
                {activeModes.map(m => { const Ic = MODE_ICON[m]; return (
                  <button key={m} type="button" data-mode={m} onClick={() => setDetailMode(m)}
                    className={cx('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border whitespace-nowrap', dm === m ? 'bg-accent text-accentink border-accent' : 'border-line text-muted')}>
                    <Ic size={14} />{t['mode_' + m]}
                  </button>
                ); })}
              </div>
              {dm && <ModeFields mode={dm} data={p.modes[dm]} set={d => setMode(dm, d)} t={t}
                noteAction={(data, set) => <AiImprove kind="business" text={data.note} me={p} mode="business" t={t} onResult={note => set({ ...data, note })} />} />}
            </>)}
          </section>

          <div className="flex gap-3">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="px-5 py-3 rounded-2xl border border-line bg-surface font-semibold flex items-center gap-1"><ChevronLeft size={18} />{t.back}</button>}
            <button type="button" disabled={step === 1 && activeModes.length === 0}
              onClick={() => step < 2 ? setStep(step + 1) : onDone(p)}
              className="flex-1 py-3 rounded-2xl bg-accent text-accentink font-semibold flex items-center justify-center gap-1 disabled:opacity-40">
              {step < 2 ? t.next : t.finish}<ChevronRight size={18} />
            </button>
          </div>
          <button type="button" onClick={() => onDone(DEFAULT_PROFILE)} className="text-sm text-muted underline underline-offset-4 self-center">{t.skip_demo}</button>
        </div>
      </div>
    </div>
  );
}
