import {loadFont as loadDisplay} from '@remotion/google-fonts/BricolageGrotesque';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

export const display = loadDisplay('normal', {weights: ['400', '600', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const mono = loadMono('normal', {weights: ['400', '500', '700'], subsets: ['latin']}).fontFamily;

export const INK = '#100F0E';
export const PAPER = '#F4EFE6';

// Cada historia tiene un acento y una paleta de 3 tonos para la nube de tokens.
export const accents = {
  lime: '#CDF54A',
  coral: '#FF7E5F',
  lilac: '#B3A4FF',
  amber: '#FFC65A',
  aqua: '#6DE8D2',
  pink: '#FF9BD0',
} as const;

export type Palette = [string, string, string];
export const palettes = {
  lime: ['#2E6B3A', '#CDF54A', '#F4FFB8'],
  coral: ['#6A1E3A', '#FF7E5F', '#FFD3A8'],
  lilac: ['#2B2470', '#B3A4FF', '#E7FFF8'],
  amber: ['#6B2E12', '#FFC65A', '#FFF2C9'],
  aqua: ['#123E6B', '#6DE8D2', '#F1FFD6'],
  pink: ['#4B1C6B', '#FF9BD0', '#FFE6A8'],
  prism: ['#3B2CB5', '#FF7E5F', '#CDF54A'],
} satisfies Record<string, Palette>;

export const fmt = (n: number) => new Intl.NumberFormat('en-US').format(Math.round(n));
export const fmtDate = (iso: string, locale = 'en-US') =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale, {day: 'numeric', month: 'short'}).replace('.', '');
export const monthName = (ym: string, locale = 'en-US') =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString(locale, {month: 'long'});
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
