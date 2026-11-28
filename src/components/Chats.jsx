import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from '../lib/data.js';
import { load, save, cx, nowTime } from '../lib/utils.js';
import { AiButton, AiErrorNote, useAi } from './AiTools.jsx';
import { usePhotoPicker, Lightbox } from './Photos.jsx';
import { Paperclip } from 'lucide-react';
import { generateIcebreakers } from '../lib/ai.js';
import { Avatar, Chip, Field, inputCls, Toggle, ModeFields, Logo, LangSwitch, ModeSwitcher, Tag, Sheet, ModeBadge } from './ui.jsx';

export function ChatList({ chats, t, openChat, filter, setFilter }) {
  const list = chats.filter(c => filter === 'all' || c.mode === filter);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{t.chats}</h2></div>
      <div className="flex gap-1.5 scroll-x">
        <Chip small on={filter === 'all'} onClick={() => setFilter('all')}>{t.all_modes}</Chip>
        {MODES.map(m => <Chip key={m} small on={filter === m} onClick={() => setFilter(m)}>{MODE_EMOJI[m]} {t['mode_' + m]}</Chip>)}
      </div>
      <div className="bg-surface border border-line rounded-2xl divide-y divide-[var(--line)] overflow-hidden">
        {list.length === 0 && <p className="p-6 text-sm text-muted text-center">{t.no_chats}</p>}
        {list.map(c => { const u = byId[c.userId]; const last = c.msgs[c.msgs.length - 1]; return (
          <button key={c.id} type="button" onClick={() => openChat(c.id)} className="w-full flex items-center gap-3 p-3.5 text-left hover:bg-surface2 transition-colors">
            <div className="relative" data-mode={c.mode}>
              <Avatar user={u} size={50} />
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-accent text-[10px] grid place-items-center ring-2 ring-surface">{MODE_EMOJI[c.mode]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><span className="font-semibold truncate">{u.name}</span><ModeBadge mode={c.mode} t={t} /></div>
              <p className={cx('text-sm truncate', c.unread ? 'text-ink font-medium' : 'text-muted')}>{last ? (last.me ? 'Вы: ' : '') + (last.t || (last.img ? '📷 ' + t.photo_msg : '')) : t.waiting}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-[11px] text-muted tabular">{last ? last.time : ''}</span>
              {c.unread > 0 && <span data-mode={c.mode} className="min-w-5 h-5 px-1.5 rounded-full bg-accent text-accentink text-[11px] font-semibold grid place-items-center tabular">{c.unread}</span>}
            </div>
          </button>
        ); })}
      </div>
    </div>
  );
}

export function ChatView({ chat, me, t, onBack, onSend }) {
  const u = byId[chat.userId];
  const [text, setText] = useState('');
  const [aiList, setAiList] = useState([]);
  const ai = useAi(t.code);
  const suggest = async () => {
    const list = await ai.run(() => generateIcebreakers({ me, user: u, mode: chat.mode, lang: t.code, history: chat.msgs }));
    if (list) setAiList(list);
  };
  const endRef = useRef();
  useEffect(() => { endRef.current && endRef.current.scrollIntoView({ block: 'end' }); }, [chat.msgs.length]);
  const [img, setImg] = useState(null);
  const [view, setView] = useState(null);
  const picker = usePhotoPicker(t.code, { maxSide: 1280, quality: 0.8 });
  const send = (s) => {
    const v = (s ?? text).trim();
    const withImg = s === undefined ? img : null;
    if (!v && !withImg) return;
    onSend(chat.id, v, withImg);
    setText(''); if (withImg) setImg(null);
  };
  const d = u.modes[chat.mode];
  const context = chat.mode === 'business' ? `${d.role} · ${d.industry}` : chat.mode === 'friends' ? (d.activities || []).join(', ') : d.goal;
  return (
    <div data-mode={chat.mode} className="flex flex-col gap-3 h-full">
      <div className="flex items-center gap-3 bg-surface border border-line rounded-2xl p-3">
        <button type="button" onClick={onBack} aria-label={t.back} className="w-9 h-9 rounded-xl grid place-items-center hover:bg-surface2"><ChevronLeft size={20} /></button>
        <Avatar user={u} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><span className="font-semibold">{u.name}</span><ModeBadge mode={chat.mode} t={t} /></div>
          <p className="text-xs text-muted truncate">{context}</p>
        </div>
      </div>
      <div className="text-center text-[11px] text-muted">{t.met_in} {MODE_EMOJI[chat.mode]} {t['mode_' + chat.mode]} · {u.city}</div>
      <div className="flex flex-col gap-2 flex-1 min-h-[240px]">
        {chat.msgs.length === 0 && <p className="text-sm text-muted text-center py-6">{t.waiting}…</p>}
        {chat.msgs.map((m, i) => (
          <div key={i} className={cx('max-w-[80%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed anim-pop', m.me ? 'self-end bg-accent text-accentink rounded-br-md' : 'self-start bg-surface border border-line rounded-bl-md')}>
            {m.img && (
              <button type="button" onClick={() => setView(m.img)} className={cx('block -mx-2 -mt-0.5 mb-1 rounded-xl overflow-hidden', !m.t && '-mb-0')} aria-label={t.ph_open}>
                <img src={m.img} alt={t.photo_msg} className="block w-[220px] max-w-full max-h-[300px] object-cover" />
              </button>
            )}
            {m.t}<span className={cx('block text-[10px] mt-0.5 tabular', m.me ? 'opacity-70 text-right' : 'text-muted')}>{m.time}</span>
          </div>
        ))}
        {chat.typing && <div className="self-start bg-surface border border-line rounded-2xl px-3.5 py-2 text-sm text-muted">печатает…</div>}
        <div ref={endRef} />
      </div>
      <div className="sticky bottom-[76px] flex flex-col gap-2 bg-bg pt-2">
        {aiList.length > 0 && (
          <div className="flex flex-col gap-1.5 anim-pop">
            {aiList.map(s => (
              <button key={s} type="button" onClick={() => { setText(s); setAiList([]); }} className="text-left text-sm px-3 py-2 rounded-xl border border-accent bg-accentsoft">
                <Sparkles size={12} className="inline mr-1 text-accent" />{s}
              </button>
            ))}
          </div>
        )}
        <AiErrorNote error={ai.error} />
        <div className="flex gap-1.5 scroll-x">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-muted self-center shrink-0 flex items-center gap-1"><Sparkles size={12} />{t.icebreakers}</span>
          <AiButton id="chat-ai" small onClick={suggest} loading={ai.loading}>{ai.loading ? t.ai_thinking : t.ai_reply}</AiButton>
          {ICEBREAKERS[chat.mode].map(s => (
            <button key={s} type="button" onClick={() => send(s)} className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-line bg-surface hover:border-accent max-w-[260px] truncate">{s}</button>
          ))}
        </div>
        {(img || picker.busy) && (
          <div className="flex items-center gap-2 bg-surface border border-line rounded-xl p-2 anim-pop">
            {img ? <img src={img} alt="" className="w-14 h-14 rounded-lg object-cover" /> : <span className="w-14 h-14 rounded-lg bg-surface2 grid place-items-center"><span className="w-5 h-5 rounded-full border-2 border-accent border-t-transparent animate-spin" /></span>}
            <span className="text-sm text-muted flex-1">📷 {t.photo_msg}</span>
            {img && <button type="button" onClick={() => setImg(null)} aria-label={t.remove_attach} className="w-8 h-8 rounded-full grid place-items-center text-muted hover:text-ink"><X size={16} /></button>}
          </div>
        )}
        {picker.error && <p role="alert" className="text-xs text-accent">{picker.error}</p>}
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); send(); }}>
          <button type="button" onClick={picker.pick} aria-label={t.attach} title={t.attach}
            className="w-12 shrink-0 rounded-xl border border-line bg-surface grid place-items-center text-muted hover:text-accent hover:border-accent"><Paperclip size={18} /></button>
          <input ref={picker.inputRef} id="chat-photo" type="file" accept="image/*" hidden onChange={picker.handle(list => setImg(list[0]))} />
          <input id="chat-input" className={inputCls} placeholder={t.type_msg} value={text} onChange={e => setText(e.target.value)} />
          <button type="submit" aria-label={t.send} className="w-12 shrink-0 rounded-xl bg-accent text-accentink grid place-items-center"><Send size={18} /></button>
        </form>
        <Lightbox src={view} onClose={() => setView(null)} label={t.ph_close} />
      </div>
    </div>
  );
}
