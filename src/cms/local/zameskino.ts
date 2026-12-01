// Контент Замескино
// ------------
// NOTE • Пробный стенд: данные лежат здесь, а не в Sanity. Формы повторяют
// ответы GROQ-запросов из ../sanity/queries (снимки — proba-jbt-shapes/),
// поэтому страницы читают их через те же геттеры src/data/content.ts.
// Тексты — только со стейджа v08 (главная, страницы кейсов, вопросы и ответы).

// Constants
// ------------
const VIDEO = '/zames/video';
const STILL = '/zames/kadry';
const LOGO = '/zames/logos';

export const TELEGRAM = 'https://t.me/zameskino';
export const PHONE = '+7 911 498 85 55';

// SECTION • Кейсы
interface Case {
	slug: string;
	name: string;
	kind: string;
	description: string;
	loop: string | null;
	featured: boolean;
}

// NOTE • Порядок — как в «Избранном» стейджа; Сенсоры там нет, она идёт после
const CASES: Case[] = [
	{
		slug: 'morskaya-rezidentsiya',
		name: 'Морская резиденция',
		kind: 'рекламный ролик',
		description:
			'Балет, модный показ, бизнес-класс и ужин у моря: герои привыкли сидеть в первом ряду. Ролик о жилом комплексе, где первый ряд у Балтики становится домом.',
		loop: 'morskaya',
		featured: true,
	},
	{
		slug: 'rada-doors',
		name: 'RADA Doors',
		kind: 'имиджевый ролик',
		description:
			'Кино о дверях, которых почти не видно: интерьер, свет, фактура дерева и человек в кадре вместо каталога.',
		loop: 'rada',
		featured: true,
	},
	{
		slug: 'brokker-sunday-lager',
		name: 'Brokker Sunday Lager',
		kind: 'рекламный ролик',
		description:
			'Море, бассейн, лёд и друзья на пляже: 22 секунды летнего настроения, после которых бутылку Sunday Lager узнают на полке.',
		loop: 'brokker',
		featured: true,
	},
	{
		slug: 'brand-film-dark-fantasy',
		name: 'Тёмное фэнтези',
		kind: 'тест модели seedance 2.5',
		description:
			'Тест Seedance 2.5: два промта по 30 секунд, склеенные встык без монтажа. Получился цельный минутный фильм.',
		loop: 'dark-fantasy',
		featured: true,
	},
	{
		slug: 'strogino',
		name: 'Сити Строгино',
		kind: 'презентационный фильм',
		description:
			'Локация с высоты, private-офисы, терраса с камином, бассейн: полная презентация проекта за 99 секунд.',
		loop: 'strogino',
		featured: true,
	},
	{
		slug: 'velau-park',
		name: 'Велау Парк',
		kind: 'фильм о жизни в проекте',
		description:
			'Переезд родителей, внуки на пороге, ужин при свечах и рыбалка на закате: вместо планировок одна семейная история о жизни в «Велау Парке».',
		loop: 'velau',
		featured: true,
	},
	{
		slug: 'pari-sport',
		name: 'PARI',
		kind: 'имиджевый ролик',
		description:
			'Футбол и киберспорт в одном визуальном мире: удар, полёт мяча, арена. Динамика бренда за 21 секунду.',
		loop: 'pari',
		featured: true,
	},
	{
		slug: 'alchemist-promo',
		name: 'Алхимик',
		kind: 'учебный проект',
		description:
			'Седой алхимик, колба с зельем, котёл. Алексей Замеский сделал этот ролик в прямом эфире курса за 4 часа: от идеи до монтажа, чтобы показать ученикам весь процесс целиком.',
		loop: null,
		featured: true,
	},
	{
		slug: 'residential-comedy',
		name: 'Комедия для жилого квартала',
		kind: 'рекламный ролик жк',
		description:
			'Служба заботы о дворе: линейка к кустам, полировка стекла, голуби. Ирония вместо пафоса в рекламе ЖК.',
		loop: null,
		featured: true,
	},
	{
		slug: 'sensora',
		name: 'Парк-отель Сенсора',
		kind: 'фильм',
		description: 'Фильм о том, как отдых у моря меняется вместе с сезоном.',
		loop: null,
		featured: false,
	},
];

const still = (slug: string) => `${STILL}/${slug}.webp`;
const STILL_ASPECT = 16 / 9;

const toRibbon = (item: Case) => ({
	id: item.slug,
	name: item.name,
	tags: [item.kind],
	isReady: true,
	type: item.loop ? 'video' : 'image',
	poster: still(item.slug),
	video: item.loop ? `${VIDEO}/${item.loop}.mp4` : null,
	href: `/projects/${item.slug}`,
});

const toProject = (item: Case) => ({
	slug: item.slug,
	title: item.name,
	description: item.description,
	hero: { src: still(item.slug), alt: item.name },
	caseBuilder: [
		{
			id: `${item.slug}-main`,
			type: 'single',
			media: item.loop
				? {
						type: 'video',
						alt: item.name,
						src: `${VIDEO}/${item.loop}.mp4`,
						sources: null,
						poster: still(item.slug),
						aspect: STILL_ASPECT,
					}
				: { type: 'image', alt: item.name, src: still(item.slug), aspect: STILL_ASPECT },
		},
	],
	review: null,
	overview: {
		objectives: [item.description],
		deliverables: [item.kind],
		credits: [],
		recognition: [],
		website: null,
	},
	seo: { title: item.name, description: item.description, image: still(item.slug) },
});

// SECTION • Ответы на запросы
export const global = {
	name: 'Замескино',
	shortName: 'ЗМСК',
	tagline: 'Кино для брендов',
	jobTitle: 'Студия рекламного кино на нейросетях',
	description:
		'Создаём рекламные фильмы, сериалы и видео для брендов и девелоперов. Работы студии Замескино, форматы производства и школа ИИ-видео.',
	knowsAbout: ['Рекламное кино', 'Кино для девелоперов', 'Сериалы и вертикали', 'Продуктовое видео', 'ИИ-видео'],
	seo: { title: 'Замескино | Кино для брендов', description: null, image: null },
	email: '',
	bookingLink: '',
	location: { locality: 'Калининград', region: 'Калининградская область', country: 'RU' },
	socials: [{ platform: 'telegram', url: TELEGRAM }],
	businessName: 'Замескино',
	companyNumber: '',
	resumeUrl: null,
};

const logo = (name: string, file: string, width: number, height: number) => ({
	name,
	image: `${LOGO}/${file}.png`,
	width,
	height,
});

export const home = {
	heading: 'Создаём кино для брендов',
	description: 'Снимаем рекламу, фильмы и сериалы. Подбираем формат под вашу историю.',
	logos: [
		logo('ССК', 'logo-012c84fb', 200, 51),
		logo('Калининградстрой Инвест', 'logo-01c22a6d', 233, 58),
		logo('RADEX', 'logo-20a10aec', 214, 42),
		logo('Русская Европа', 'logo-326ff67e', 209, 56),
		logo('ПИК', 'logo-4b18df11', 174, 54),
		logo('Верба', 'logo-74c8b1ee', 98, 109),
		logo('Двери Черноземья', 'logo-84a1df2d', 126, 86),
		logo('RADA Doors', 'logo-bf8064ae', 220, 62),
		logo('SPAR', 'logo-f5e96d7a', 238, 47),
	],
	seo: null,
};

export const projectsPage = {
	featured: CASES.filter(item => item.featured).map(toRibbon),
	all: [],
	others: CASES.filter(item => !item.featured).map(toRibbon),
	seo: { title: 'Работы', description: null, image: null },
};

export const projectSlugs = CASES.map(item => item.slug);

export const project = (slug: unknown) => {
	const found = CASES.find(item => item.slug === slug);
	return found ? toProject(found) : null;
};

const SERVICES = [
	'Рекламные ролики',
	'Имиджевые ролики',
	'Продающие ролики',
	'Короткий метр',
	'Имиджевое кино',
	'Кино для девелоперов',
	'Сериалы и вертикали',
	'Продуктовое видео',
	'Видео для соцсетей',
	'Видео для маркетплейсов',
	'Видео для мероприятий',
	'Анимация и мультфильмы',
	'Персонализированные ролики',
	'Нейроаватары',
];

const STILLS = CASES.map(item => still(item.slug));

export const profilePanel = {
	introEyebrow: 'Студия и школа',
	titleLines: ['Реклама', 'Фильмы', 'Сериалы'],
	introduction: [
		'Замескино создаёт рекламные и имиджевые видео на нейросетях для брендов и девелоперов. 20 лет в креативе и производстве, 200+ реализованных проектов.',
		'Это не замена съёмке, а сильная альтернатива ей. Мы создаём визуальные миры, которые снять на камеру невозможно или слишком дорого: ожившие кадры, невозможные ракурсы, вымышленных персонажей.',
	],
	about: [
		'Мы собираем бриф, пишем концепцию и сценарий, согласовываем их с вами, запускаем генерацию и собираем полный ролик. Главный режиссёр проекта — вы.',
		'Правки бесплатны и не ограничены по количеству — мы работаем до результата и показываем промежуточные материалы, чтобы финал не стал сюрпризом.',
		'Срок производства — до 28 календарных дней. Отдаём Full HD или 4K в MP4 и MOV, в любом соотношении сторон.',
	],
	aboutImages: STILLS.slice(0, 5).map(src => ({ src, alt: '', hotspot: null })),
	designToolkit: null,
	developmentToolkit: null,
	keyboards: { title: 'реализованных проектов', count: 200 },
	featuredOn: {
		eyebrow: 'Шоурил',
		title: 'Морская резиденция',
		linkLabel: 'Смотреть кейс',
		url: '/projects/morskaya-rezidentsiya',
		video: `${VIDEO}/morskaya.mp4`,
		videoSources: null,
	},
	cssda: {
		title: 'Курс ИИ-видео',
		linkLabel: 'Написать в Telegram',
		url: TELEGRAM,
		image: `${STILL}/alchemist-promo.webp`,
		alt: 'Кадр учебного ролика «Алхимик»',
	},
	awards: STILLS.map(src => ({ src, alt: '', hotspot: null })),
	servicesIntro: [
		{ text: 'Снимаем ', highlight: false },
		{ text: 'рекламу', highlight: true },
		{ text: ', ', highlight: false },
		{ text: 'фильмы', highlight: true },
		{ text: ' и ', highlight: false },
		{ text: 'сериалы', highlight: true },
		{ text: ' — и подбираем формат под вашу историю.', highlight: false },
	],
	services: SERVICES.map(title => ({ title, image: null })),
	recognitionIntro:
		'С нами работали ССК, Калининградстрой Инвест, RADEX, «Русская Европа», ПИК, Верба, «Двери Черноземья», RADA Doors и SPAR.',
	recognitionOutro: 'Если финальный результат вас не устроит, мы вернём предоплату в полном объёме.',
	reviews: [],
};
