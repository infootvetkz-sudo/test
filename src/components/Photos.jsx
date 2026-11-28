import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, X, Star, Loader2 } from 'lucide-react';
import { cx } from '../lib/utils.js';
import { compressImage, imageErrorText } from '../lib/image.js';

export const MAX_PHOTOS = 6;

/** Hidden file input + async compression with loading / error state. */
export function usePhotoPicker(lang, opts) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = () => { setError(''); inputRef.current?.click(); };
  const handle = (onPhotos, { multiple = false, limit = 1 } = {}) => async (e) => {
    const files = Array.from(e.target.files || []).slice(0, multiple ? limit : 1);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true); setError('');
    const out = [];
    for (const f of files) {
      try { out.push(await compressImage(f, opts)); }
      catch (err) { setError(imageErrorText(err, lang)); }
    }
    setBusy(false);
    if (out.length) onPhotos(out);
  };
  return { inputRef, busy, error, pick, handle };
}

/** Full-screen photo viewer. */
export function Lightbox({ src, onClose, label = 'Закрыть' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  if (!src) return null;
  return (
    <div className="fixed inset-0 z-[70] bg-black/90 grid place-items-center p-4" onClick={onClose} role="dialog" aria-modal="true">
      <img src={src} alt="" className="max-w-full max-h-full object-contain rounded-lg" />
      <button type="button" onClick={onClose} aria-label={label}
        className="absolute w-10 h-10 rounded-full bg-white/15 text-white grid place-items-center"
        style={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)', right: 'calc(env(safe-area-inset-right, 0px) + 12px)' }}>
        <X size={22} />
      </button>
    </div>
  );
}

/** Profile gallery: up to 6 photos, first one is the main photo (avatar). */
export function PhotoGallery({ photos, setPhotos, t }) {
  const picker = usePhotoPicker(t.code);
  const [view, setView] = useState(null);
  const free = MAX_PHOTOS - photos.length;
  const add = (list) => setPhotos([...photos, ...list].slice(0, MAX_PHOTOS));
  const remove = (i) => setPhotos(photos.filter((_, j) => j !== i));
  const makeMain = (i) => setPhotos([photos[i], ...photos.filter((_, j) => j !== i)]);

  return (
    <section className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-3" aria-labelledby="photos-title">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id="photos-title" className="font-semibold">{t.ph_title}</h3>
        <span className="text-xs text-muted tabular">{photos.length} / {MAX_PHOTOS}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((src, i) => (
          <div key={i} className="relative aspect-[3/4] rounded-xl overflow-hidden bg-surface2 max-w-full">
            <button type="button" onClick={() => setView(src)} className="block w-full h-full" aria-label={t.ph_open}>
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
            {i === 0
              ? <span className="absolute left-1.5 bottom-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent text-accentink">{t.ph_main}</span>
              : <button type="button" onClick={() => makeMain(i)} aria-label={t.ph_make_main}
                  className="absolute left-1.5 bottom-1.5 w-7 h-7 rounded-full bg-black/55 text-white grid place-items-center"><Star size={13} /></button>}
            <button type="button" onClick={() => remove(i)} aria-label={t.ph_remove}
              className="absolute right-1.5 top-1.5 w-7 h-7 rounded-full bg-black/55 text-white grid place-items-center"><X size={14} /></button>
          </div>
        ))}
        {free > 0 && (
          <button type="button" onClick={picker.pick} disabled={picker.busy}
            className="aspect-[3/4] rounded-xl border-2 border-dashed border-line text-muted hover:border-accent hover:text-accent flex flex-col items-center justify-center gap-1 text-xs font-semibold max-w-full">
            {picker.busy ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
            {t.ph_add}
          </button>
        )}
      </div>
      <input ref={picker.inputRef} id="profile-photos" type="file" accept="image/*" multiple hidden
        onChange={picker.handle(add, { multiple: true, limit: free })} />
      {picker.error && <p role="alert" className="text-xs text-accent">{picker.error}</p>}
      <p className="text-xs text-muted">{t.ph_hint}</p>
      <Lightbox src={view} onClose={() => setView(null)} label={t.ph_close} />
    </section>
  );
}

