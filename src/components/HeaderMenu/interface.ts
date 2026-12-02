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
