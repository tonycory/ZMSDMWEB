// Помощники для блоков Замескино в панели «Студия»
// ------------
// Блоки ZamesFormats, ZamesWorks и ZamesTalk живут в боковой панели, а не на странице:
// их ширина — ширина панели, и пока панель закрыта, движение и ролик стоят.

import { GlobalContext } from '@parts/Contexts';
import { use, useEffect, useRef } from 'react';

// Открыта ли панель. ref — чтобы тикер GSAP читал свежее значение без перезапуска эффекта
export const usePanelOpen = () => {
	const { profileOpen } = use(GlobalContext);
	const ref = useRef(profileOpen);
	useEffect(() => {
		ref.current = profileOpen;
	}, [profileOpen]);
	return { isOpen: profileOpen, ref };
};

export interface WidthQuery {
	readonly matches: boolean;
	addEventListener: (type: 'change', listener: () => void) => void;
	removeEventListener: (type: 'change', listener: () => void) => void;
	disconnect: () => void;
}

// То же, что matchMedia, но по ширине элемента: панель уже экрана, и раскладку решает её ширина
export const widthQuery = (el: HTMLElement, test: (width: number) => boolean): WidthQuery => {
	const listeners = new Set<() => void>();
	let last = test(el.offsetWidth);
	const ro = new ResizeObserver(() => {
		const now = test(el.offsetWidth);
		if (now === last) return;
		last = now;
		for (const listener of listeners) listener();
	});
	ro.observe(el);
	return {
		get matches() {
			return test(el.offsetWidth);
		},
		addEventListener: (_type, listener) => listeners.add(listener),
		removeEventListener: (_type, listener) => listeners.delete(listener),
		disconnect: () => ro.disconnect(),
	};
};
