import en from "../../messages/en.json" with { type: "json" };
import es from "../../messages/es.json" with { type: "json" };

/**
 * Locales, default first. Spanish is served unprefixed at `/`, English under `/en/`
 * (decision in odd/tasks/astro-seo-migration.md). Strings live in `messages/<locale>.json`.
 */
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

/** `og:locale` / BCP 47 tags per locale. */
export const localeTags: Record<Locale, { lang: string; og: string }> = {
  es: { lang: "es", og: "es_CO" },
  en: { lang: "en", og: "en_US" },
};

type Dictionary = Omit<typeof es, "$schema">;
export type MessageKey = keyof Dictionary;
export type Params = Record<string, string | number>;

const dictionaries: Record<Locale, Partial<Record<string, string>>> = { es, en };

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (locales as readonly string[]).includes(value);

/** Replaces `{name}` placeholders. Unknown placeholders are left untouched. */
const interpolate = (text: string, params?: Params) =>
  params ? text.replace(/\{(\w+)\}/g, (match, key: string) => String(params[key] ?? match)) : text;

/**
 * Translator for one locale, adapted from product-sites `createT`: falls back to the
 * default locale, then to the key itself, so a missing string is visible but never crashes.
 */
export const createT = (locale: Locale) => (key: MessageKey, params?: Params) =>
  interpolate(dictionaries[locale][key] ?? dictionaries[defaultLocale][key] ?? key, params);

export type T = ReturnType<typeof createT>;

/** Prefix an unlocalized path (always starting and ending with `/`) with the locale. */
export const localizedPath = (path: string, locale: Locale) =>
  locale === defaultLocale ? path : `/${locale}${path}`;

/** Locale encoded in a path (`/en/...` → en, anything else → default). */
export const localeOfPath = (path: string): Locale => {
  const segment = path.split("/")[1];
  return isLocale(segment) ? segment : defaultLocale;
};

/** Remove the locale prefix: `/en/reins/` → `/reins/`. */
export const stripLocale = (path: string) => {
  const locale = localeOfPath(path);
  return locale === defaultLocale ? path : path.slice(locale.length + 1) || "/";
};

/** Every locale's version of an unlocalized path, for hreflang and the language switcher. */
export const alternates = (path: string) =>
  locales.map((locale) => ({ locale, path: localizedPath(path, locale) }));

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Renders `**bold**`, `_italic_` and `` `code` `` spans of a translated string as HTML.
 * Everything else is escaped, so the result is safe for `set:html`.
 */
export const richHtml = (text: string) =>
  text
    .split(/(\*\*.+?\*\*|_.+?_|`.+?`)/g)
    .map((part) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return `<b>${escapeHtml(part.slice(2, -2))}</b>`;
      if (part.startsWith("_") && part.endsWith("_") && part.length > 1)
        return `<i>${escapeHtml(part.slice(1, -1))}</i>`;
      if (part.startsWith("`") && part.endsWith("`") && part.length > 1)
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      return escapeHtml(part);
    })
    .join("");
