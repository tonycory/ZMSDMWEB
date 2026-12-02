import type { RefObject } from 'react';

export interface HeaderMenuProps {
	/** Открыто ли меню */
	isOpen: boolean;
	/** Кнопка в шапке, из которой вырастает карточка и куда возвращается фокус */
	trigger: RefObject<HTMLButtonElement | null>;
	onClose: () => void;
	/** «О нас» открывает боковую панель «Студия» */
	onAbout: () => void;
	/** Кнопка карточки открывает форму заявки */
	onTalk: () => void;
}

/** Карточка подменю */
export interface MenuCard {
	title: string;
	/** Кадр карточки, путь от public */
	image: string;
	/** Куда ведёт; без адреса карточка — кнопка */
	href?: string;
	/** Подпись под заголовком, например «Раздел скоро» */
	note?: string;
	/** Карточка формата: открывает «Студию» на блоке «Кино под вашу задачу» */
	formats?: boolean;
}

/** Пункт меню: с карточками — раскрывает подменю, «О нас» — открывает «Студию» */
export interface MenuItem {
	label: string;
	/** Раскладка карточек, как у PrimeAsia: все во всю ширину, парами, одна широкая первой или последней */
	kind?: 'full' | 'even' | 'odd-first' | 'odd-last';
	cards?: MenuCard[];
	about?: boolean;
}
