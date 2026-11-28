import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from '../lib/data.js';
import { load, save, cx, nowTime } from '../lib/utils.js';
import { AiImprove, AiSettings } from './AiTools.jsx';
import { PhotoGallery, usePhotoPicker, MAX_PHOTOS } from './Photos.jsx';
import { Avatar, Chip, Field, inputCls, Toggle, ModeFields, Logo, LangSwitch, ModeSwitcher, Tag, Sheet, ModeBadge } from './ui.jsx';

export function Profile({ me, setMe, t, mode, setMode }) {
  const [tab, setTab] = useState(mode);
  const [draft, setDraft] = useState(me.modes[tab]);
  const [flash, setFlash] = useState(false);
  useEffect(() => { setDraft(me.modes[tab]); }, [tab]);
  const m = me.modes[tab];
  const setModeData = (data) => setMe({ ...me, modes: { ...me.modes, [tab]: data } });
  const photos = me.photos || (me.photo ? [me.photo] : []);
  const setPhotos = (list) => setMe({ ...me, photos: list, photo: list[0] || null });
  const avatarPicker = usePhotoPicker(t.code);
  const doSave = () => { setModeData({ ...draft, on: m.on, visible: m.visible }); setFlash(true); setTimeout(() => setFlash(false), 1500); };

  return (
    <div data-mode={tab} className="flex flex-col gap-4">
      <div className="bg-surface border border-line rounded-3xl p-5 flex items-center gap-4">
        <button type="button" onClick={avatarPicker.pick} className="relative rounded-full shrink-0" aria-label={t.ph_change}>
          <Avatar user={{ name: me.name, g: ['#F7A35C', '#2E8B57'] }} photo={me.photo} size={68} />
          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-accent text-accentink grid place-items-center border-2 border-surface">
            {avatarPicker.busy ? <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" /> : <Camera size={13} />}
          </span>
        </button>
        <input ref={avatarPicker.inputRef} id="avatar-photo" type="file" accept="image/*" hidden
          onChange={avatarPicker.handle(list => setPhotos([list[0], ...photos].slice(0, MAX_PHOTOS)))} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold leading-tight">{me.name}, <span className="tabular">{me.age}</span></h2>
          <p className="text-sm text-muted flex items-center gap-1"><MapPin size={13} />{me.city}</p>
          <div className="flex gap-1.5 mt-2">
            {MODES.map(x => { const st = me.modes[x]; const live = st.on && st.visible; return (
              <span key={x} data-mode={x} className={cx('inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full', live ? 'bg-accentsoft text-accent' : 'bg-surface2 text-muted line-through')}>{MODE_EMOJI[x]} {t['mode_' + x]}</span>
            ); })}
          </div>
        </div>
      </div>

      {avatarPicker.error && <p role="alert" className="text-xs text-accent -mt-2">{avatarPicker.error}</p>}
      <PhotoGallery photos={photos} setPhotos={setPhotos} t={t} />

      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-surface2 border border-line" role="tablist">
        {MODES.map(x => { const Ic = MODE_ICON[x]; return (
          <button key={x} type="button" role="tab" aria-selected={tab === x} data-mode={x} onClick={() => setTab(x)}
            className={cx('flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13px] font-semibold', tab === x ? 'bg-surface text-accent shadow-sm' : 'text-muted')}><Ic size={15} />{t['mode_' + x]}</button>
        ); })}
      </div>

      <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div><p className="font-semibold">{t.enable_mode}</p><p className="text-xs text-muted">{t[tab + '_desc']}</p></div>
          <Toggle id={'on-' + tab} on={m.on} label={t.enable_mode} onChange={v => setModeData({ ...m, on: v })} />
        </div>
        {m.on && (
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
            <div className="flex items-start gap-2">
              {m.visible ? <Eye size={18} className="text-accent mt-0.5" /> : <EyeOff size={18} className="text-muted mt-0.5" />}
              <div><p className="font-semibold">{t.invisible}</p><p className="text-xs text-muted">{m.visible ? t.invisible_off : t.invisible_on}</p></div>
            </div>
            <Toggle id={'vis-' + tab} on={!m.visible} label={t.invisible} onChange={v => setModeData({ ...m, visible: !v })} />
          </div>
        )}
      </div>

      {m.on ? (
        <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-4">
          <h3 className="font-semibold flex items-center gap-2"><Pencil size={15} className="text-accent" />Анкета · {t['mode_' + tab]}</h3>
          <ModeFields mode={tab} data={draft} set={setDraft} t={t}
            noteAction={(data, set) => <AiImprove kind="business" text={data.note} me={{ ...me, modes: { ...me.modes, business: data } }} mode="business" t={t} onResult={note => set({ ...data, note })} />} />
          <button type="button" onClick={doSave} className="py-3 rounded-2xl bg-accent text-accentink font-semibold flex items-center justify-center gap-2">
            {flash ? <><Check size={17} />{t.saved}</> : t.save}
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted text-center py-4">{t.mode_off}</p>
      )}
      <AiSettings t={t} />
    </div>
  );
}
