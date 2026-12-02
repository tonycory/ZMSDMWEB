'use client';

// Imports
// ------------
import ContactModal from '@parts/ContactModal';
import { GlobalContext } from '@parts/Contexts';
import HeaderMenu from '@parts/HeaderMenu';
import Logo from '@parts/Logo';
import { showFeaturedProjects } from '@parts/ProjectsRibbon/events';
import { isLoaderSettled, LOADER_SETTLED } from '@parts/SiteLoader/events';
import { prepareNavigationScene } from '@utils/navigationScene';
import { useAnimation } from '@utils/useAnimation';
import { gsap } from 'gsap';
import Link from 'next/link';
import { use, useCallback, useEffect, useRef, useState, ViewTransition } from 'react';

// Styles
// ------------
import s from './styles.module.scss';

// Component
// ------------
// The site header: logo, availability line and the Profile / Projects / Let's Talk links.
// It also owns the contact modal, and fades in once the site loader has settled.
const Header = () => {
	// Context
	const { profileOpen, setProfileOpen, contactOpen, setContactOpen, pagePath: pathname } = use(GlobalContext);

	// Derived
	// `data-tone` flips the header's text colour on pages with a dark background
	const isDarkPage = /^\/(cookies|terms-privacy|llms)\/?$/.test(pathname) || /^\/projects(?:\/|$)/.test(pathname);
	// Case studies scroll under the header without the progressive blur
	const isCaseStudy = /^\/projects\/[^/]+\/?$/.test(pathname);

	// Refs
	const ref = useRef<HTMLElement>(null);
	// Set once the entrance has played, so later remounts skip it
	const entered = useRef(false);
	const menuButton = useRef<HTMLButtonElement>(null);

	// State
	const [menuOpen, setMenuOpen] = useState(false);
	const closeMenu = useCallback(() => setMenuOpen(false), []);

	// Effects
	// Drives the progressive blur: --header-blur-opacity goes 0 -> 1 (smoothstep) over the first 96px of scroll
	// biome-ignore lint/correctness/useExhaustiveDependencies: resync when navigation replaces the page scroller.
	useEffect(() => {
		const header = ref.current;
		if (!header) return;
		const blur = header.querySelector<HTMLElement>('[data-header-blur]');
		let scroller: Element | null = null;
		let opacity = -1;

		// Приём шапки itsasidejob.com: цвет — по секции, что сейчас под серединой шапки.
		// Секция с data-nav='light' (тёмный фон) красит шапку светлым, 'dark' — тёмным; без метки — тон страницы
		const syncNavTone = () => {
			const box = header.getBoundingClientRect();
			const mid = box.top + box.height / 2;
			let tone: string | undefined;
			for (const section of document.querySelectorAll<HTMLElement>('#page [data-nav]')) {
				const r = section.getBoundingClientRect();
				if (r.top <= mid && r.bottom > mid) {
					tone = section.dataset.nav;
					break;
				}
			}
			if (header.dataset.navTone === tone) return;
			if (tone) header.dataset.navTone = tone;
			else delete header.dataset.navTone;
		};

		// Reads the Lenis scroller when present, else the window; ignores scrolls outside #page
		const update = (event?: Event) => {
			const target = event?.target;
			if (target instanceof Element && !target.closest('#page')) return;
			if (!scroller?.isConnected) scroller = document.querySelector('#page .lenis');
			syncNavTone();
			const scroll = scroller ? scroller.scrollTop : window.scrollY;
			const progress = Math.max(0, Math.min(1, scroll / 96));
			const next = progress * progress * (3 - 2 * progress);
			if (next === opacity) return;
			opacity = next;
			header.style.setProperty('--header-blur-opacity', String(next));
			// NOTE • At opacity 0 the stack is hidden outright: Chromium still composites
			// backdrop-filter layers at zero opacity, re-blurring whatever animates beneath
			// (the hero and the ribbon) every frame for nothing
			blur?.toggleAttribute('data-idle', next === 0);
		};

		update();
		// Capture native scroll from the nested Lenis wrapper as well as reduced-motion window scrolling.
		document.addEventListener('scroll', update, { capture: true, passive: true });
		return () => document.removeEventListener('scroll', update, true);
	}, [pathname]);

	// Animations
	// Slide/fade the header in after the loader. `data-header-entrance` reports progress:
	// waiting -> entering -> complete (shown immediately for reduced motion or a repeat visit)
	useAnimation(
		({ reduced }) => {
			const header = ref.current;
			if (!header) return;

			if (reduced || entered.current || isLoaderSettled()) {
				gsap.set(header, { y: 0, autoAlpha: 1 });
				header.dataset.headerEntrance = 'complete';
				entered.current = true;
				return;
			}

			header.dataset.headerEntrance = 'waiting';
			// Появление — как у шапки itsasidejob.com: сдвиг 0,75vw, 0,9 с, power4.out, пауза 0,2 с
			const entrance = gsap.fromTo(
				header,
				{ y: '-0.75vw', autoAlpha: 0 },
				{
					y: 0,
					autoAlpha: 1,
					duration: 0.9,
					delay: 0.2,
					ease: 'power4.out',
					paused: true,
					onStart: () => {
						header.dataset.headerEntrance = 'entering';
					},
					onComplete: () => {
						entered.current = true;
						header.dataset.headerEntrance = 'complete';
					},
				}
			);

			// Held paused until the loader finishes
			const reveal = () => {
				entrance.play();
			};
			window.addEventListener(LOADER_SETTLED, reveal);
			// Match the loader's fail-open limit if its initialization is interrupted.
			const fallback = window.setTimeout(reveal, 6000);

			return () => {
				window.removeEventListener(LOADER_SETTLED, reveal);
				window.clearTimeout(fallback);
			};
		},
		{ scope: ref },
		{ reduced: '(prefers-reduced-motion: reduce)' }
	);

	// Render
	return (
		<>
			<ViewTransition
				name='site-header'
				update={{ 'project-mesh': 'none', 'next-project': 'headerStill', default: 'none' }}
				default='none'
			>
				<header
					ref={ref}
					className={s.jacket}
					data-profile={profileOpen ? 'open' : 'closed'}
					data-tone={isDarkPage ? 'light' : 'dark'}
					data-case-study={isCaseStudy}
				>
					{!isCaseStudy && (
						<div className={s.blur} aria-hidden='true' data-header-blur>
							<span />
							<span />
							<span />
							<span />
							<span />
							<span />
						</div>
					)}
					<nav className={s.left} aria-label='На главную'>
						<Link
							href='/'
							aria-label='Замескино, на главную'
							onNavigate={() => prepareNavigationScene('/')}
						>
							<Logo className={s.logo} />
						</Link>

						<div>
							<em data-type='captionS'>Принимаем проекты</em>
							<span data-type='captionS'>Калининград</span>
						</div>
					</nav>

					{/* Меню — по центру шапки (Антон, 02.12.2026); из значка вырастает меню PrimeAsia (HeaderMenu) */}
					<button
						ref={menuButton}
						type='button'
						className={s.burger}
						aria-label='Открыть меню'
						aria-haspopup='dialog'
						aria-expanded={menuOpen}
						aria-controls='header-menu'
						onClick={() => setMenuOpen(true)}
						data-state={menuOpen ? 'open' : 'closed'}
					>
						<em data-type='bodyS' aria-hidden='true'>
							Меню
						</em>
						<span aria-hidden='true' />
						<span aria-hidden='true' />
					</button>

					<nav className={s.right} aria-label='Разделы'>
						{/* Группа меню: наведённый пункт растёт, соседи гаснут — приём itsasidejob.com */}
						<div className={s.group}>
							<button
								type='button'
								aria-label='Открыть раздел «Студия»'
								aria-haspopup='dialog'
								aria-expanded={profileOpen}
								aria-controls='profile-panel'
								onClick={() => setProfileOpen(true)}
								data-type='bodyS'
							>
								Студия
							</button>
							<Link
								href='/projects'
								onNavigate={() => {
									// NOTE • The ribbon lives on between pages, so it would reopen on whichever view was left;
									// the Projects link always lands on Featured
									showFeaturedProjects(!/^\/projects\/?$/.test(pathname));
									prepareNavigationScene('/projects');
								}}
								aria-current={/^\/projects\/?$/.test(pathname) ? 'page' : undefined}
								data-type='bodyS'
							>
								Работы
							</Link>
						</div>
						<button
							type='button'
							className={s.cta}
							aria-label='Обсудить проект — открыть форму заявки'
							aria-haspopup='dialog'
							aria-expanded={contactOpen}
							onClick={() => setContactOpen(true)}
							data-type='bodyS'
						>
							<span className={s.ic} aria-hidden='true' />
							<span className={s.clip}>
								<span className={s.from}>Обсудить проект</span>
								<span className={s.to} aria-hidden='true'>
									Обсудить проект
								</span>
							</span>
						</button>
					</nav>
				</header>
			</ViewTransition>
			<HeaderMenu
				isOpen={menuOpen}
				trigger={menuButton}
				onClose={closeMenu}
				onAbout={() => setProfileOpen(true)}
				onTalk={() => setContactOpen(true)}
			/>
			{contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
		</>
	);
};

// Exports
// ------------
Header.displayName = 'Header';
export default Header;
