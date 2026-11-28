import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, Square, Trash2, KeyRound, MapPin } from 'lucide-react';
import { USERS, byId, MODE_EMOJI } from '../lib/data.js';
import { cx } from '../lib/utils.js';
import { chatStream, assistantSystem, aiErrorText, hasAiKey } from '../lib/ai.js';
import { Avatar, inputCls } from './ui.jsx';

const HISTORY_KEY = 'nwz-assistant-v1';
const loadHistory = () => { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch (e) { return []; } };
const saveHistory = (h) => { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(-40))); } catch (e) {} };

const TOKEN = /\[\[(u\d+)\|(love|friends|business)\]\]/g;

/* Minimal formatter: paragraphs, "- " lists, **bold**. No HTML injection: everything is rendered as text nodes. */
function Inline({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => p.startsWith('**') && p.endsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <React.Fragment key={i}>{p}</React.Fragment>);
}
function TextBlock({ text }) {
  const lines = text.split('\n');
  const out = []; let list = [];
  const flush = () => { if (list.length) { out.push(<ul key={'l' + out.length} className="list-disc pl-5 flex flex-col gap-0.5">{list.map((l, i) => <li key={i}><Inline text={l} /></li>)}</ul>); list = []; } };
  lines.forEach((line) => {
    const m = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (m) { list.push(m[1]); return; }
    flush();
    if (line.trim()) out.push(<p key={'p' + out.length}><Inline text={line.replace(/^#+\s*/, '')} /></p>);
  });
  flush();
  return out;
}

function PersonSuggestion({ id, mode, t, onIntro }) {
  const u = byId[id];
  if (!u || !u.modes[mode]) return null;
  const d = u.modes[mode];
  const sub = mode === 'business' ? `${d.role} · ${d.industry}` : mode === 'friends' ? (d.activities || []).join(', ') : d.goal;
  return (
    <div data-mode={mode} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 my-1">
      <Avatar user={u} size={44} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-tight">{u.name}, <span className="tabular">{u.age}</span> <span className="text-xs">{MODE_EMOJI[mode]}</span></p>
        <p className="text-xs text-muted truncate flex items-center gap-1"><MapPin size={11} />{u.city} · {sub}</p>
      </div>
      <button type="button" onClick={() => onIntro(u, mode)} className="shrink-0 px-3 py-1.5 rounded-full bg-accent text-accentink text-xs font-semibold">{t.as_write}</button>
    </div>
  );
}

function AssistantMessage({ text, streaming, t, onIntro }) {
  const clean = streaming ? text.replace(/\[\[[^\]]*$/, '') : text;
  const pieces = []; let last = 0; let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(clean))) {
    if (m.index > last) pieces.push({ type: 'text', v: clean.slice(last, m.index) });
    pieces.push({ type: 'person', id: m[1], mode: m[2] });
    last = m.index + m[0].length;
  }
  if (last < clean.length) pieces.push({ type: 'text', v: clean.slice(last) });
  return (
    <div className="self-start w-full max-w-[92%] flex gap-2">
      <span className="w-7 h-7 rounded-full bg-accent text-accentink grid place-items-center shrink-0 mt-0.5"><Sparkles size={14} /></span>
      <div className="min-w-0 flex-1 bg-surface border border-line rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm leading-relaxed flex flex-col gap-1.5">
        {pieces.map((p, i) => p.type === 'text'
          ? <TextBlock key={i} text={p.v} />
          : <PersonSuggestion key={i} id={p.id} mode={p.mode} t={t} onIntro={onIntro} />)}
        {streaming && <span className="inline-block w-2 h-4 bg-accent animate-pulse rounded-sm" aria-hidden="true" />}
      </div>
    </div>
  );
}

export function Assistant({ me, mode, chats, t, onIntro, goToSettings }) {
  const [history, setHistory] = useState(loadHistory);
  const [input, setInput] = useState('');
  const [streamText, setStreamText] = useState(null);
  const [error, setError] = useState('');
  const abortRef = useRef(null);
  const partialRef = useRef('');
  const endRef = useRef(null);
  const keyed = hasAiKey();

  useEffect(() => { saveHistory(history); }, [history]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [history.length, streamText]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = async (q) => {
    const question = (q ?? input).trim();
    if (!question || streamText !== null) return;
    setError(''); setInput('');
    const next = [...history, { role: 'user', content: question }];
    setHistory(next);
    setStreamText(''); partialRef.current = '';
    const onDelta = (txt) => { partialRef.current = txt; setStreamText(txt); };
    const ctrl = new AbortController(); abortRef.current = ctrl;
    try {
      const system = assistantSystem({ me, users: USERS, chats, mode, lang: t.code });
      const answer = await chatStream([{ role: 'system', content: system }, ...next.slice(-12)], onDelta, { signal: ctrl.signal });
      setHistory(h => [...h, { role: 'assistant', content: answer }]);
    } catch (e) {
      if (e.name === 'AbortError') {
        const partial = partialRef.current;
        if (partial) setHistory(h => [...h, { role: 'assistant', content: partial }]);
      } else {
        setError(aiErrorText(e, t.code));
      }
    } finally {
      setStreamText(null); abortRef.current = null;
    }
  };

  const suggestions = [t.as_q1, t.as_q2, t.as_q3, t.as_q4];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold flex items-center gap-2"><Sparkles size={18} className="text-accent" />{t.as_title}</h2>
          <p className="text-xs text-muted">{t.as_sub}</p>
        </div>
        {history.length > 0 && (
          <button type="button" onClick={() => { abortRef.current?.abort(); setHistory([]); setError(''); }}
            className="shrink-0 flex items-center gap-1 text-xs font-semibold text-muted px-2.5 py-1.5 rounded-full border border-line bg-surface">
            <Trash2 size={13} />{t.as_clear}
          </button>
        )}
      </div>

      {!keyed && (
        <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-3">
          <p className="text-sm">{t.as_need_key}</p>
          <button type="button" onClick={goToSettings} className="self-start px-4 py-2 rounded-xl bg-accent text-accentink font-semibold text-sm flex items-center gap-2"><KeyRound size={15} />{t.as_add_key}</button>
        </div>
      )}

      <div className="flex flex-col gap-3 min-h-[200px]">
        {history.length === 0 && streamText === null && (
          <div className="flex gap-2">
            <span className="w-7 h-7 rounded-full bg-accent text-accentink grid place-items-center shrink-0 mt-0.5"><Sparkles size={14} /></span>
            <div className="bg-surface border border-line rounded-2xl rounded-tl-md px-3.5 py-2.5 text-sm leading-relaxed">{t.as_hello.replace('{name}', me.name)}</div>
          </div>
        )}
        {history.map((m, i) => m.role === 'user'
          ? <div key={i} className="self-end max-w-[85%] bg-accent text-accentink rounded-2xl rounded-br-md px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap">{m.content}</div>
          : <AssistantMessage key={i} text={m.content} t={t} onIntro={onIntro} />)}
        {streamText !== null && (streamText
          ? <AssistantMessage text={streamText} streaming t={t} onIntro={onIntro} />
          : <div className="self-start text-sm text-muted flex items-center gap-2 pl-9"><span className="w-2 h-2 rounded-full bg-accent animate-pulse" />{t.ai_thinking}</div>)}
        {error && <p role="alert" className="text-sm text-accent">{error}</p>}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-[76px] flex flex-col gap-2 bg-bg pt-2">
        {history.length === 0 && (
          <div className="flex gap-1.5 scroll-x">
            {suggestions.map(s => (
              <button key={s} type="button" onClick={() => ask(s)} disabled={!keyed}
                className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-line bg-surface hover:border-accent disabled:opacity-50">{s}</button>
            ))}
          </div>
        )}
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); ask(); }}>
          <input id="assistant-input" className={inputCls} placeholder={t.as_placeholder} value={input} onChange={e => setInput(e.target.value)} disabled={!keyed} />
          {streamText !== null
            ? <button type="button" onClick={() => abortRef.current?.abort()} aria-label={t.as_stop} className="w-12 shrink-0 rounded-xl border border-line bg-surface grid place-items-center"><Square size={16} /></button>
            : <button type="submit" aria-label={t.send} disabled={!keyed || !input.trim()} className="w-12 shrink-0 rounded-xl bg-accent text-accentink grid place-items-center disabled:opacity-50"><Send size={18} /></button>}
        </form>
      </div>
    </div>
  );
}
