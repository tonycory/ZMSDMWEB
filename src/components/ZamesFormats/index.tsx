'use client';

// Imports
// ------------
import { cn } from '@utils/cn';
import { pageHref } from '@utils/pageHref';
import { usePanelOpen } from '@utils/zamesPanel';
import { gsap } from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Styles
// ------------
import s from './styles.module.scss';

// Data
// ------------
// NOTE • Форматы, описания и адреса — из блока «Кино под вашу задачу» стейджа v08.
// Кадры у слов — из работ студии; какой кадр к какому формату — подобрано мной, меняется здесь.
const STILL = '/zames/kadry';
const FORMATS = [
	{
		title: 'Рекламное кино',
		text: 'История с характером бренда, которую хочется досмотреть до финала.',
		href: '/uslugi/reklamnye-roliki',
		stills: ['brokker-sunday-lager', 'morskaya-rezidentsiya'],
	},
	{
		title: 'Кино для девелоперов',
		text: 'Покажем жизнь в вашем доме ещё до того, как он будет построен.',
		href: '/industrii/developeram',
		stills: ['strogino', 'velau-park'],
	},
	{
		title: 'Сериалы и вертикали',
		text: 'Общие герои и история, к которой возвращаются.',
		href: '/formaty/serialy',
		stills: ['residential-comedy', 'brand-film-dark-fantasy'],
	},
	{
		title: 'Продуктовое видео',
		text: 'Необычный ракурс, детали и целый мир вокруг вашего продукта.',
		href: '/uslugi/reklamnye-roliki#produkt',
		stills: ['rada-doors', 'pari-sport'],
	},
];
const still = (name: string) => `${STILL}/${name}.webp`;

// Замер оригинала (kopii_refov/_razbor/sj_tajming.json)
const WORD_LIFT_VW = -0.2;
const WORD_SCALE = 1.045;
const WORD_TILT = 18;
const HOLDER_LERP = 0.055;
const BOB_VW = 0.7;
const BOB_PERIOD = 6;
const BOB_LAG = 1.76;
const RIGHT_TILT = 1.0434;
const REDUCED = '(prefers-reduced-motion: reduce)';

// Component
// ------------
// «Кино под вашу задачу» — приём блока услуг itsasidejob.com: форматы крупными словами столбиком;
// наведённое слово выезжает и окрашивается, по бокам от него переворачиваются два кадра этого формата.
const ZamesFormats = () => {
	// Refs
	const root = useRef<HTMLElement>(null);
	const words = useRef<HTMLDivElement>(null);
	const holder = useRef<HTMLDivElement>(null);

	// State
	const [active, setActive] = useState(0);
	const activeRef = useRef(0);
	const select = useRef<(i: number) => void>(() => {});
	const panel = usePanelOpen();

	// Effects
	// biome-ignore lint/correctness/useExhaustiveDependencies: studio.ref / panel.ref — стабильный ref из usePanelOpen, тикер читает .current каждый кадр.
	useEffect(() => {
		const box = words.current;
		const hold = holder.current;
		if (!box || !hold) return;
		const reduced = matchMedia(REDUCED).matches;
		const rows = [...box.querySelectorAll<HTMLElement>('[data-word]')];
		const spans = rows.map(r => r.firstElementChild as HTMLElement);
		const state = spans.map(() => ({ rx: 0, y: 0, s: 1 }));
		const drawWord = (i: number) => {
			const o = state[i];
			const span = spans[i];
			if (!o || !span) return;
			span.style.transform = `perspective(1200px) translate3d(0px, ${o.y}cqw, 0px) rotateX(${o.rx}deg) scale(${o.s})`;
		};
		const first = state[0];
		if (first) {
			first.y = WORD_LIFT_VW;
			first.s = WORD_SCALE;
		}
		for (let i = 0; i < spans.length; i++) drawWord(i);

		// Держатель кадров догоняет активное слово: 5,5 % остатка за кадр
		const target = () => {
			// Высота — по всей строке: на телефоне длинный формат переносится в две строки
			const r = rows[activeRef.current];
			if (!r) return { x: 0, y: 0, w: 0, h: 0 };
			return { x: r.offsetLeft, y: r.offsetTop, w: r.offsetWidth, h: r.offsetHeight };
		};
		const H = target();

		const pics = [...hold.querySelectorAll<HTMLElement>('[data-pic]')].map((el, k) => ({
			k,
			sign: k === 0 ? 1 : -1,
			delay: k === 0 ? 0 : 0.05,
			op: el.querySelector<HTMLElement>('[data-op]'),
			fl: el.querySelector<HTMLElement>('[data-fl]'),
			fp: el.querySelector<HTMLElement>('[data-fp]'),
			img: el.querySelector<HTMLImageElement>('img'),
			flip: { a: 0 },
			busy: false,
			shown: 0,
		}));
		const drawPic = (p: (typeof pics)[number]) => {
			if (p.fp) p.fp.style.transform = `perspective(1200px) rotateX(${p.flip.a}deg)`;
		};
		const swap = (p: (typeof pics)[number]) => {
			const f = FORMATS[activeRef.current];
			if (p.img && f) p.img.src = still(f.stills[p.k] ?? f.stills[0] ?? '');
			p.shown = activeRef.current;
		};
		// Переворот: 0 → ±90° (power4.in, 0,5 с), подмена кадра, ∓90° → 0 (power4.out, 0,5 с)
		const flip = (p: (typeof pics)[number]) => {
			if (p.busy) return;
			if (reduced) {
				swap(p);
				return;
			}
			p.busy = true;
			gsap.to(p.flip, {
				a: 90 * p.sign,
				duration: 0.5,
				ease: 'power4.in',
				delay: p.delay,
				onUpdate: () => drawPic(p),
				onComplete: () => {
					swap(p);
					p.flip.a = -90 * p.sign;
					gsap.to(p.flip, {
						a: 0,
						duration: 0.5,
						ease: 'power4.out',
						onUpdate: () => drawPic(p),
						onComplete: () => {
							p.busy = false;
							if (p.shown !== activeRef.current) flip(p);
						},
					});
				},
			});
		};

		select.current = (i: number) => {
			const old = activeRef.current;
			if (i === old) return;
			activeRef.current = i;
			setActive(i);
			const o = state[old];
			const n = state[i];
			if (o) {
				gsap.killTweensOf(o);
				gsap.to(o, { rx: 0, y: 0, s: 1, duration: 0.35, ease: 'power3.out', onUpdate: () => drawWord(old) });
			}
			if (n) {
				gsap.killTweensOf(n);
				if (reduced) {
					Object.assign(n, { rx: 0, y: WORD_LIFT_VW, s: WORD_SCALE });
					drawWord(i);
				} else {
					Object.assign(n, { rx: WORD_TILT, y: 0, s: 1 });
					gsap.to(n, {
						rx: 0,
						y: WORD_LIFT_VW,
						s: WORD_SCALE,
						duration: 0.5,
						ease: 'back.out(0.7)',
						onUpdate: () => drawWord(i),
					});
				}
			}
			for (const p of pics) flip(p);
		};

		// Появление кадров, когда блок на экране, и покачивание: 1,4vw за 6 с, правый отстаёт на 1,76 с
		let shown = false;
		let time = 0;
		const tick = (_t: number, dt: number) => {
			// Панель «Студия» закрыта — блок не виден, движение стоит
			if (!panel.ref.current) return;
			const k = 1 - (1 - HOLDER_LERP) ** gsap.ticker.deltaRatio(60);
			const t = target();
			H.x += (t.x - H.x) * k;
			H.y += (t.y - H.y) * k;
			H.w += (t.w - H.w) * k;
			H.h += (t.h - H.h) * k;
			hold.style.cssText = `left:${H.x}px;top:${H.y}px;width:${H.w}px;height:${H.h}px`;
			const r = box.getBoundingClientRect();
			if (r.bottom < 0 || r.top > innerHeight) return;
			if (!shown) {
				shown = true;
				for (const p of pics)
					if (p.op) gsap.to(p.op, { opacity: 1, duration: reduced ? 0 : 0.6, ease: 'power3.out' });
			}
			if (reduced) return;
			time += dt / 1000;
			const yl = BOB_VW * (1 - Math.cos((2 * Math.PI * time) / BOB_PERIOD));
			const yr = BOB_VW * (1 - Math.cos((2 * Math.PI * (time - BOB_LAG)) / BOB_PERIOD));
			const [left, right] = pics;
			if (left?.fl)
				left.fl.style.transform = `perspective(1200px) translate3d(0px, ${yl}cqw, 0px) rotate(${-yl}deg)`;
			if (right?.fl)
				right.fl.style.transform = `perspective(1200px) translate3d(0px, ${yr}cqw, 0px) rotate(${yr * RIGHT_TILT}deg)`;
		};
		gsap.ticker.add(tick);

		// Кадры всех форматов — заранее, чтобы переворот не ждал загрузки
		for (const f of FORMATS) for (const n of f.stills) new Image().src = still(n);

		return () => {
			gsap.ticker.remove(tick);
			for (const o of state) gsap.killTweensOf(o);
			for (const p of pics) gsap.killTweensOf([p.flip, p.op]);
		};
	}, []);

	// Handlers
	// Мышь — наведением, палец и клавиатура — касанием и фокусом
	const onPointerDown = (i: number) => (e: React.PointerEvent) => {
		if (e.pointerType !== 'mouse') select.current(i);
	};

	// Render
	const current = FORMATS[active] ?? FORMATS[0];

	return (
		<section ref={root} className={s.jacket} id='formats' aria-labelledby='formats-title'>
			<div className={s.labRow}>
				<div className={s.lab}>
					<span className={s.sq} aria-hidden='true' />
					<h2 className={s.m} id='formats-title'>
						Кино под вашу задачу
					</h2>
				</div>
				<p className={cn(s.m, s.sub)}>Подбираем формат под вашу историю</p>
			</div>

			<div ref={words} className={s.words}>
				{FORMATS.map((f, i) => (
					<button
						key={f.title}
						type='button'
						className={s.w}
						data-word
						data-state={i === active ? 'on' : 'off'}
						aria-pressed={i === active}
						onMouseEnter={() => select.current(i)}
						onPointerDown={onPointerDown(i)}
						onFocus={() => select.current(i)}
					>
						<span>{f.title}</span>
					</button>
				))}
				<div ref={holder} className={s.holder} aria-hidden='true'>
					{[0, 1].map(k => (
						<div key={k} className={cn(s.pic, k === 0 ? s.pl : s.pr)} data-pic>
							<div className={s.op} data-op>
								<div className={s.fl} data-fl>
									<div className={s.fp} data-fp>
										<div className={s.ph}>
											{/* biome-ignore lint/performance/noImgElement: кадр подменяется на лету в середине переворота — next/image тут мешает */}
											<img
												alt=''
												src={still(FORMATS[0]?.stills[k] ?? '')}
												width={640}
												height={360}
											/>
										</div>
									</div>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>

			<div className={s.foot}>
				<p className={s.desc} key={current?.title}>
					{current?.text}
				</p>
				{current && (
					// Страниц форматов в движке ещё нет — до готовности ведут на заглушку «Раздел скоро»
					<Link href={pageHref(current.href)} className={s.more}>
						{current.title} — подробнее
					</Link>
				)}
			</div>
		</section>
	);
};

// Exports
// ------------
ZamesFormats.displayName = 'ZamesFormats';
export default ZamesFormats;
