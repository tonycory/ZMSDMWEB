'use client';

// Imports
// ------------
import Logo from '@parts/Logo';
import { cn } from '@utils/cn';
import { isEngineHref, siteHref } from '@utils/liveSite';
import { usePanelOpen, widthQuery } from '@utils/zamesPanel';
import { gsap } from 'gsap';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { PHONE, TELEGRAM } from '@/cms/local/zameskino';

// Styles
// ------------
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Тексты и ссылки — из подвала стейджа v08 («Обсудим ваш проект?», «Разделы и документы»).
// Страниц, которых в этом движке ещё нет, ссылки ведут на те же страницы zameskino.com (siteHref в Item).
const SINGLES = [
	{ label: 'Работы', href: '/projects' },
	{ label: 'Услуги и цены', href: '/ceny' },
	{ label: 'Студия', href: '/o-studii' },
	{ label: 'Вопросы и ответы', href: '/faq' },
	{ label: 'Кинопитчинг', href: '/kino' },
	{ label: 'Блог', href: '/blog' },
];
const GROUPS = [
	{
		title: 'Видео на заказ',
		links: [
			{ label: 'Рекламные ролики', href: '/uslugi/reklamnye-roliki' },
			{ label: 'AI-продакшн', href: '/uslugi/ai-prodakshn' },
			{ label: 'Кино', href: '/formaty/kino' },
			{ label: 'Сериалы', href: '/formaty/serialy' },
			{ label: 'Девелоперам', href: '/industrii/developeram' },
		],
	},
	{
		title: 'Студия и школа',
		links: [
			{ label: 'Школа ИИ-видео', href: '/obuchenie_video_ii' },
			{ label: 'Вакансии', href: '/vakansii' },
			{ label: 'Кинобилет', href: '/vhod' },
		],
	},
];
const DOCS = [
	{ label: 'Политика конфиденциальности', href: '/politicaobr' },
	{ label: 'Обработка персональных данных', href: '/personal_data_processing_policy' },
	{ label: 'Публичная оферта', href: '/oferta' },
];
const PHONE_HREF = `tel:${PHONE.replace(/[^+\d]/g, '')}`;
// Узкая раскладка (раскрывашки) — когда блок уже 900 px: он живёт в панели «Студия» шириной до 971 px
const NARROW = (width: number) => width < 900;
const REDUCED = '(prefers-reduced-motion: reduce)';
// Замер оригинала: сдвиг панели и строки копирайта, масштабы ролика, заголовка и панели
const RISE_PX = 200;
const VIDEO_SHIFT = 20;
const VIDEO_ZOOM = 0.1;
const TITLE_SHRINK = 0.06;
const OVERLAY_MAX = 0.4;
const PANEL_ZOOM = 0.1;

// Helpers
// ------------
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const Item = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
	const url = siteHref(href);
	return isEngineHref(url) ? (
		<Link href={url} className={className}>
			{children}
		</Link>
	) : (
		<a href={url} className={className} target='_blank' rel='noopener'>
			{children}
		</a>
	);
};

const Arrow = () => (
	<svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.6' aria-hidden='true'>
		<path d='M2 8h11M9 4l4 4-4 4' />
	</svg>
);
const Chevron = () => (
	<svg viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='1.6' aria-hidden='true'>
		<path d='m5 7.5 5 5 5-5' />
	</svg>
);
const TelegramIcon = () => (
	<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
		<path d='M20.7 4.3 3.6 10.9c-1.2.5-1.1 1.2-.2 1.5l4.4 1.4 1.7 5.2c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.1-2 4.4 3.2c.8.5 1.4.2 1.6-.8l2.9-13.6c.3-1.2-.5-1.8-1.4-1.4ZM9.2 13.4l8.6-5.4c.4-.3.8-.1.5.2l-7 6.4-.3 3-1.8-4.2Z' />
	</svg>
);

// Component
// ------------
// «Обсудим ваш проект?» — приём подвала Delta Cafés: ролик на весь экран с заголовком и кнопкой,
// поверх него поднимается матовая панель со всеми разделами сайта. Значения движения сняты замером
// оригинала (ЗАМЕС САЙТ/kopii_refov/_razbor): ролик −20 % → 0 и 1,1 → 1, заголовок 1 → 0,94 с
// двойником до 0,4, панель 200 px → 0 и 1,1 → 1 (на телефоне — от 5/6 экрана до 1/3), копирайт навстречу.
const ZamesTalk = () => {
	// Refs
	const root = useRef<HTMLElement>(null);
	const bgc = useRef<HTMLDivElement>(null);
	const cc = useRef<HTMLDivElement>(null);
	const inner = useRef<HTMLDivElement>(null);
	const under = useRef<HTMLDivElement>(null);
	const video = useRef<HTMLVideoElement>(null);

	// Context
	const studio = usePanelOpen();

	// Effects
	// Движение по прокрутке — на общем тикере GSAP, без своего цикла кадров
	// biome-ignore lint/correctness/useExhaustiveDependencies: studio.ref / panel.ref — стабильный ref из usePanelOpen, тикер читает .current каждый кадр.
	useEffect(() => {
		const el = root.current;
		if (!el || !bgc.current || !cc.current || !inner.current || !under.current) return;
		const [b, c, i, u] = [bgc.current, cc.current, inner.current, under.current];
		const ovs = [...el.querySelectorAll<HTMLElement>('[data-overlay]')];
		const reduced = matchMedia(REDUCED);
		const mobile = widthQuery(el, NARROW);

		const tick = () => {
			// Панель «Студия» закрыта — блок не виден, движение стоит
			if (reduced.matches || !studio.ref.current) return;
			const top = el.getBoundingClientRect().top;
			const vh = innerHeight;
			const height = el.offsetHeight;
			if (top > vh * 1.2 || top + height < -vh * 0.2) return;
			const enter = clamp(top / vh, 0, 1);
			b.style.transform = `translate(0%, ${-VIDEO_SHIFT * enter}%) scale(${1 + VIDEO_ZOOM * enter})`;
			const cover = clamp(-top / (height - vh), 0, 1);
			c.style.transform = `scale(${1 - TITLE_SHRINK * cover})`;
			for (const o of ovs) o.style.opacity = String(OVERLAY_MAX * cover);
			const rest = clamp((top + height - vh) / height, 0, 1);
			const panel = mobile.matches ? clamp((top + vh - vh / 3) / (vh / 2), 0, 1) : rest;
			i.style.transform = `translate3d(0px, ${RISE_PX * panel}px, 0px) scale(${1 + PANEL_ZOOM * panel})`;
			u.style.transform = `translate3d(0px, ${-RISE_PX * rest}px, 0px)`;
		};
		gsap.ticker.add(tick);
		return () => {
			gsap.ticker.remove(tick);
			mobile.disconnect();
		};
	}, []);

	// Ролик играет только на экране и только при открытой панели «Студия»
	useEffect(() => {
		const el = root.current;
		const v = video.current;
		if (!el || !v) return;
		if (!studio.isOpen) {
			v.pause();
			return;
		}
		const reduced = matchMedia(REDUCED);
		const io = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting && !reduced.matches) v.play().catch(() => {});
			else v.pause();
		});
		io.observe(el);
		return () => io.disconnect();
	}, [studio.isOpen]);

	// Раскрывашки групп на телефоне: высота обёртки 0 ↔ высота списка
	useEffect(() => {
		const el = root.current;
		if (!el) return;
		const mobile = widthQuery(el, NARROW);
		const groups = [...el.querySelectorAll<HTMLElement>('[data-accordion]')];
		const parts = (g: HTMLElement) => ({
			button: g.querySelector<HTMLButtonElement>('button'),
			wrap: g.querySelector<HTMLElement>('[data-links]'),
		});
		const apply = (g: HTMLElement, open: boolean) => {
			const { button, wrap } = parts(g);
			if (!button || !wrap) return;
			g.dataset.state = open ? 'open' : 'closed';
			if (!mobile.matches) {
				button.tabIndex = -1;
				button.removeAttribute('aria-expanded');
				wrap.style.height = '';
				return;
			}
			button.tabIndex = 0;
			button.setAttribute('aria-expanded', String(open));
			wrap.style.height = open ? `${wrap.scrollHeight}px` : '0px';
		};
		const sync = () => {
			for (const g of groups) apply(g, mobile.matches && g.dataset.state === 'open');
		};
		const offs = groups.map(g => {
			const { button } = parts(g);
			const toggle = () => mobile.matches && apply(g, g.dataset.state !== 'open');
			button?.addEventListener('click', toggle);
			return () => button?.removeEventListener('click', toggle);
		});
		mobile.addEventListener('change', sync);
		sync();
		return () => {
			mobile.removeEventListener('change', sync);
			mobile.disconnect();
			for (const off of offs) off();
		};
	}, []);

	// Render
	const title = (
		<>
			<span>
				<em>Обсудим </em>ваш{' '}
			</span>
			<span>проект?</span>
		</>
	);

	return (
		<section ref={root} className={s.jacket} id='obsudim' aria-labelledby='obsudim-title'>
			<div className={s.pre}>
				<div ref={bgc} className={s.bgc} aria-hidden='true'>
					<video
						ref={video}
						src='/zames/video/obsudim.mp4'
						poster='/zames/kadry/obsudim.jpg'
						muted
						loop
						playsInline
						preload='metadata'
						tabIndex={-1}
					/>
				</div>
				<div ref={cc} className={s.cc}>
					<div className={s.stack}>
						<div className={s.upper}>Замескино · Кино для брендов</div>
						<div className={cn(s.upper, s.ov)} data-overlay aria-hidden='true'>
							Замескино · Кино для брендов
						</div>
					</div>
					<div className={s.stack}>
						<h2 className={s.title} id='obsudim-title'>
							{title}
						</h2>
						<div className={cn(s.title, s.ov)} data-overlay aria-hidden='true'>
							{title}
						</div>
					</div>
					<div className={s.stack}>
						<a href={TELEGRAM} className={s.cta} target='_blank' rel='noopener'>
							<span className={s.lab}>Написать в Telegram</span>
							<span className={s.ic}>
								<Arrow />
							</span>
						</a>
					</div>
				</div>
			</div>

			<div className={s.wrap}>
				<div ref={inner} className={s.inner}>
					<span className={s.bg} aria-hidden='true' />
					<div className={s.top}>
						<div className={s.brand}>
							<Link href='/' className={s.logo} aria-label='Замескино — на главную'>
								<Logo />
							</Link>
							<ul className={cn(s.soc, s.socMobile)}>
								<li>
									<a href={TELEGRAM} target='_blank' rel='noopener' aria-label='Telegram'>
										<TelegramIcon />
									</a>
								</li>
							</ul>
						</div>
						<nav className={s.ccol} aria-label='Разделы сайта'>
							{GROUPS.map(group => (
								<div className={s.grp} key={group.title} data-accordion data-state='closed'>
									<h3 className={s.gt}>
										<button className={s.acc} type='button'>
											<span>{group.title}</span>
											<Chevron />
										</button>
									</h3>
									<div className={s.lw} data-links>
										<ul className={s.links}>
											{group.links.map(link => (
												<li key={link.href}>
													<Item href={link.href}>{link.label}</Item>
												</li>
											))}
										</ul>
									</div>
								</div>
							))}
							<div className={s.singles}>
								{SINGLES.map(link => (
									<div className={s.single} key={link.href}>
										<Item href={link.href} className={s.gt}>
											{link.label}
										</Item>
									</div>
								))}
							</div>
						</nav>
						<div className={s.contact}>
							<h2>Telegram</h2>
							<p>
								<a href={TELEGRAM} target='_blank' rel='noopener'>
									@zameskino
								</a>
							</p>
							<h2>Телефон</h2>
							<p>
								<a href={PHONE_HREF}>{PHONE}</a>
							</p>
							<h2>Студия</h2>
							<p>Калининград</p>
						</div>
					</div>
					<div className={s.bottom}>
						<ul className={cn(s.soc, s.socDesktop)}>
							<li>
								<a href={TELEGRAM} target='_blank' rel='noopener' aria-label='Telegram'>
									<TelegramIcon />
								</a>
							</li>
						</ul>
						<ul className={s.blist}>
							{DOCS.map(link => (
								<li key={link.href}>
									<Item href={link.href}>{link.label}</Item>
								</li>
							))}
						</ul>
					</div>
				</div>
				<div ref={under} className={s.under}>
					<span>© 2026 Замескино</span>
					<span className={s.underCenter}>Рекламное кино на нейросетях</span>
					<a href={TELEGRAM} target='_blank' rel='noopener'>
						t.me/zameskino
					</a>
				</div>
			</div>
		</section>
	);
};

// Exports
// ------------
ZamesTalk.displayName = 'ZamesTalk';
export default ZamesTalk;
