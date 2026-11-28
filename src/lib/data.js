import { Heart, Users, Briefcase, X, Send, MessageCircle, User, MapPin, SlidersHorizontal, Sparkles, Camera, ChevronLeft, ChevronRight, EyeOff, Eye, Check, Compass, RotateCcw, Globe, Building2, Wallet, Clock, Baby, Target, Zap, Pencil, Info } from 'lucide-react';

/* ---------- Reference data ---------- */
export const MODES = ['love', 'friends', 'business'];
export const MODE_ICON = { love: Heart, friends: Users, business: Briefcase };
export const MODE_EMOJI = { love: '❤️', friends: '🤝', business: '💼' };
export const CITIES = ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Усть-Каменогорск', 'Атырау', 'Актобе', 'Павлодар'];
export const LOVE_GOALS = ['Серьёзные отношения', 'Свидания', 'Общение, а там посмотрим'];
export const KIDS = ['Хочу детей', 'Есть дети', 'Пока не думаю', 'Не хочу детей'];
export const LOVE_INTERESTS = ['Горы', 'Кофе', 'Кино', 'Путешествия', 'Музыка', 'Готовка', 'Книги', 'Выставки', 'Йога', 'Собаки'];
export const ACTIVITIES = ['Бег', 'Горы', 'Кино', 'IT-митапы', 'Кофе', 'Настолки', 'Падел', 'Футбол', 'Лыжи', 'Велосипед', 'Путешествия', 'Йога'];
export const FREE_TIME = ['Вечера в будни', 'Выходные', 'Утро перед работой', 'Гибкий график'];
export const ROLES = ['Основатель', 'Инвестор', 'Специалист', 'Топ-менеджер'];
export const INDUSTRIES = ['IT', 'Финтех', 'EdTech', 'Строительство', 'HoReCa / кофейни', 'Креативные индустрии', 'Энергетика', 'Ритейл', 'Маркетинг', 'Медицина', 'Логистика'];
export const REQUESTS = ['Ищу инвестиции', 'Готов инвестировать', 'Ищу партнера в проект', 'Ищу кофаундера', 'Ищу ментора', 'Готов менторить', 'Ищу подрядчика', 'Предлагаю услуги'];
export const ROLE_GROUP = { 'Инвестор': 'investors', 'Основатель': 'startups', 'Специалист': 'experts', 'Топ-менеджер': 'experts' };

export const ICEBREAKERS = {
  love: ['Привет! Вижу, ты тоже любишь горы. Шымбулак или Кок-Жайляу?', 'Какое у тебя любимое место для кофе в городе?', 'Привет! Самое запоминающееся путешествие?'],
  friends: ['Привет! Собираемся на пробежку по Терренкуру в субботу, присоединишься?', 'Во что любишь играть из настолок?', 'Есть компания на поход выходного дня?'],
  business: ['Привет! Заинтересовал ваш проект, удобно созвониться на 15 минут?', 'Добрый день! Какой у вас сейчас главный запрос?', 'Здравствуйте! Можно выслать вам короткий питч-дек?'],
};

/* ---------- Mock users ---------- */
export const USERS = [
  { id: 'u1', name: 'Айгерим', age: 26, city: 'Алматы', job: 'UX-дизайнер в финтехе', g: ['#F7B2A5', '#C2547A'], bio: 'Хожу в горы по выходным и коллекционирую кофейни.',
    modes: { love: { goal: 'Серьёзные отношения', kids: 'Хочу детей', interests: ['Горы', 'Кофе', 'Выставки'] },
             friends: { activities: ['Горы', 'Кофе', 'Настолки'], time: 'Выходные' } }, likes: { love: true, friends: true } },
  { id: 'u2', name: 'Данияр', age: 31, city: 'Астана', job: 'CEO, Qarzhy Pay', g: ['#7C93C9', '#24345E'], bio: 'Строю платёжный сервис для малого бизнеса. Пробегаю полумарафон в Астане каждый год.',
    modes: { business: { role: 'Основатель', industry: 'Финтех', request: 'Ищу инвестиции', amount: '20 млн', currency: '₸', note: 'Seed-раунд, 1 200 платящих магазинов, MRR растёт на 18% в месяц.' },
             friends: { activities: ['Бег', 'Падел'], time: 'Утро перед работой' } }, likes: { business: true } },
  { id: 'u3', name: 'Асель', age: 29, city: 'Алматы', job: 'Бизнес-ангел, ex-Kaspi', g: ['#E9C77B', '#8C6A2A'], bio: 'Инвестирую в EdTech и B2B SaaS на ранней стадии.',
    modes: { business: { role: 'Инвестор', industry: 'EdTech', request: 'Готов инвестировать', amount: '$10–50 тыс.', currency: '$', note: 'Pre-seed и seed. Смотрю команды из Центральной Азии.' },
             love: { goal: 'Серьёзные отношения', kids: 'Пока не думаю', interests: ['Путешествия', 'Книги', 'Йога'] } }, likes: { business: true, love: false } },
  { id: 'u4', name: 'Ерлан', age: 34, city: 'Шымкент', job: 'Директор по строительству', g: ['#9BB89A', '#3E5C4A'], bio: 'Строим жилые комплексы в Шымкенте и Туркестане.',
    modes: { business: { role: 'Топ-менеджер', industry: 'Строительство', request: 'Ищу подрядчика', amount: '150 млн', currency: '₸', note: 'Нужны подрядчики по фасадным работам и BIM-проектированию.' },
             love: { goal: 'Серьёзные отношения', kids: 'Хочу детей', interests: ['Путешествия', 'Готовка', 'Собаки'] } }, likes: { business: false, love: true } },
  { id: 'u5', name: 'Мадина', age: 24, city: 'Караганда', job: 'Совладелица кофейни Dala Coffee', g: ['#D9A07A', '#7B4A33'], bio: 'Варю кофе и мечтаю о сети кофеен в регионах.',
    modes: { love: { goal: 'Свидания', kids: 'Пока не думаю', interests: ['Кофе', 'Музыка', 'Кино'] },
             friends: { activities: ['Кофе', 'Настолки', 'Кино'], time: 'Вечера в будни' },
             business: { role: 'Основатель', industry: 'HoReCa / кофейни', request: 'Ищу партнера в проект', amount: '15 млн', currency: '₸', note: 'Открываем вторую точку. Окупаемость первой — 14 месяцев.' } }, likes: { friends: true, business: true } },
  { id: 'u6', name: 'Арман', age: 28, city: 'Алматы', job: 'Backend-разработчик (Go)', g: ['#8FB5D8', '#2F5F88'], bio: 'Хожу на митапы Astana Hub и бегаю по Терренкуру.',
    modes: { friends: { activities: ['IT-митапы', 'Бег', 'Горы'], time: 'Вечера в будни' },
             business: { role: 'Специалист', industry: 'IT', request: 'Ищу кофаундера', amount: '', currency: '₸', note: 'Есть MVP сервиса для автосервисов, ищу продакта или продажника.' } }, likes: { friends: true } },
  { id: 'u7', name: 'Жанар', age: 32, city: 'Астана', job: 'Креативный продюсер', g: ['#C6A3D9', '#5E3C7A'], bio: 'Делаю клипы и рекламу для казахстанских брендов.',
    modes: { business: { role: 'Специалист', industry: 'Креативные индустрии', request: 'Предлагаю услуги', amount: 'от 2 млн', currency: '₸', note: 'Продакшн полного цикла: идея, съёмка, пост.' },
             friends: { activities: ['Кино', 'Путешествия', 'Йога'], time: 'Гибкий график' } }, likes: { friends: false, business: true } },
  { id: 'u8', name: 'Нурлан', age: 41, city: 'Атырау', job: 'Партнёр, Caspian Ventures', g: ['#A7B0BE', '#2B3442'], bio: '15 лет в нефтегазе, теперь инвестирую в промышленные технологии.',
    modes: { business: { role: 'Инвестор', industry: 'Энергетика', request: 'Готов инвестировать', amount: '50–200 млн', currency: '₸', note: 'Industrial tech, логистика, энергоэффективность.' } }, likes: { business: false } },
  { id: 'u9', name: 'Дана', age: 27, city: 'Усть-Каменогорск', job: 'Врач-кардиолог', g: ['#F0C1C9', '#9C4E62'], bio: 'Зимой на Алтае на лыжах, летом в походах.',
    modes: { love: { goal: 'Серьёзные отношения', kids: 'Хочу детей', interests: ['Горы', 'Книги', 'Путешествия'] },
             friends: { activities: ['Лыжи', 'Горы', 'Велосипед'], time: 'Выходные' } }, likes: { love: true } },
  { id: 'u10', name: 'Тимур', age: 30, city: 'Алматы', job: 'Head of Marketing, e-com', g: ['#8ED0C0', '#1F6B5E'], bio: 'Люблю падел, джаз и хорошие маркетинговые кейсы.',
    modes: { love: { goal: 'Общение, а там посмотрим', kids: 'Пока не думаю', interests: ['Музыка', 'Кофе', 'Путешествия'] },
             friends: { activities: ['Падел', 'Футбол', 'Кофе'], time: 'Вечера в будни' },
             business: { role: 'Специалист', industry: 'Маркетинг', request: 'Готов менторить', amount: '', currency: '₸', note: 'Помогаю стартапам с performance-маркетингом и запуском в Казахстане.' } }, likes: { love: false, friends: true, business: true } },
];
export const byId = Object.fromEntries(USERS.map(u => [u.id, u]));

export const REPLIES = {
  love: ['Привет! Очень приятно 😊', 'Ха, согласна. А ты как проводишь выходные?', 'Давай как-нибудь выпьем кофе?'],
  friends: ['Привет! Да, я в деле 🙌', 'Отлично, во сколько собираемся?', 'Могу позвать ещё пару друзей.'],
  business: ['Добрый день! Спасибо за интро.', 'Да, давайте созвонимся. Четверг после 15:00 удобно?', 'Пришлите, пожалуйста, деталей, посмотрю.'],
};

export const SAMPLE_CHATS = [
  { id: 'c1', userId: 'u2', mode: 'business', unread: 1, msgs: [
    { me: true, t: 'Данияр, привет! Видела ваш питч на Astana Hub, интересный кейс с MRR.', time: '10:12' },
    { me: false, t: 'Добрый день! Спасибо 🙏 Удобно созвониться завтра на 15 минут?', time: '10:40' } ] },
  { id: 'c2', userId: 'u9', mode: 'love', unread: 0, msgs: [
    { me: false, t: 'Привет! Тоже обожаешь Алтай?', time: 'вчера' },
    { me: true, t: 'Да! Были на Белухе прошлым летом.', time: 'вчера' } ] },
  { id: 'c3', userId: 'u6', mode: 'friends', unread: 2, msgs: [
    { me: false, t: 'Привет! В субботу бежим 10 км по Терренкуру, присоединяйся.', time: '09:05' },
    { me: false, t: 'Старт в 8:00 у Весновки.', time: '09:06' } ] },
];

export const DEFAULT_PROFILE = {
  name: 'Алия', age: 27, city: 'Алматы', photo: null, bio: 'Продакт-менеджер в EdTech. Люблю горы, кофе и хорошие стартап-истории.',
  modes: {
    love: { on: true, visible: true, goal: 'Серьёзные отношения', kids: 'Хочу детей', interests: ['Горы', 'Кофе', 'Путешествия'] },
    friends: { on: true, visible: true, activities: ['Горы', 'Бег', 'Настолки'], time: 'Выходные' },
    business: { on: true, visible: true, role: 'Специалист', industry: 'EdTech', request: 'Ищу кофаундера', amount: '', currency: '₸', note: 'Ищу технического кофаундера для платформы подготовки к ЕНТ.' },
  }
};

