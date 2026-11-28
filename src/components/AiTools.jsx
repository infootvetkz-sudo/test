import React, { useState } from 'react';
import { Sparkles, Loader2, KeyRound, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import { cx } from '../lib/utils.js';
import { inputCls, Field } from './ui.jsx';
import { getAiSettings, saveAiSettings, testConnection, explainMatch, improveText, aiErrorText, DEFAULT_MODEL } from '../lib/ai.js';

/** Runs an async AI call and tracks loading / error state. */
export function useAi(lang) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn) => {
    setLoading(true); setError('');
    try { return await fn(); }
    catch (e) { setError(aiErrorText(e, lang)); return null; }
    finally { setLoading(false); }
  };
  return { loading, error, run, clearError: () => setError('') };
}

export function AiButton({ onClick, loading, children, small, id }) {
  return (
    <button id={id} type="button" onClick={onClick} disabled={loading}
      className={cx('inline-flex items-center gap-1.5 rounded-full border border-accent text-accent font-semibold bg-accentsoft hover:opacity-90 disabled:opacity-60 shrink-0',
        small ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5')}>
      {loading ? <Loader2 size={small ? 12 : 14} className="animate-spin" /> : <Sparkles size={small ? 12 : 14} />}
      {children}
    </button>
  );
}

export function AiErrorNote({ error }) {
  if (!error) return null;
  return <p role="alert" className="text-xs text-accent flex items-start gap-1.5"><AlertCircle size={13} className="shrink-0 mt-0.5" />{error}</p>;
}

/* ---------- "Why you match" on a discovery card ---------- */
const reasonCache = new Map();

export function MatchReason({ me, user, mode, t }) {
  const cacheKey = `${user.id}:${mode}`;
  const [text, setText] = useState(reasonCache.get(cacheKey) || '');
  const ai = useAi(t.code);
  const load = async () => {
    const r = await ai.run(() => explainMatch({ me, user, mode, lang: t.code }));
    if (r) { reasonCache.set(cacheKey, r); setText(r); }
  };
  if (text) {
    return (
      <div className="rounded-2xl bg-accentsoft px-4 py-3 flex gap-2 text-sm leading-relaxed anim-pop">
        <Sparkles size={15} className="text-accent shrink-0 mt-0.5" />
        <p><span className="font-semibold text-accent">{t.ai_why}. </span>{text}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <AiButton onClick={load} loading={ai.loading}>{ai.loading ? t.ai_thinking : t.ai_why}</AiButton>
      <AiErrorNote error={ai.error} />
    </div>
  );
}

/* ---------- Settings block in Profile ---------- */
export function AiSettings({ t }) {
  const initial = getAiSettings();
  const [key, setKey] = useState(initial.key);
  const [model, setModel] = useState(initial.model);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState(initial.key ? 'saved' : 'none'); // none | saved | checking | ok | error
  const [error, setError] = useState('');

  const persist = () => saveAiSettings({ key: key.trim(), model: model.trim() || DEFAULT_MODEL });
  const check = async () => {
    persist(); setStatus('checking'); setError('');
    try { await testConnection({ key: key.trim(), model: model.trim() || DEFAULT_MODEL }); setStatus('ok'); }
    catch (e) { setStatus('error'); setError(aiErrorText(e, t.code)); }
  };
  const remove = () => { setKey(''); saveAiSettings({ key: '', model: model.trim() || DEFAULT_MODEL }); setStatus('none'); setError(''); };

  return (
    <section className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-4" aria-labelledby="ai-settings-title">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-accentsoft text-accent grid place-items-center shrink-0"><Sparkles size={18} /></span>
        <div className="min-w-0">
          <h3 id="ai-settings-title" className="font-semibold">{t.ai_title}</h3>
          <p className="text-xs text-muted leading-relaxed">{t.ai_desc}</p>
        </div>
      </div>

      <Field label={t.ai_key}>
        <div className="flex gap-2">
          <input id="ai-key" type={show ? 'text' : 'password'} autoComplete="off" spellCheck="false" className={inputCls + ' font-mono text-sm'}
            placeholder="sk-or-v1-…" value={key} onChange={e => { setKey(e.target.value); setStatus('none'); }} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? t.ai_hide : t.ai_show}
            className="w-12 shrink-0 rounded-xl border border-line grid place-items-center text-muted">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
      </Field>
      <Field label={t.ai_model}>
        <input id="ai-model" className={inputCls + ' font-mono text-sm'} value={model} onChange={e => setModel(e.target.value)} placeholder={DEFAULT_MODEL} />
      </Field>
      <p className="text-xs text-muted -mt-2">{t.ai_model_hint}</p>

      <div className="flex gap-2">
        <button type="button" onClick={check} disabled={!key.trim() || status === 'checking'}
          className="flex-1 py-2.5 rounded-xl bg-accent text-accentink font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
          {status === 'checking' ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}{t.ai_save_check}
        </button>
        {initial.key || key ? <button type="button" onClick={remove} className="px-4 rounded-xl border border-line font-semibold text-sm">{t.ai_remove}</button> : null}
      </div>
      {status === 'ok' && <p className="text-sm text-accent flex items-center gap-1.5 font-semibold"><Check size={16} />{t.ai_ok}</p>}
      {status === 'error' && <AiErrorNote error={error} />}

      <p className="text-[11px] text-muted leading-relaxed border-t border-line pt-3">{t.ai_warning}</p>
    </section>
  );
}

/* ---------- "Improve with AI" under a text field ---------- */
export function AiImprove({ kind, text, me, mode, t, onResult, id }) {
  const ai = useAi(t.code);
  const go = async () => {
    const r = await ai.run(() => improveText({ kind, text, me, mode, lang: t.code }));
    if (r) onResult(r);
  };
  return (
    <div className="flex flex-col gap-1.5 items-start">
      <AiButton id={id} small onClick={go} loading={ai.loading}>{ai.loading ? t.ai_thinking : (text?.trim() ? t.ai_improve : t.ai_write)}</AiButton>
      <AiErrorNote error={ai.error} />
    </div>
  );
}
