// Imports
// ------------

import { toVarRefs } from '@theme/cssVariables';
import localFont from 'next/font/local';
import { fontFamilies, fontWeights } from './values';

// SECTION • Local font configuration
// NOTE • Замескино: Inter (текст) и Unbounded (заголовки), SIL OFL.
// Файлы — те же подмножества Google Fonts, что на стейдже v08. next/font/local
// не принимает unicode-range, поэтому латиница и кириллица — два семейства,
// а стек в values.ts ставит кириллицу первой: браузер берёт глиф из первого
// семейства, где он есть.
export const interCyrillic = localFont({
	src: [{ path: './inter/cyrillic.woff2', weight: '300 700', style: 'normal' }],
	display: 'swap',
	variable: '--inter-cyrillic',
	preload: true,
	fallback: ['Arial', 'sans-serif'],
});

export const interLatin = localFont({
	src: [{ path: './inter/latin.woff2', weight: '300 700', style: 'normal' }],
	display: 'swap',
	variable: '--inter-latin',
	preload: true,
	fallback: ['Arial', 'sans-serif'],
});

export const unboundedCyrillic = localFont({
	src: [{ path: './unbounded/cyrillic.woff2', weight: '400 900', style: 'normal' }],
	display: 'swap',
	variable: '--unbounded-cyrillic',
	preload: true,
	fallback: ['Arial', 'sans-serif'],
});

export const unboundedLatin = localFont({
	src: [{ path: './unbounded/latin.woff2', weight: '400 900', style: 'normal' }],
	display: 'swap',
	variable: '--unbounded-latin',
	preload: true,
	fallback: ['Arial', 'sans-serif'],
});

// NOTE • Классы для <html> во всех корневых раскладках
export const fontClassNames = [interCyrillic, interLatin, unboundedCyrillic, unboundedLatin]
	.map(font => font.variable)
	.join(' ');

// SECTION • Raw Values
// NOTE • Re-exported so existing @theme/fonts imports keep working
export { fontFamilies, fontVariables, fontWeights } from './values';

// Exports
// ------------
export const fonts = {
	family: toVarRefs('font', fontFamilies),
	weight: fontWeights,
};
