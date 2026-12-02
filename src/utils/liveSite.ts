// Ссылки на страницы, которых в этом движке ещё нет: пока они ведут на действующий сайт zameskino.com
// (решение Антона 02.12.2026 — ссылки меню не должны вести на 404). Проверено 02.12.2026: на zameskino.com
// открываются /ceny, /o-studii, /faq, /kino, /blog, /uslugi/*, /formaty/*, /industrii/developeram,
// /obuchenie_video_ii, /vakansii и три документа; /vhod нет и там.

// Constants
// ------------
export const LIVE_SITE = 'https://zameskino.com';
// Страницы, которые уже есть в движке, — остаются внутренними
const ENGINE_ROUTES = [/^\/projects(\/|$)/, /^\/cookies\/?$/, /^\/terms-privacy\/?$/];

// Helpers
// ------------
/** Адрес страницы: внутренний, если она есть в движке, иначе — та же страница на действующем сайте */
export const siteHref = (path: string) =>
	path.startsWith('/') && !ENGINE_ROUTES.some(route => route.test(path)) ? `${LIVE_SITE}${path}` : path;

/** Ведёт ли адрес внутрь движка (для next/link) */
export const isEngineHref = (href: string) => href.startsWith('/');
