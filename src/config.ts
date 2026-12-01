// Site Configuration
// ------------
// NOTE • The canonical site URL — single source for metadataBase (SEO),
// sitemap.xml and robots.txt. Set NEXT_PUBLIC_SITE_URL per environment;
// the fallback keeps local builds working.
export const isSiteUrlConfigured = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://zameskino.com').replace(/\/+$/, '');

// NOTE • A deploy that forgot NEXT_PUBLIC_SITE_URL (a preview, say) would
// publish canonical/OG URLs for the live domain — warn loudly, and the site
// layout flips robots to noindex until the URL is set.
if (!isSiteUrlConfigured && process.env.NODE_ENV === 'production') {
	console.warn(
		'⚠ NEXT_PUBLIC_SITE_URL is not set — metadata falls back to https://zameskino.com and robots is forced to noindex. Set it per environment before going live.'
	);
}

// Profile
// ------------
// NOTE • Who the site is about — the single source for page metadata, the
// JSON-LD structured data, the share card and llms.txt. Facts mirror the
// /llms page (src/components/LegalPage/content/llms.ts); keep them in step.
export const profile = {
	name: 'Замескино',
	shortName: 'ЗМСК',
	tagline: 'Кино для брендов',
	jobTitle: 'Студия рекламного кино на нейросетях',
	description:
		'Создаём рекламные фильмы, сериалы и видео для брендов и девелоперов. Работы студии Замескино, форматы производства и школа ИИ-видео.',
	email: '',
	locale: 'ru_RU',
	location: { locality: 'Калининград', region: 'Калининградская область', country: 'RU' },
	business: { name: 'Замескино', companyNumber: '' },
	sameAs: ['https://t.me/zameskino'],
	knowsAbout: ['Рекламное кино', 'Кино для девелоперов', 'Сериалы и вертикали', 'Продуктовое видео', 'ИИ-видео'],
} as const;
