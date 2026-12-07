// Adapted from product-sites packages/seo/src/urls.ts @ be352828
// Changed: none in behavior; only the provenance header.
import type { SiteConfig } from "./schema.ts";

type LocaleInfo = Pick<SiteConfig, "locales" | "defaultLocale">;

/** Remove a leading locale segment: `/en/reins/` -> `/reins/`. */
export function stripLocale(path: string, { locales, defaultLocale }: LocaleInfo): string {
  for (const locale of locales) {
    if (locale === defaultLocale) continue;
    if (path === `/${locale}` || path === `/${locale}/`) return "/";
    if (path.startsWith(`/${locale}/`)) return path.slice(locale.length + 1);
  }
  return path;
}

/** Path of `path` (locale-neutral) in `locale`. Default locale is unprefixed. */
export function localizedPath(path: string, locale: string, info: LocaleInfo): string {
  const neutral = stripLocale(path, info);
  return locale === info.defaultLocale ? neutral : `/${locale}${neutral}`;
}

export function localeOfPath(path: string, info: LocaleInfo): string {
  for (const locale of info.locales) {
    if (locale !== info.defaultLocale && (path === `/${locale}` || path.startsWith(`/${locale}/`)))
      return locale;
  }
  return info.defaultLocale;
}

export function absoluteUrl(siteUrl: string, path: string): string {
  return new URL(path, `${siteUrl}/`).href;
}
