'use client';

// Imports
// ------------
import { usePanelOpen } from '@utils/zamesPanel';
import { gsap } from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, Fragment, useEffect, useRef } from 'react';

// Styles + Interfaces
// ------------
import type * as I from './interface';
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Тексты — со стейджа v08 и из описания студии (src/cms/local/zameskino.ts, global).
// Шоурила в проекте нет, поэтому под лентой одна кнопка — «Все работы».
const TITLE = 'Кино для брендов';
const TEXT = 'Создаём рекламные фильмы, сериалы и видео для брендов и девелоперов.';

// Замер оригинала (kopii_refov/_razbor/sj_karusel.json, копия sidejob-kopiya.html):
// карточка 35vw (телефон 50vw), шаг — ширина + 10vw, вход справа с 57vw + полкарточки,
// дуга y = −6 + 10,14·u², наклон ±2° + 8,77°·u, поворот −7,8°·u, догон прокрутки 7,8 % за кадр
const CARD_VW = { phone: 50, desk: 35 };
const CARD_GAP_VW = 10;
const ENTRY_VW = 57;
const NORM_PAD_VW = 9.875;
const ARC_Y0 = -6;
const ARC_Y = 10.14;
const TILT_BASE = 2;
const TILT = 8.7722;
const TURN = -7.8;
const SCROLL_LERP = 0.922;
const HOVER_LERP = 0.9;
const HOVER_Z = 60;
const HOVER_SCALE = 0.00091;
const DIM = 0.1;
const BOB_VW = 0.9;
const BOB_TILT = 1.2;
const BOB_PERIOD = 6;
const BOB_PHASE = 1.3;
const ORIGINAL_CARDS = 4;
const REDUCED = '(prefers-reduced-motion: reduce)';

// Путь ленты в процентах ширины экрана
const travel = (w: number, n: number) => 2 * (ENTRY_VW + w / 2) + (n - 1) * (w + CARD_GAP_VW);
// Во сколько раз длиннее путь, чем у оригинала с четырьмя карточками: во столько же длиннее блок,
// чтобы лента шла с той же скоростью на пиксель прокрутки
const stretch = (w: number, n: number) => Math.max(1, travel(w, n) / travel(w, ORIGINAL_CARDS));
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Component
// ------------
// «Избранное» — приём ленты работ itsasidejob.com: карточки едут дугой с наклоном, пока блок прокручивается,
// наведённая выходит вперёд, остальные чуть гаснут; строки заголовка проявляются по одной.
const ZamesWorks = ({ works }: I.ZamesWorksProps) => {
	// Refs
	const root = useRef<HTMLElement>(null);
	const car = useRef<HTMLUListElement>(null);
	const title = useRef<HTMLParagraphElement>(null);
	const panel = usePanelOpen();

	// Derived
	const n = works.length;
	const words = TITLE.split(' ');

	// Effects
	// biome-ignore lint/correctness/useExhaustiveDependencies: studio.ref / panel.ref — стабильный ref из usePanelOpen, тикер читает .current каждый кадр.
	useEffect(() => {
		const sec = root.current;
		const list = car.current;
		const head = title.current;
		if (!sec || !list || !head) return;
		if (matchMedia(REDUCED).matches) return;
		// Широкая раскладка — по ширине блока (панель «Студия»), а не экрана
		const WIDE = 700;

		// Заголовок: слова одной строки поднимаются вместе, строка за строкой через 55 мс
		const lines = [...head.querySelectorAll<HTMLElement>('[data-ln]')];
		let revealed = false;
		const reveal = () => {
			revealed = true;
			const tops = [...new Set(lines.map(l => l.parentElement?.offsetTop ?? 0))].sort((a, b) => a - b);
			for (const l of lines) {
				const row = tops.indexOf(l.parentElement?.offsetTop ?? 0);
				gsap.fromTo(
					l,
					// y: 0 — иначе GSAP прочитает сдвиг 110 % из CSS как пиксели и оставит его
					{ y: 0, yPercent: 110 },
					{ yPercent: 0, duration: 0.8, ease: 'power4.out', delay: row * 0.055 }
				);
			}
		};

		const cards = [...list.querySelectorAll<HTMLElement>('[data-card]')].map((el, i) => ({
			el,
			bob: el.querySelector<HTMLElement>('[data-bob]'),
			lift: el.querySelector<HTMLElement>('[data-lift]'),
			dim: el.querySelector<HTMLElement>('[data-dim]'),
			base: i % 2 ? TILT_BASE : -TILT_BASE,
			z: 0,
			o: 0,
		}));
		let hov = -1;
		const offs: (() => void)[] = [];
		cards.forEach((c, i) => {
			const link = c.el.querySelector('a');
			if (!link) return;
			const enter = (e: PointerEvent) => {
				if (e.pointerType === 'mouse') hov = i;
			};
			const leave = () => {
				if (hov === i) hov = -1;
			};
			const focus = () => {
				hov = i;
			};
			link.addEventListener('pointerenter', enter);
			link.addEventListener('pointerleave', leave);
			link.addEventListener('focus', focus);
			link.addEventListener('blur', leave);
			offs.push(() => {
				link.removeEventListener('pointerenter', enter);
				link.removeEventListener('pointerleave', leave);
				link.removeEventListener('focus', focus);
				link.removeEventListener('blur', leave);
			});
		});

		// Лента стоит по центру экрана, пока блок прокручивается: путь — от входа её верха снизу до ухода низа вверх
		let cp = 0;
		let started = false;
		let time = 0;
		const tick = (_t: number, dt: number) => {
			// Панель «Студия» закрыта — блок не виден, движение стоит
			if (!panel.ref.current) return;
			const f60 = gsap.ticker.deltaRatio(60);
			const vh = innerHeight;
			const vw = sec.offsetWidth / 100;
			const r = sec.getBoundingClientRect();
			if (!revealed && head.getBoundingClientRect().top < vh * 0.85) reveal();
			if (r.bottom < -vh || r.top > 2 * vh) return;

			const ch = list.offsetHeight;
			const prog = clamp((vh / 2 + ch / 2 - r.top) / (r.height + ch), 0, 1);
			if (!started) {
				cp = prog;
				started = true;
			}
			cp += (prog - cp) * (1 - SCROLL_LERP ** f60);

			const W = sec.offsetWidth >= WIDE ? CARD_VW.desk : CARD_VW.phone;
			const start = ENTRY_VW + W / 2;
			const step = W + CARD_GAP_VW;
			const path = travel(W, n);
			const norm = start + NORM_PAD_VW;
			const kz = 1 - HOVER_LERP ** f60;
			time += dt / 1000;

			cards.forEach((c, i) => {
				const x = start + step * i - path * cp;
				const u = clamp(x / norm, -1, 1);
				const y = ARC_Y0 + ARC_Y * u * u;
				c.el.style.transform = `translate(-50%, 0%) translate3d(${x * vw}px, ${y * vw}px, 0px) rotate(${c.base + TILT * u}deg) rotateY(${TURN * u}deg)`;
				c.z += ((hov === i ? HOVER_Z : 0) - c.z) * kz;
				c.o += ((hov >= 0 && hov !== i ? DIM : 0) - c.o) * kz;
				if (c.lift)
					c.lift.style.transform = `perspective(800cqw) translate3d(0px, 0px, ${c.z}px) scale(${1 + c.z * HOVER_SCALE})`;
				if (c.dim) c.dim.style.opacity = `${c.o}`;
				const a = (2 * Math.PI * (time + i * BOB_PHASE)) / BOB_PERIOD;
				if (c.bob)
					c.bob.style.transform = `perspective(800cqw) translate3d(0px, ${BOB_VW * Math.sin(a)}cqw, 0px) rotate(${(i % 2 ? -BOB_TILT : BOB_TILT) * Math.cos(a)}deg)`;
			});
		};
		gsap.ticker.add(tick);

		return () => {
			gsap.ticker.remove(tick);
			gsap.killTweensOf(lines);
			for (const off of offs) off();
		};
	}, [n]);

	// Render
	return (
		<section
			ref={root}
			className={s.jacket}
			id='raboty'
			aria-labelledby='raboty-title'
			style={
				{ '--stretch-s': stretch(CARD_VW.phone, n), '--stretch-l': stretch(CARD_VW.desk, n) } as CSSProperties
			}
		>
			<div className={s.labRow}>
				<div className={s.lab}>
					<span className={s.sq} aria-hidden='true' />
					<h2 className={s.m} id='raboty-title'>
						Избранное
					</h2>
				</div>
				<p className={s.m}>Работы</p>
			</div>

			<div className={s.body}>
				<p ref={title} className={s.lt}>
					{/* Пробел — снаружи окна строки: внутри строчного блока он схлопывается, и слова слипаются */}
					{words.map((w, i) => (
						<Fragment key={w}>
							<span className={s.cl}>
								<span className={s.ln} data-ln>
									{w}
								</span>
							</span>
							{i < words.length - 1 ? ' ' : ''}
						</Fragment>
					))}
				</p>
				<p className={s.text}>{TEXT}</p>
			</div>

			<div className={s.rail}>
				<div className={s.stage}>
					<ul ref={car} className={s.car} aria-label='Избранные работы'>
						{works.map(w => (
							<li key={w.id ?? w.name} className={s.wc} data-card>
								<div className={s.bob} data-bob>
									<div className={s.lift} data-lift>
										<Link href={w.href ?? '/projects'} className={s.card}>
											<Image
												src={w.poster}
												alt=''
												fill
												sizes='(min-width: 1000px) 340px, 50vw'
												className={s.img}
											/>
											<span className={s.dim} data-dim aria-hidden='true' />
											<span className={s.cap}>
												<span className={s.name}>{w.name}</span>
												{w.tags?.[0] && <span className={s.kind}>{w.tags[0]}</span>}
											</span>
										</Link>
									</div>
								</div>
							</li>
						))}
					</ul>
				</div>
			</div>

			<div className={s.actions}>
				<Link href='/projects' className={s.all}>
					Все работы
				</Link>
			</div>
		</section>
	);
};

// Exports
// ------------
ZamesWorks.displayName = 'ZamesWorks';
export default ZamesWorks;
