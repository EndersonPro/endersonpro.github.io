// Not adapted from product-sites. Binds the pure builders (builders.ts) to this site's config.
// Signatures are the contract used by the pages.
import type { Locale } from "../../i18n";
import { site } from "../../site.config.ts";
import {
  breadcrumbJsonLd as breadcrumb,
  personJsonLd as person,
  profilePageJsonLd as profilePage,
  websiteJsonLd as website,
} from "./builders.ts";

export const personJsonLd = (locale: Locale) => person(site, locale);
export const websiteJsonLd = (locale: Locale) => website(site, locale);
/** `path` is the unlocalized About path; defaults to `/about/`. */
export const profilePageJsonLd = (locale: Locale, path?: string) => profilePage(site, locale, path);
export const breadcrumbJsonLd = (items: Array<{ name: string; path: string }>, locale: Locale) =>
  breadcrumb(site, items, locale);
