import { getRelativeLocaleUrl } from 'astro:i18n';
import en from './locales/en.json';
import pl from './locales/pl.json';

export const LOCALES = [
	{ code: 'pl', language: 'pl-PL', name: 'Polski' },
	{ code: 'en', language: 'en-US', name: 'English' },
] as const;

export type Locale = (typeof LOCALES)[number]['code'];
export type LocaleConfig = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'pl';
export const FALLBACK_LOCALE: Locale = 'en';

type Messages = typeof en;

type NestedStringKeys<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : T[K] extends readonly string[] ? never : T[K] extends Record<string, unknown> ? NestedStringKeys<T[K], `${Prefix}${K}.`> : never;
}[keyof T & string];

type NestedArrayKeys<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends readonly string[] ? `${Prefix}${K}` : T[K] extends Record<string, unknown> ? NestedArrayKeys<T[K], `${Prefix}${K}.`> : never;
}[keyof T & string];

export type TranslationKey = NestedStringKeys<Messages>;
export type TranslationListKey = NestedArrayKeys<Messages>;

export interface RichTextPart {
	text?: string;
	slot?: string;
}

const dictionaries: Record<Locale, Record<string, unknown>> = {
	en,
	pl,
};

function getByPath(obj: Record<string, unknown>, path: string): unknown {
	let current: unknown = obj;
	for (const segment of path.split('.')) {
		if (current && typeof current === 'object' && segment in current) {
			current = (current as Record<string, unknown>)[segment];
		} else {
			return undefined;
		}
	}
	return current;
}

export function isLocale(value: string | undefined): value is Locale {
	return LOCALES.some((locale) => locale.code === value);
}

export function getLocale(value: string | undefined): Locale {
	return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getLocaleConfig(locale: Locale): LocaleConfig {
	return LOCALES.find((entry) => entry.code === locale) ?? LOCALES[0];
}

export function getLocaleStaticPaths() {
	return LOCALES.map((locale) => ({
		params: {
			locale: locale.code === DEFAULT_LOCALE ? undefined : locale.code,
		},
	}));
}

export function stripLocalePrefix(pathname: string): string {
	for (const locale of LOCALES) {
		if (locale.code === DEFAULT_LOCALE) {
			continue;
		}
		if (pathname === `/${locale.code}` || pathname === `/${locale.code}/`) {
			return '/';
		}
		if (pathname.startsWith(`/${locale.code}/`)) {
			return pathname.slice(locale.code.length + 1);
		}
	}
	return pathname || '/';
}

export function getSwitchLocalePath(pathname: string, targetLocale: Locale): string {
	const stripped = stripLocalePrefix(pathname);
	const cleanPath = stripped === '/' ? '' : stripped.replace(/^\/+|\/+$/g, '');
	return getRelativeLocaleUrl(targetLocale, cleanPath);
}

export function splitRichText(template: string): RichTextPart[] {
	const parts: RichTextPart[] = [];
	const regexp = /\{([a-zA-Z0-9_]+)\}/g;
	let lastIndex = 0;

	for (const match of template.matchAll(regexp)) {
		const index = match.index ?? 0;
		if (index > lastIndex) {
			parts.push({ text: template.slice(lastIndex, index) });
		}
		parts.push({ slot: match[1] });
		lastIndex = index + match[0].length;
	}

	if (lastIndex < template.length) {
		parts.push({ text: template.slice(lastIndex) });
	}

	return parts;
}

export function createTranslator<T extends Record<string, Record<string, unknown>>>(scopedDictionaries: T, locale: Locale) {
	const active = scopedDictionaries[locale] ?? scopedDictionaries[FALLBACK_LOCALE];
	const fallback = scopedDictionaries[FALLBACK_LOCALE];

	function lookup(key: string): unknown {
		const value = getByPath(active, key);
		return value !== undefined ? value : getByPath(fallback, key);
	}

	function t(key: string, params?: Record<string, string | number>): string {
		const raw = lookup(key);
		if (typeof raw !== 'string') {
			return key;
		}
		if (!params) {
			return raw;
		}
		return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, paramKey: string) => (paramKey in params ? String(params[paramKey]) : `{${paramKey}}`));
	}

	function tParts(key: string): RichTextPart[] {
		return splitRichText(t(key));
	}

	return { t, tParts, lookup };
}

export function useTranslations(locale: Locale) {
	const { t: rawT, tParts: rawTParts, lookup } = createTranslator(dictionaries, locale);

	function t(key: TranslationKey, params?: Record<string, string | number>): string {
		return rawT(key, params);
	}

	function tParts(key: TranslationKey): RichTextPart[] {
		return rawTParts(key);
	}

	function tList(key: TranslationListKey): readonly string[] {
		const value = lookup(key);
		return Array.isArray(value) ? (value as readonly string[]) : [];
	}

	return { t, tParts, tList };
}
