// AI helpers on top of OpenRouter (https://openrouter.ai).
//
// DEMO MODE: the API key is typed in by the user and kept in this browser's localStorage,
// and requests go straight from the browser to OpenRouter. This is fine for testing
// on your own device, but NOT for real users: anyone with access to the browser can read the key.
// Before launch, move these calls to a server (e.g. a Supabase Edge Function) and keep the key there.

const SETTINGS_KEY = 'nwz-ai-v1';
const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
export const DEFAULT_MODEL = 'openrouter/auto';

export function getAiSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    return { key: s?.key || '', model: s?.model || DEFAULT_MODEL };
  } catch (e) {
    return { key: '', model: DEFAULT_MODEL };
  }
}

export function saveAiSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
}

export const hasAiKey = () => Boolean(getAiSettings().key);

export class AiError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

const ERROR_TEXT = {
  ru: {
    no_key: 'Добавьте ключ OpenRouter: Профиль → ИИ-помощник.',
    auth: 'OpenRouter не принял ключ. Проверьте его в Профиле → ИИ-помощник.',
    credits: 'На балансе OpenRouter закончились средства. Пополните баланс на openrouter.ai.',
    rate: 'Слишком много запросов. Подождите минуту и попробуйте снова.',
    model: 'Модель не найдена. Проверьте название модели в Профиле → ИИ-помощник.',
    network: 'Нет связи с OpenRouter. Проверьте интернет и попробуйте снова.',
    empty: 'ИИ вернул пустой ответ. Попробуйте ещё раз.',
    other: 'OpenRouter вернул ошибку. Попробуйте ещё раз.',
  },
  kz: {
    no_key: 'OpenRouter кілтін қосыңыз: Профиль → ЖИ-көмекші.',
    auth: 'OpenRouter кілтті қабылдамады. Профиль → ЖИ-көмекші бөлімінде тексеріңіз.',
    credits: 'OpenRouter балансында қаражат таусылды. openrouter.ai сайтында толтырыңыз.',
    rate: 'Сұраныс тым көп. Бір минут күтіп, қайталаңыз.',
    model: 'Модель табылмады. Профиль → ЖИ-көмекші бөлімінде модель атауын тексеріңіз.',
    network: 'OpenRouter-мен байланыс жоқ. Интернетті тексеріп, қайталаңыз.',
    empty: 'ЖИ бос жауап қайтарды. Қайталап көріңіз.',
    other: 'OpenRouter қате қайтарды. Қайталап көріңіз.',
  },
};
export const aiErrorText = (err, lang = 'ru') =>
  (ERROR_TEXT[lang] || ERROR_TEXT.ru)[err?.code] || (ERROR_TEXT[lang] || ERROR_TEXT.ru).other;

async function chat(messages, { maxTokens = 400, temperature = 0.8, settings } = {}) {
  const { key, model } = settings || getAiSettings();
  if (!key) throw new AiError('no_key', 'No API key');
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof location !== 'undefined' ? location.origin : 'https://networkingz.kz',
        'X-Title': 'networkingz.kz',
      },
      body: JSON.stringify({ model: model || DEFAULT_MODEL, messages, max_tokens: maxTokens, temperature }),
    });
  } catch (e) {
    throw new AiError('network', e.message);
  }
  if (!res.ok) {
    const code = res.status === 401 || res.status === 403 ? 'auth'
      : res.status === 402 ? 'credits'
      : res.status === 429 ? 'rate'
      : res.status === 400 || res.status === 404 ? 'model'
      : 'other';
    let detail = '';
    try { detail = (await res.json())?.error?.message || ''; } catch (e) {}
    throw new AiError(code, detail || `HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new AiError('empty', 'Empty response');
  return text;
}

/* ---------- Context builders ---------- */
// Only fields that belong to the current mode are sent, so e.g. family plans never leak into a business intro.

const MODE_NAME = { love: 'знакомства для отношений', friends: 'поиск друзей и компании для досуга', business: 'деловой нетворкинг' };
const langName = (lang) => (lang === 'kz' ? 'казахском языке' : 'русском языке');

function describe(person, mode) {
  const d = person.modes?.[mode] || {};
  const base = [`Имя: ${person.name}`, `Возраст: ${person.age}`, `Город: ${person.city}`];
  if (mode === 'business') {
    if (person.job) base.push(`Должность: ${person.job}`);
    base.push(`Роль: ${d.role || '—'}`, `Индустрия: ${d.industry || '—'}`, `Запрос: ${d.request || '—'}`);
    if (d.amount) base.push(`Сумма: ${d.amount} ${d.currency || ''}`.trim());
    if (d.note) base.push(`Подробности: ${d.note}`);
  } else if (mode === 'friends') {
    base.push(`Активности: ${(d.activities || []).join(', ') || '—'}`, `Свободное время: ${d.time || '—'}`);
    if (person.bio) base.push(`О себе: ${person.bio}`);
  } else {
    base.push(`Цель: ${d.goal || '—'}`, `Интересы: ${(d.interests || []).join(', ') || '—'}`);
    if (person.bio) base.push(`О себе: ${person.bio}`);
  }
  return base.join('\n');
}

const SYSTEM = (lang) =>
  `Ты помощник в приложении networkingz.kz для знакомств и нетворкинга в Казахстане. ` +
  `Пиши на ${langName(lang)}, естественно и по-человечески, без канцелярита и без эмодзи в начале фраз. ` +
  `Учитывай местный контекст (города, места, культура Казахстана), но не выдумывай факты о людях сверх анкеты.`;

function parseList(text) {
  try {
    const m = text.match(/\[[\s\S]*\]/);
    if (m) {
      const arr = JSON.parse(m[0]);
      if (Array.isArray(arr)) return arr.map(String).map(s => s.trim()).filter(Boolean);
    }
  } catch (e) {}
  return text.split('\n').map(s => s.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').replace(/^["«]|["»]$/g, '').trim()).filter(Boolean);
}

/* ---------- Features ---------- */

export async function generateIcebreakers({ me, user, mode, lang, history = [] }) {
  const tone = mode === 'business' ? 'деловой, вежливый, на «вы», с конкретным предложением (созвон, встреча, вопрос по проекту)'
    : mode === 'friends' ? 'дружелюбный, лёгкий, на «ты», с предложением что-то сделать вместе'
    : 'тёплый, лёгкий, на «ты», с искренним интересом, без пошлости и банальных комплиментов';
  const chatPart = history.length
    ? `\n\nПоследние сообщения в чате:\n${history.slice(-6).map(m => (m.me ? 'Я: ' : `${user.name}: `) + (m.t || '[фото]')).join('\n')}\nПредложи, как продолжить разговор.`
    : '\n\nЭто первое сообщение после лайка.';
  const text = await chat([
    { role: 'system', content: SYSTEM(lang) },
    { role: 'user', content:
      `Режим: ${MODE_NAME[mode]}.\n\nМоя анкета:\n${describe(me, mode)}\n\nАнкета собеседника:\n${describe(user, mode)}${chatPart}\n\n` +
      `Придумай 3 разных коротких сообщения (до 160 символов) от меня собеседнику. Тон: ${tone}. ` +
      `Опирайся на конкретные детали из анкеты собеседника и на то, что у нас общего. ` +
      `Ответь только JSON-массивом из 3 строк.` },
  ], { maxTokens: 350 });
  const list = parseList(text).slice(0, 3);
  if (!list.length) throw new AiError('empty', 'No icebreakers');
  return list;
}

export async function improveText({ kind, text, me, mode, lang }) {
  const task = kind === 'business'
    ? `Перепиши описание делового запроса для анкеты в режиме «Бизнес». 1–2 предложения, до 220 символов: что за проект или опыт, что именно ищу, цифры если они есть. Без хвастовства и воды.`
    : `Перепиши текст «О себе» для анкеты. 1–2 предложения, до 180 символов, живо и конкретно, чтобы человеку захотелось написать.`;
  const ctx = describe(me, mode || 'love');
  const out = await chat([
    { role: 'system', content: SYSTEM(lang) },
    { role: 'user', content: `${task}\n\nКонтекст анкеты:\n${ctx}\n\nТекущий текст: ${text?.trim() ? `«${text.trim()}»` : '(пусто, придумай по анкете)'}\n\nОтветь только готовым текстом, без кавычек и пояснений.` },
  ], { maxTokens: 220, temperature: 0.7 });
  return out.replace(/^["«]|["»]$/g, '').trim();
}

export async function explainMatch({ me, user, mode, lang }) {
  const out = await chat([
    { role: 'system', content: SYSTEM(lang) },
    { role: 'user', content:
      `Режим: ${MODE_NAME[mode]}.\n\nМоя анкета:\n${describe(me, mode)}\n\nАнкета человека:\n${describe(user, mode)}\n\n` +
      `В 1–2 коротких предложениях (до 200 символов) объясни мне, почему нам стоит познакомиться: что общего или чем мы полезны друг другу, и о чём заговорить. Обращайся ко мне на «вы». Ответь только текстом.` },
  ], { maxTokens: 180, temperature: 0.6 });
  return out.replace(/^["«]|["»]$/g, '').trim();
}

export async function testConnection(settings) {
  return chat([{ role: 'user', content: 'Ответь одним словом: ок' }], { maxTokens: 5, temperature: 0, settings });
}

/* ---------- Assistant (free chat agent) ---------- */

// Streams the answer token by token. onDelta receives the full text so far.
export async function chatStream(messages, onDelta, { maxTokens = 900, temperature = 0.7, signal } = {}) {
  const { key, model } = getAiSettings();
  if (!key) throw new AiError('no_key', 'No API key');
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      signal,
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof location !== 'undefined' ? location.origin : 'https://networkingz.kz',
        'X-Title': 'networkingz.kz',
      },
      body: JSON.stringify({ model: model || DEFAULT_MODEL, messages, max_tokens: maxTokens, temperature, stream: true }),
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new AiError('network', e.message);
  }
  if (!res.ok) {
    const code = res.status === 401 || res.status === 403 ? 'auth' : res.status === 402 ? 'credits'
      : res.status === 429 ? 'rate' : res.status === 400 || res.status === 404 ? 'model' : 'other';
    throw new AiError(code, `HTTP ${res.status}`);
  }
  // Non-streaming fallback (some proxies or models ignore stream: true)
  if (!res.body || !(res.headers.get('content-type') || '').includes('event-stream')) {
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || '';
    if (!text) throw new AiError('empty', 'Empty response');
    onDelta(text);
    return text;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '', full = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop();
    for (const line of lines) {
      const l = line.trim();
      if (!l.startsWith('data:')) continue; // skips ": OPENROUTER PROCESSING" keep-alive comments
      const payload = l.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const j = JSON.parse(payload);
        if (j.error) throw new AiError('other', j.error.message || 'stream error');
        const delta = j.choices?.[0]?.delta?.content;
        if (delta) { full += delta; onDelta(full); }
      } catch (e) {
        if (e instanceof AiError) throw e;
      }
    }
  }
  if (!full.trim()) throw new AiError('empty', 'Empty response');
  return full;
}

function describeAll(person) {
  return MODES_ALL.filter(m => person.modes?.[m] && (person.modes[m].on !== false))
    .map(m => `  [${m}] ` + describe(person, m).split('\n').slice(3).join('; '))
    .join('\n');
}
const MODES_ALL = ['love', 'friends', 'business'];

export function assistantSystem({ me, users, chats, mode, lang }) {
  const people = users.map(u => `- id=${u.id}: ${u.name}, ${u.age}, ${u.city}${u.job ? ', ' + u.job : ''}\n${describeAll(u)}`).join('\n');
  const myModes = MODES_ALL.filter(m => me.modes[m]?.on);
  const chatList = chats.map(c => {
    const u = users.find(x => x.id === c.userId);
    const last = c.msgs.slice(-3).map(m => (m.me ? 'Я' : u?.name) + ': ' + (m.t || '[фото]')).join(' / ');
    return `- ${u?.name} (id=${c.userId}, режим ${c.mode}): ${last || 'переписки пока нет'}`;
  }).join('\n');
  return `${SYSTEM(lang)}

Ты — личный ИИ-агент пользователя в networkingz.kz. Помогаешь находить нужных людей, готовиться к знакомствам и встречам, писать сообщения и улучшать анкету.

Анкета пользователя (${me.name}, ${me.age}, ${me.city}). О себе: ${me.bio || '—'}
${myModes.map(m => `  [${m}] ` + describe(me, m).split('\n').slice(3).join('; ')).join('\n') || '  (режимы выключены)'}
Сейчас в ленте выбран режим: ${mode}.

Люди в ленте (режимы: love — отношения, friends — друзья, business — бизнес):
${people}

Текущие чаты пользователя:
${chatList || '- нет'}

Правила:
- Рекомендуй только людей из списка выше. Не выдумывай людей и факты.
- Когда рекомендуешь человека, поставь на отдельной строке метку [[id|режим]], например [[u3|business]]. Режим должен быть одним из режимов этого человека. Приложение покажет на месте метки карточку с кнопкой «Написать».
- Учитывай контекст режима: в бизнесе не обсуждай семью и внешность, в отношениях не обсуждай деньги и инвестиции.
- Отвечай коротко и по делу: 2–6 предложений или короткий список. Можно использовать **жирный** и списки через «- ».
- Не проси и не обсуждай пароли, ключи и платёжные данные.`;
}
