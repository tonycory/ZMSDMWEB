'use client';

// Imports
// ------------
import { PHONE, TELEGRAM } from '@cms/local/zameskino';
import { gsap } from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Styles + Interfaces
// ------------
import type * as I from './interface';
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Состав и порядок — от Антона (02.12.2026). Адреса — те же, что в блоке «Обсудим ваш проект?»;
// страниц, которых ещё нет, пока ведут на 404. «О нас» открывает панель «Студия», а не страницу.
const LINKS = [
	{ label: 'Работы', href: '/projects' },
	{ label: 'Услуги и цены', href: '/ceny' },
	{ label: 'Девелоперам', href: '/industrii/developeram' },
	{ label: 'Обучение', href: '/obuchenie_video_ii' },
	{ label: 'Блог', href: '/blog' },
	{ label: 'О нас', href: null },
	{ label: 'В команду', href: '/vakansii' },
];
const PHONE_HREF = `tel:${PHONE.replace(/[^\d+]/g, '')}`;

// Замер превью Flowty (details.so, 15 кадров/с): карточка вырастает из плашки за ~0,27 с,
// ссылки проявляются следом, фон гаснет. Скругление карточки — 28 px при ширине ~500 px.
const CARD_RADIUS = 28;
// Отступ карточки от края экрана на узком телефоне
const EDGE = 16;
const GROW = 0.45;
const SHRINK = 0.35;
const ITEMS_AT = 0.22;
const REDUCED = '(prefers-reduced-motion: reduce)';

// Component
// ------------
// Меню в шапке — приём Flowty: значок меню вырастает в светлую карточку со ссылками, под ней крестик.
const HeaderMenu = ({ isOpen, trigger, onClose, onAbout, onTalk }: I.HeaderMenuProps) => {
	// Refs
	const root = useRef<HTMLDivElement>(null);
	const card = useRef<HTMLDivElement>(null);
	const dim = useRef<HTMLDivElement>(null);
	const close = useRef<HTMLButtonElement>(null);
	const first = useRef(true);

	// State
	// NOTE • Меню выносится в body: шапка живёт внутри слоя сцены движка (z-index 1 с transform),
	// и оттуда меню не перекрыло бы панель cookies и другие окна верхнего уровня
	const [host, setHost] = useState<HTMLElement | null>(null);

	// Effects
	useEffect(() => setHost(document.body), []);

	// Раскрытие и закрытие: карточка стоит у значка, обрезка растёт от его прямоугольника до всей карточки
	// biome-ignore lint/correctness/useExhaustiveDependencies: refs появляются после монтирования портала в host.
	useEffect(() => {
		const wrap = root.current;
		const box = card.current;
		const shade = dim.current;
		const x = close.current;
		const btn = trigger.current;
		if (!wrap || !box || !shade || !x || !btn) return;
		if (first.current) {
			first.current = false;
			if (!isOpen) return;
		}
		const reduced = matchMedia(REDUCED).matches;
		const b = btn.getBoundingClientRect();
		// Карточка встаёт по центру значка (он посередине шапки) и не вылезает за края экрана
		const w = box.offsetWidth;
		const left = Math.min(Math.max(EDGE, b.left + b.width / 2 - w / 2), innerWidth - EDGE - w);
		box.style.top = `${b.top}px`;
		box.style.left = `${left}px`;
		box.style.right = 'auto';
		const c = box.getBoundingClientRect();
		// Крестик — под карточкой, по её центру, как у Flowty
		x.style.top = `${c.bottom + 16}px`;
		x.style.left = `${c.left + c.width / 2}px`;
		const radius = Number.parseFloat(getComputedStyle(btn).borderTopLeftRadius) || b.height / 2;
		// Обрезка начинается ровно по прямоугольнику значка внутри карточки
		const fromClip = `inset(${Math.max(0, b.top - c.top)}px ${Math.max(0, c.right - b.right)}px ${Math.max(0, c.bottom - b.bottom)}px ${Math.max(0, b.left - c.left)}px round ${radius}px)`;
		const toClip = `inset(0px 0px 0px 0px round ${CARD_RADIUS}px)`;
		const items = [...box.querySelectorAll<HTMLElement>('[data-item]')];

		const tl = gsap.timeline();
		if (isOpen) {
			gsap.set(wrap, { autoAlpha: 1 });
			if (reduced) {
				gsap.set(box, { clipPath: toClip });
				gsap.set(items, { opacity: 1, y: 0 });
				gsap.set(x, { autoAlpha: 1, scale: 1 });
				tl.fromTo([shade, box, x], { opacity: 0 }, { opacity: 1, duration: 0.25 });
			} else {
				tl.fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0)
					.fromTo(
						box,
						{ clipPath: fromClip, opacity: 1 },
						{ clipPath: toClip, duration: GROW, ease: 'power4.inOut' },
						0
					)
					.fromTo(
						items,
						// Только прозрачность: ссылки должны принимать фокус с первого кадра
						{ opacity: 0, y: 10 },
						{ opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.035 },
						ITEMS_AT
					)
					.fromTo(
						x,
						{ autoAlpha: 0, scale: 0.6 },
						{ autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' },
						ITEMS_AT + 0.1
					);
			}
			items[0]?.focus({ preventScroll: true });
		} else {
			if (reduced) tl.to([shade, box, x], { opacity: 0, duration: 0.2 });
			else
				tl.to(items, { opacity: 0, duration: 0.15, ease: 'power2.in' }, 0)
					.to(x, { autoAlpha: 0, duration: 0.15, ease: 'power2.in' }, 0)
					// Начало задано явно: браузер сокращает запись до inset(0 round 28px), и числа сопоставились бы не по местам
					.fromTo(
						box,
						{ clipPath: toClip },
						{ clipPath: fromClip, duration: SHRINK, ease: 'power4.inOut' },
						0.05
					)
					.to(box, { opacity: 0, duration: 0.12 }, 0.05 + SHRINK - 0.12)
					.to(shade, { opacity: 0, duration: 0.35, ease: 'power2.inOut' }, 0.05);
			tl.set(wrap, { autoAlpha: 0 });
		}
		return () => {
			tl.kill();
		};
	}, [isOpen, trigger, host]);

	// Escape закрывает, Tab ходит по кругу внутри меню
	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
				// Значок станет видимым только после перерисовки — фокус ставлю кадром позже
				requestAnimationFrame(() => trigger.current?.focus());
				return;
			}
			if (e.key !== 'Tab' || !root.current) return;
			const f = [...root.current.querySelectorAll<HTMLElement>('a, button')];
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
		// Значок станет видимым только после перерисовки — фокус ставлю кадром позже
		requestAnimationFrame(() => trigger.current?.focus());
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
			aria-hidden={!isOpen}
			inert={!isOpen}
		>
			<div ref={dim} className={s.dim} onClick={onClose} aria-hidden='true' />
			<div ref={card} className={s.card} id='header-menu'>
				<nav aria-label='Меню сайта'>
					<ul className={s.main}>
						{LINKS.map(l => (
							<li key={l.label}>
								{l.href ? (
									<Link href={l.href} className={s.link} data-item onClick={onClose}>
										{l.label}
									</Link>
								) : (
									<button
										type='button'
										className={s.link}
										data-item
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
				<div className={s.line} data-item aria-hidden='true' />
				<div className={s.sub} data-item>
					<a href={TELEGRAM} target='_blank' rel='noopener noreferrer'>
						Telegram
					</a>
					<a href={PHONE_HREF}>{PHONE}</a>
				</div>
				<button
					type='button'
					className={s.talk}
					data-item
					onClick={() => {
						onClose();
						onTalk();
					}}
				>
					Обсудить проект
				</button>
			</div>
			<button ref={close} type='button' className={s.x} onClick={closeAndReturn} aria-label='Закрыть меню'>
				<svg viewBox='0 0 16 16' aria-hidden='true'>
					<path d='M3 3l10 10M13 3L3 13' />
				</svg>
			</button>
		</div>,
		host
	);
};

// Exports
// ------------
HeaderMenu.displayName = 'HeaderMenu';
export default HeaderMenu;
