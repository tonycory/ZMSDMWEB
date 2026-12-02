// Ссылки на страницы, которых в движке ещё нет, ведут на заглушку /skoro — «Раздел скоро».
// Решение Антона 02.12.2026: «заглушка вообще на будущее нужна везде, где мы ещё не добили связки».
// Готова страница — добавь её адрес в READY, и все ссылки на неё заработают сами.

// Constants
// ------------
export const STUB = '/skoro';
// Страницы, которые уже есть в движке
const READY = [/^\/$/, /^\/projects(\/|$)/, /^\/cookies\/?$/, /^\/terms-privacy\/?$/, /^\/skoro\/?$/];

// Helpers
// ------------
/** Адрес для ссылки: сама страница, если она готова, иначе заглушка. Внешние адреса не трогает. */
export const pageHref = (path: string) => {
	if (!path.startsWith('/')) return path;
	const page = path.split('#')[0] ?? path;
	return READY.some(route => route.test(page)) ? path : STUB;
};
