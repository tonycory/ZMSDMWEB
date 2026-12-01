'use client';

// Imports
// ------------
import { cn } from '@utils/cn';
import { gsap } from 'gsap';
import { useEffect, useId, useRef } from 'react';
import { LOGO, LOGO_BOX } from '../SiteLoader/logoPaths';
import { GLITCH_FPS, GLITCH_FRAMES, type GlitchFrame, SLICES } from './glitch';

// Constants
// ------------
const LOGO_SCALE = 68 / LOGO_BOX.width;

// Styles + Interfaces
// ------------
import type * as I from './interface';
import s from './styles.module.scss';

// Component
// ------------
// The wordmark as inline SVG. The glyphs are defined once in <defs> and reused three ways:
// the visible mark, a ghost copy, and one clipped copy per horizontal band (SLICES) that the
// hover glitch shifts sideways. `useId` keeps the def ids unique when several logos are on a page.
const Logo = ({ className }: I.LogoProps) => {
	// Refs
	const ref = useRef<SVGSVGElement>(null);
	const id = useId();

	// Effects
	// Hover/keyboard-focus glitch: listen on the surrounding link (or the svg itself) and
	// play the frame timeline from glitch.ts
	useEffect(() => {
		const svg = ref.current;
		const host = svg?.closest('a') ?? svg;
		if (!svg || !host) return;

		const ghost = svg.querySelector('[data-glitch-ghost]');
		const slices = Array.from(svg.querySelectorAll('[data-glitch-slice]'));
		let timeline: gsap.core.Timeline | null = null;

		// Applies one glitch frame: a null offset hides that band; the ghost is scaled about
		// the logo's centre (34, 13 in viewBox units) after its offset
		const render = ({ ghost: look, slices: offsets }: GlitchFrame) => {
			slices.forEach((slice, index) => {
				const offset = offsets[index];
				slice.setAttribute('visibility', offset === null ? 'hidden' : 'visible');
				slice.setAttribute('transform', `translate(${offset ?? 0} 0)`);
			});
			ghost?.setAttribute('visibility', look ? 'visible' : 'hidden');
			if (look)
				ghost?.setAttribute(
					'transform',
					`translate(${34 + (look.dx ?? 0)} ${13 + (look.dy ?? 0)}) scale(${look.scale ?? 1}) translate(-34 -13)`
				);
		};

		// NOTE • Plays to the end once started, so a brief hover still gets the whole glitch
		const play = () => {
			if (timeline?.isActive() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			svg.dataset.glitch = 'playing';
			timeline = gsap.timeline({
				onComplete: () => {
					delete svg.dataset.glitch;
				},
			});
			GLITCH_FRAMES.forEach((frame, index) => {
				timeline?.call(render, [frame], index / GLITCH_FPS);
			});
			// Empty tween that pads the timeline to the full length so onComplete waits for the last frame to be held
			timeline.set({}, {}, GLITCH_FRAMES.length / GLITCH_FPS);
		};

		// Pointer enter only counts for a mouse, and focus only when the browser shows a focus ring
		const onPointerEnter = (event: Event) => {
			if (event instanceof PointerEvent && event.pointerType === 'mouse') play();
		};
		const onFocus = () => {
			if (host.matches(':focus-visible')) play();
		};

		host.addEventListener('pointerenter', onPointerEnter);
		host.addEventListener('focus', onFocus);

		return () => {
			host.removeEventListener('pointerenter', onPointerEnter);
			host.removeEventListener('focus', onFocus);
			timeline?.kill();
			delete svg.dataset.glitch;
		};
	}, []);

	// Render
	return (
		<svg
			ref={ref}
			width='68'
			height='26'
			viewBox='0 0 68 26'
			className={cn(s.logo, className)}
			aria-label='Замескино'
		>
			<defs>
				{/* NOTE • Замескино: те же контуры, что у заставки (405 × 153), уменьшенные
				    до рамки 68 × 26 — знак в шапке и в заставке один */}
				<g id={`${id}-marks`} transform={`scale(${LOGO_SCALE})`}>
					{LOGO.letters.map(d => (
						<path key={d} d={d} fillRule='evenodd' />
					))}
				</g>
				{SLICES.map(([top, bottom], index) => (
					<clipPath key={top} id={`${id}-slice-${index}`}>
						<rect x='-8' y={top} width='84' height={bottom - top} />
					</clipPath>
				))}
			</defs>
			<use href={`#${id}-marks`} className={s.ghost} data-glitch-ghost />
			<use href={`#${id}-marks`} className={s.mark} />
			{SLICES.map(([top], index) => (
				<g key={top} className={s.slice} data-glitch-slice>
					<use href={`#${id}-marks`} clipPath={`url(#${id}-slice-${index})`} />
				</g>
			))}
		</svg>
	);
};

// Exports
// ------------
Logo.displayName = 'Logo';
export default Logo;
