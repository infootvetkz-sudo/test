// Photo helpers. Images are resized and re-encoded as JPEG in the browser,
// so a 10 MB phone photo becomes ~100–250 KB before it is stored or sent.
// Prototype only: photos live in this browser (localStorage). Later they go to cloud storage.

export const MAX_INPUT_MB = 20;

export class ImageError extends Error {
  constructor(code) { super(code); this.code = code; }
}

export const imageErrorText = (e, lang = 'ru') => {
  const ru = { type: 'Это не фото. Выберите файл JPG, PNG или WEBP.', size: `Файл больше ${MAX_INPUT_MB} МБ. Выберите фото поменьше.`, read: 'Не удалось открыть фото. Попробуйте другой файл.' };
  const kz = { type: 'Бұл фото емес. JPG, PNG немесе WEBP файлын таңдаңыз.', size: `Файл ${MAX_INPUT_MB} МБ-тан үлкен. Кішірек фото таңдаңыз.`, read: 'Фотоны ашу мүмкін болмады. Басқа файлды қолданып көріңіз.' };
  return (lang === 'kz' ? kz : ru)[e?.code] || (lang === 'kz' ? kz : ru).read;
};

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new ImageError('read'));
  img.src = src;
});

/** Resize so the longest side is at most `maxSide`, return a JPEG data URL. */
export async function compressImage(file, { maxSide = 1280, quality = 0.82 } = {}) {
  if (!file) throw new ImageError('read');
  if (file.type && !file.type.startsWith('image/')) throw new ImageError('type');
  if (file.size > MAX_INPUT_MB * 1024 * 1024) throw new ImageError('size');
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); // PNG transparency → white
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}
