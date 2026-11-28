import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';
import { MODES, MODE_ICON, MODE_EMOJI, CITIES, LOVE_GOALS, KIDS, LOVE_INTERESTS, ACTIVITIES, FREE_TIME, ROLES, INDUSTRIES, REQUESTS, ROLE_GROUP, ICEBREAKERS, USERS, byId, REPLIES, SAMPLE_CHATS, DEFAULT_PROFILE } from './lib/data.js';
import { load, save, cx, nowTime } from './lib/utils.js';
import { DICT } from './lib/i18n.js';
import { Avatar, Logo, LangSwitch, ModeSwitcher } from './components/ui.jsx';
import { Onboarding } from './components/Onboarding.jsx';
import { Discovery, MatchModal, IntroSheet } from './components/Discovery.jsx';
import { Assistant } from './components/Assistant.jsx';
import { ChatList, ChatView } from './components/Chats.jsx';
import { Profile } from './components/Profile.jsx';

export default function App() {
  const saved = load();
  const [lang, setLang] = useState(saved?.lang || 'ru');
  const [me, setMe] = useState(saved?.me || null);
  const [mode, setMode] = useState(saved?.mode || 'business');
  const [tab, setTab] = useState('feed');
  const [chats, setChats] = useState(saved?.chats || SAMPLE_CHATS);
  const [seen, setSeen] = useState({});
  const [openId, setOpenId] = useState(null);
  const [match, setMatch] = useState(null);
  const [chatFilter, setChatFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const [introFor, setIntroFor] = useState(null);
  const t = DICT[lang];

  useEffect(() => { save({ lang, me, mode, chats }); }, [lang, me, mode, chats]);
  useEffect(() => { document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru'; }, [lang]);

  const unread = chats.reduce((n, c) => n + (c.unread || 0), 0);

  const scheduleReply = (chatId, m) => {
    setTimeout(() => setChats(cs => cs.map(c => c.id === chatId ? { ...c, typing: true } : c)), 600);
    setTimeout(() => setChats(cs => cs.map(c => {
      if (c.id !== chatId) return c;
      const n = c.msgs.filter(x => !x.me).length;
      return { ...c, typing: false, msgs: [...c.msgs, { me: false, t: REPLIES[m][n % REPLIES[m].length], time: nowTime() }], unread: openIdRef.current === chatId ? 0 : (c.unread || 0) + 1 };
    })), 1900);
  };
  const openIdRef = useRef(null);
  useEffect(() => { openIdRef.current = openId; }, [openId]);

  const onConnect = (user, m, text) => {
    const mutual = user.likes && user.likes[m];
    const id = 'c-' + user.id + '-' + m;
    const msg = text ? [{ me: true, t: text, time: nowTime() }] : [];
    if (mutual) {
      setChats(cs => [{ id, userId: user.id, mode: m, unread: 0, msgs: msg }, ...cs.filter(c => c.id !== id)]);
      setMatch({ user, mode: m, chatId: id });
      if (text) scheduleReply(id, m);
    } else {
      setToast(`${t.you_liked}: ${user.name}`);
      setTimeout(() => setToast(null), 2200);
    }
  };
  const onSend = (chatId, text, img) => {
    const c = chats.find(x => x.id === chatId);
    setChats(cs => cs.map(x => x.id === chatId ? { ...x, msgs: [...x.msgs, { me: true, t: text, ...(img ? { img } : {}), time: nowTime() }] } : x));
    scheduleReply(chatId, c.mode);
  };
  const openChat = (id) => { setOpenId(id); setTab('chats'); setChats(cs => cs.map(c => c.id === id ? { ...c, unread: 0 } : c)); };

  if (!me) return <Onboarding t={t} lang={lang} setLang={setLang} initial={DEFAULT_PROFILE} onDone={(p) => { setMe(p); setMode(MODES.find(m => p.modes[m].on) || 'love'); }} />;

  const enabled = Object.fromEntries(MODES.map(m => [m, me.modes[m].on && me.modes[m].visible]));
  const openChatObj = chats.find(c => c.id === openId);
  const switchMode = (m) => { setMode(m); };

  return (
    <div data-mode={mode} className="app-shell min-h-full bg-bg">
      <div className="mode-glow min-h-full">
        <div className="max-w-[460px] mx-auto min-h-full flex flex-col">
          <header className="sticky z-30 bg-surface backdrop-blur border-b border-line gutter pt-3 pb-3 flex flex-col gap-3" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
            <div className="flex items-center justify-between">
              <Logo />
              <div className="flex items-center gap-2">
                <LangSwitch lang={lang} setLang={setLang} />
                <button type="button" onClick={() => { setTab('profile'); setOpenId(null); }} aria-label={t.tab_profile} className="rounded-full">
                  <Avatar user={{ name: me.name, g: ['#F7A35C', '#2E8B57'] }} photo={me.photo} size={32} />
                </button>
              </div>
            </div>
            {tab === 'feed' && <ModeSwitcher mode={mode} setMode={switchMode} t={t} enabled={enabled} />}
          </header>

          <main className="flex-1 gutter pt-4 pb-28">
            {tab === 'feed' && <Discovery mode={mode} t={t} me={me} onConnect={onConnect} seen={seen} setSeen={setSeen} />}
            {tab === 'chats' && (openChatObj
              ? <ChatView chat={openChatObj} me={me} t={t} onBack={() => setOpenId(null)} onSend={onSend} />
              : <ChatList chats={chats} t={t} openChat={openChat} filter={chatFilter} setFilter={setChatFilter} />)}
            {tab === 'assistant' && <Assistant me={me} mode={mode} chats={chats} t={t}
              onIntro={(user, m) => setIntroFor({ user, mode: m })}
              goToSettings={() => { setTab('profile'); setTimeout(() => document.getElementById('ai-key')?.scrollIntoView({ block: 'center' }), 80); }} />}
            {tab === 'profile' && <Profile me={me} setMe={setMe} t={t} mode={mode} setMode={setMode} />}
          </main>

          <nav className="fixed bottom-0 inset-x-0 z-40 bg-surface backdrop-blur border-t border-line bottom-safe">
            <div className="max-w-[460px] mx-auto grid grid-cols-4 gutter">
              {[['feed', Compass, t.tab_feed], ['assistant', Sparkles, t.tab_assistant], ['chats', MessageCircle, t.tab_chats], ['profile', User, t.tab_profile]].map(([k, Ic, label]) => (
                <button key={k} type="button" onClick={() => { setTab(k); if (k !== 'chats') setOpenId(null); }}
                  className={cx('relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold', tab === k ? 'text-accent' : 'text-muted')}>
                  <Ic size={22} />{label}
                  {k === 'chats' && unread > 0 && <span className="absolute top-1.5 left-1/2 ml-2 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-accentink text-[10px] grid place-items-center tabular">{unread}</span>}
                </button>
              ))}
            </div>
          </nav>

          {toast && <div className="fixed left-1/2 -translate-x-1/2 bottom-24 z-50 bg-ink text-bg text-sm font-medium px-4 py-2.5 rounded-full anim-pop flex items-center gap-2"><Check size={15} />{toast}</div>}
          {introFor && <IntroSheet user={introFor.user} me={me} mode={introFor.mode} t={t} onClose={() => setIntroFor(null)}
            onSend={(text) => { const f = introFor; setIntroFor(null); onConnect(f.user, f.mode, text); }} />}
          {match && <MatchModal user={match.user} mode={match.mode} t={t} me={me}
            onClose={() => setMatch(null)} onWrite={() => { const id = match.chatId; setMatch(null); openChat(id); }} />}
        </div>
      </div>
    </div>
  );
}
