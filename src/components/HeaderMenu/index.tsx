'use client';

// Imports
// ------------
import { PHONE, TELEGRAM } from '@cms/local/zameskino';
import Logo from '@parts/Logo';
import { isEngineHref, siteHref } from '@utils/liveSite';
import { gsap } from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Styles + Interfaces
// ------------
import type * as I from './interface';
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Состав и порядок — от Антона (02.12.2026). Страниц, которых в движке ещё нет, ведут на zameskino.com (siteHref).
// «О нас» открывает панель «Студия», а не страницу. Подменю с карточками (как у PrimeAsia) пока нет — нет содержимого.
const LINKS = [
	{ label: 'Работы', href: siteHref('/projects') },
	{ label: 'Услуги и цены', href: siteHref('/ceny') },
	{ label: 'Девелоперам', href: siteHref('/industrii/developeram') },
	{ label: 'Обучение', href: siteHref('/obuchenie_video_ii') },
	{ label: 'Блог', href: siteHref('/blog') },
	{ label: 'О нас', href: null },
	{ label: 'В команду', href: siteHref('/vakansii') },
];
const PHONE_HREF = `tel:${PHONE.replace(/[^\d+]/g, '')}`;

// Замер меню primeasialeather.com (02.12.2026, kopii_refov/_razbor/primeasia): белая панель растёт из кнопки
// в правую половину экрана — горизонталь и скругление power4.inOut 0,6 с, вертикаль отстаёт на 40 мс
// при открытии и опережает на 40 мс при закрытии. Остальное движение — CSS-переходы в styles.module.scss.
const GROW = 0.6;
const LAG = 0.04;
const EDGE = 10;
const SHEET_RADIUS = 20;
const DESKTOP = '(min-width: 1024px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

// Component
// ------------
// Меню в шапке — копия бокового меню PrimeAsia (решение Антона 02.12.2026): на десктопе белая панель вырастает
// из значка в правую половину, слева затемнение со знаком студии; на телефоне сверху съезжает белый лист.
const HeaderMenu = ({ isOpen, trigger, onClose, onAbout, onTalk }: I.HeaderMenuProps) => {
	// Refs
	const root = useRef<HTMLDivElement>(null);
	const sheet = useRef<HTMLDivElement>(null);
	const close = useRef<HTMLButtonElement>(null);
	// Доли пути панели: px — горизонталь и скругление, py — вертикаль
	const path = useRef({ px: 0, py: 0 });

	// State
	// NOTE • Меню выносится в body: шапка живёт внутри слоя сцены движка (z-index 1 с transform),
	// и оттуда меню не перекрыло бы панель cookies и другие окна верхнего уровня
	const [host, setHost] = useState<HTMLElement | null>(null);

	// Effects
	useEffect(() => setHost(document.body), []);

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

	// Escape закрывает, Tab ходит по кругу внутри меню
	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
				trigger.current?.focus({ preventScroll: true });
				return;
			}
			if (e.key !== 'Tab' || !root.current) return;
			const f = [...root.current.querySelectorAll<HTMLElement>('a[href], button')].filter(
				el => el.offsetParent !== null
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
	}, [isOpen, onClose, trigger]);

	// Handlers
	const closeAndReturn = () => {
		onClose();
		trigger.current?.focus({ preventScroll: true });
	};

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

			<div className={s.inner}>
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
					<ul className={s.links}>
						{LINKS.map((l, i) => (
							<li key={l.label} style={{ '--i': i } as CSSProperties}>
								{l.href && isEngineHref(l.href) ? (
									<Link href={l.href} className={s.link} onClick={onClose}>
										{l.label}
									</Link>
								) : l.href ? (
									<a
										href={l.href}
										className={s.link}
										target='_blank'
										rel='noopener noreferrer'
										onClick={onClose}
									>
										{l.label}
									</a>
								) : (
									<button
										type='button'
										className={s.link}
										onClick={() => {
											onClose();
											onAbout();
										}}
									>
										{l.label}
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
