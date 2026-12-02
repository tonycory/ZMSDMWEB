'use client';

// Imports
// ------------
import { PHONE, TELEGRAM } from '@cms/local/zameskino';
import Logo from '@parts/Logo';
import { STUB } from '@utils/pageHref';
import { gsap } from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Styles + Interfaces
// ------------
import type * as I from './interface';
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Состав и порядок — от Антона (02.12.2026). Пункт с карточками открывает подменю, как у PrimeAsia;
// карточки ведут только туда, что есть в движке: страницы работ, блок форматов в панели «Студия»,
// а разделы, которых ещё нет, — на заглушку «Раздел скоро» (/skoro).
const STILL = '/zames/kadry';
const still = (name: string) => `${STILL}/${name}.webp`;
const work = (slug: string, title: string): I.MenuCard => ({ title, image: still(slug), href: `/projects/${slug}` });
const format = (title: string, image: string): I.MenuCard => ({ title, image: still(image), formats: true });
const soon = (title: string, image: string): I.MenuCard => ({
	title,
	note: 'Раздел скоро',
	image: still(image),
	href: STUB,
});

const ITEMS: I.MenuItem[] = [
	{
		label: 'Работы',
		kind: 'odd-first',
		cards: [
			{ title: 'Все работы', image: still('brand-film-dark-fantasy'), href: '/projects' },
			work('morskaya-rezidentsiya', 'Морская резиденция'),
			work('rada-doors', 'RADA Doors'),
			work('pari-sport', 'PARI'),
			work('brokker-sunday-lager', 'Brokker Sunday Lager'),
		],
	},
	{
		label: 'Услуги и цены',
		kind: 'even',
		// Те же четыре формата, что в блоке «Кино под вашу задачу»; карточка открывает этот блок
		cards: [
			format('Рекламное кино', 'brokker-sunday-lager'),
			format('Кино для девелоперов', 'strogino'),
			format('Сериалы и вертикали', 'residential-comedy'),
			format('Продуктовое видео', 'rada-doors'),
		],
	},
	{
		label: 'Девелоперам',
		kind: 'even',
		cards: [
			work('strogino', 'Сити Строгино'),
			work('velau-park', 'Велау Парк'),
			work('morskaya-rezidentsiya', 'Морская резиденция'),
			work('residential-comedy', 'Комедия для жилого квартала'),
		],
	},
	{ label: 'Обучение', kind: 'full', cards: [soon('Обучение', 'alchemist-promo')] },
	{ label: 'Блог', kind: 'full', cards: [soon('Блог', 'sensora')] },
	{ label: 'О нас', about: true },
	{ label: 'В команду', kind: 'full', cards: [soon('В команду', 'velau-park')] },
];
const PHONE_HREF = `tel:${PHONE.replace(/[^\d+]/g, '')}`;

// Замер меню primeasialeather.com (02.12.2026, kopii_refov/_razbor/primeasia): белая панель растёт из кнопки
// в правую половину экрана — горизонталь и скругление power4.inOut 0,6 с, вертикаль отстаёт на 40 мс
// при открытии и опережает на 40 мс при закрытии. Остальное движение — CSS-переходы в styles.module.scss.
const GROW = 0.6;
const LAG = 0.04;
const EDGE = 10;
const SHEET_RADIUS = 20;
// Панель «Студия» открывается со сдвигом; к блоку форматов прокручиваю после её раскрытия
const FORMATS_AFTER_MS = 700;
const DESKTOP = '(min-width: 1024px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

// Component
// ------------
// Карточка подменю: кадр, заголовок, круг со стрелкой; вся карточка — одна ссылка или кнопка
const Card = ({ card, index, onPick }: { card: I.MenuCard; index: number; onPick: (card: I.MenuCard) => void }) => (
	<article className={s.card} style={{ '--i': index } as CSSProperties}>
		<div className={s.media}>
			<Image src={card.image} alt='' fill sizes='(min-width: 1024px) 25vw, 50vw' />
		</div>
		{card.href ? (
			<Link href={card.href} className={s.title} onClick={() => onPick(card)}>
				{card.title}
			</Link>
		) : (
			<button type='button' className={s.title} onClick={() => onPick(card)}>
				{card.title}
			</button>
		)}
		{card.note && <span className={s.note}>{card.note}</span>}
		<span className={s.go} aria-hidden='true'>
			<svg viewBox='0 0 15 12' aria-hidden='true'>
				<path d='M0 6h13.5M9 1.2 13.8 6 9 10.8' />
			</svg>
			<svg viewBox='0 0 15 12' aria-hidden='true' data-clone>
				<path d='M0 6h13.5M9 1.2 13.8 6 9 10.8' />
			</svg>
		</span>
	</article>
);

// Меню в шапке — копия бокового меню PrimeAsia (решение Антона 02.12.2026): на десктопе белая панель вырастает
// из значка в правую половину, слева затемнение со знаком студии; пункт с карточками раскрывает слева вторую
// белую панель из кружка у пункта. На телефоне сверху съезжает белый лист, подменю — снизу бежевый лист.
const HeaderMenu = ({ isOpen, trigger, onClose, onAbout, onTalk }: I.HeaderMenuProps) => {
	// Refs
	const root = useRef<HTMLDivElement>(null);
	const sheet = useRef<HTMLDivElement>(null);
	const close = useRef<HTMLButtonElement>(null);
	const triggers = useRef<(HTMLButtonElement | null)[]>([]);
	// Доли пути панели: px — горизонталь и скругление, py — вертикаль
	const path = useRef({ px: 0, py: 0 });

	// State
	// NOTE • Меню выносится в body: шапка живёт внутри слоя сцены движка (z-index 1 с transform),
	// и оттуда меню не перекрыло бы панель cookies и другие окна верхнего уровня
	const [host, setHost] = useState<HTMLElement | null>(null);
	// Открытое подменю (-1 — нет) и пункт под мышью: за ним едет белый кружок со стрелкой
	const [active, setActive] = useState(-1);
	const [hover, setHover] = useState<{ index: number; first: boolean } | null>(null);

	// Effects
	useEffect(() => setHost(document.body), []);

	// Меню закрылось — подменю тоже
	useEffect(() => {
		if (!isOpen) {
			setActive(-1);
			setHover(null);
		}
	}, [isOpen]);

	// Белая панель: каждая сторона рамки идёт от прямоугольника значка к правой половине экрана
	// biome-ignore lint/correctness/useExhaustiveDependencies: refs появляются после монтирования портала в host.
	useEffect(() => {
		const box = sheet.current;
		const btn = trigger.current;
		if (!box || !btn) return;
		const draw = () => {
			const W = innerWidth;
			const H = innerHeight;
			const b = btn.getBoundingClientRect();
			const half = W / 2 - 5;
			// В закрытом виде рамка на 5 px ниже кнопки сверху и снизу — как в оригинале
			const shrink = isOpen ? 0 : 5;
			const { px, py } = path.current;
			const lerp = (a: number, z: number, k: number) => a + (z - a) * k;
			const l = lerp(b.left, W - half, px);
			const r = lerp(b.right, W - EDGE, px);
			const t = lerp(b.top + shrink, EDGE, py);
			const btm = lerp(b.bottom - shrink, H - EDGE, py);
			const rad = lerp(b.height / 2, SHEET_RADIUS, px);
			box.style.clipPath = `inset(${t}px ${W - r}px ${H - btm}px ${l}px round ${rad}px)`;
		};
		const target = isOpen ? 1 : 0;
		const reduced = matchMedia(REDUCED).matches || !matchMedia(DESKTOP).matches;
		const tl = gsap.timeline({ onUpdate: draw });
		if (reduced) {
			path.current = { px: target, py: target };
			draw();
		} else {
			// При открытии вертикаль отстаёт, при закрытии — опережает
			tl.to(path.current, { px: target, duration: GROW, ease: 'power4.inOut' }, isOpen ? 0 : LAG).to(
				path.current,
				{ py: target, duration: GROW, ease: 'power4.inOut' },
				isOpen ? LAG : 0
			);
		}
		addEventListener('resize', draw);
		return () => {
			tl.kill();
			removeEventListener('resize', draw);
		};
	}, [isOpen, trigger, host]);

	// Фокус: на крестик при открытии (как у оригинала), на значок — при закрытии
	useEffect(() => {
		if (!isOpen) return;
		const id = setTimeout(() => close.current?.focus({ preventScroll: true }), 50);
		return () => clearTimeout(id);
	}, [isOpen]);

	// Escape закрывает сначала подменю, потом меню; Tab ходит по кругу внутри меню
	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				if (active >= 0) {
					triggers.current[active]?.focus();
					setActive(-1);
					return;
				}
				onClose();
				trigger.current?.focus({ preventScroll: true });
				return;
			}
			if (e.key !== 'Tab' || !root.current) return;
			const f = [...root.current.querySelectorAll<HTMLElement>('a[href], button')].filter(
				el => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden'
			);
			const a = f[0];
			const z = f[f.length - 1];
			if (!a || !z) return;
			if (e.shiftKey && document.activeElement === a) {
				e.preventDefault();
				z.focus();
			} else if (!e.shiftKey && document.activeElement === z) {
				e.preventDefault();
				a.focus();
			}
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, [isOpen, onClose, trigger, active]);

	// Handlers
	const closeAndReturn = () => {
		onClose();
		trigger.current?.focus({ preventScroll: true });
	};

	// Карточка выбрана: ссылка уводит сама, формат — открывает «Студию» и прокручивает к блоку форматов
	const pick = useCallback(
		(card: I.MenuCard) => {
			onClose();
			if (!card.formats) return;
			onAbout();
			setTimeout(
				() => document.getElementById('formats')?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
				FORMATS_AFTER_MS
			);
		},
		[onClose, onAbout]
	);

	// Render
	if (!host) return null;
	return createPortal(
		<div
			ref={root}
			className={s.jacket}
			data-state={isOpen ? 'open' : 'closed'}
			role='dialog'
			aria-modal='true'
			aria-label='Меню'
			id='header-menu'
			inert={!isOpen}
		>
			<div className={s.bg} onClick={closeAndReturn} aria-hidden='true'>
				<div className={s.mark}>
					<Logo className={s.logo} />
				</div>
			</div>
			<div ref={sheet} className={s.sheet} aria-hidden='true' />
			{/* Левая белая панель подменю (десктоп): растёт из кружка у наведённого пункта */}
			<div
				className={s.sub}
				aria-hidden='true'
				data-on={active >= 0 || undefined}
				data-hover={hover && ITEMS[hover.index]?.cards ? '' : undefined}
				data-first={hover?.first || undefined}
				style={{ '--mi': hover?.index ?? active } as CSSProperties}
			>
				<div className={s.plus}>
					<svg viewBox='0 0 15 12' aria-hidden='true'>
						<path d='M0 6h13.5M9 1.2 13.8 6 9 10.8' />
					</svg>
				</div>
			</div>

			<div className={s.inner}>
				{/* Телефон: пока открыто подменю, верхний лист притушен; касание по нему закрывает подменю */}
				<div
					className={s.innerbg}
					data-on={active >= 0 || undefined}
					onClick={() => setActive(-1)}
					aria-hidden='true'
				/>
				<button
					ref={close}
					type='button'
					className={s.close}
					onClick={closeAndReturn}
					aria-label='Закрыть меню'
				>
					<svg viewBox='0 0 20 20' aria-hidden='true'>
						<path d='m2 2 16 16M18 2 2 18' />
					</svg>
				</button>

				<nav aria-label='Меню сайта'>
					<ul className={s.links} onPointerLeave={() => setHover(null)}>
						{ITEMS.map((item, i) => (
							<li
								key={item.label}
								style={{ '--i': i } as CSSProperties}
								onPointerEnter={e => {
									if (e.pointerType === 'mouse') setHover(h => ({ index: i, first: !h }));
								}}
							>
								{item.cards ? (
									<>
										<button
											ref={el => {
												triggers.current[i] = el;
											}}
											type='button'
											className={s.link}
											aria-expanded={active === i}
											aria-controls={`header-menu-dd-${i}`}
											onClick={() => setActive(a => (a === i ? -1 : i))}
										>
											{item.label}
										</button>
										<div
											id={`header-menu-dd-${i}`}
											className={s.dd}
											data-kind={item.kind}
											data-on={active === i || undefined}
										>
											<div className={s.drag} aria-hidden='true' />
											{item.cards.map((card, k) => (
												<Card key={card.title} card={card} index={k} onPick={pick} />
											))}
										</div>
									</>
								) : (
									<button
										type='button'
										className={s.link}
										onClick={() => {
											onClose();
											onAbout();
										}}
									>
										{item.label}
									</button>
								)}
							</li>
						))}
					</ul>
				</nav>

				<div className={s.row}>
					<ul className={s.sublinks}>
						<li>
							<a href={PHONE_HREF}>{PHONE}</a>
						</li>
					</ul>
					<div className={s.socials}>
						<a href={TELEGRAM} target='_blank' rel='noopener noreferrer'>
							<svg viewBox='0 0 20 20'>
								<title>Telegram</title>
								<path d='M17.6 3.2 2.4 9.1c-.9.4-.9 1.1 0 1.3l3.8 1.2 1.5 4.6c.2.5.4.7.8.7s.6-.2.9-.5l1.9-1.8 3.9 2.9c.7.4 1.2.2 1.4-.7l2.5-11.9c.3-1.1-.4-1.6-1.5-1.2zM7 11.4l8-5-6.3 5.8-.3 3.1z' />
							</svg>
						</a>
					</div>
				</div>

				<div className={s.bottom}>
					<div className={s.card}>
						<div className={s.media}>
							<Image src='/zames/kadry/obsudim.jpg' alt='' fill sizes='(min-width: 1024px) 50vw, 100vw' />
						</div>
						<button
							type='button'
							className={s.title}
							onClick={() => {
								onClose();
								onTalk();
							}}
						>
							Обсудить проект
						</button>
						<span className={s.go} aria-hidden='true'>
							<svg viewBox='0 0 15 12' aria-hidden='true'>
								<path d='M0 6h13.5M9 1.2 13.8 6 9 10.8' />
							</svg>
							<svg viewBox='0 0 15 12' aria-hidden='true' data-clone>
								<path d='M0 6h13.5M9 1.2 13.8 6 9 10.8' />
							</svg>
						</span>
					</div>
				</div>
				<div className={s.drag} aria-hidden='true' />
			</div>
		</div>,
		host
	);
};

// Exports
// ------------
HeaderMenu.displayName = 'HeaderMenu';
export default HeaderMenu;
