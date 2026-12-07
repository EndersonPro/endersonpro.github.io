// Adapted from product-sites packages/seo/src/jsonld/builders.ts @ be352828
// Changed: Person/WebSite/ProfilePage/BreadcrumbList for a personal site, linked by stable
// @id; SoftwareApplication and BlogPosting builders dropped; the config is a parameter so the
// builders stay pure (src/lib/seo/jsonld.ts binds them to src/site.config.ts).
import type { BreadcrumbList, Person, ProfilePage, WebSite, WithContext } from "schema-dts";
import type { SiteConfig } from "./schema.ts";
import { absoluteUrl, localizedPath } from "./urls.ts";

export const personId = (config: SiteConfig) => `${config.siteUrl}/#person`;
export const websiteId = (config: SiteConfig) => `${config.siteUrl}/#website`;

const homeUrl = (config: SiteConfig, locale: string) =>
  absoluteUrl(config.siteUrl, localizedPath("/", locale, config));

/** The site owner as a Person (the publisher is always a Person for this site). */
export function personJsonLd(config: SiteConfig, locale: string): WithContext<Person> {
  const { publisher } = config;
  const jobTitle = publisher.type === "Person" ? publisher.jobTitle?.[locale] : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(config),
    name: publisher.name,
    url: homeUrl(config, locale),
    ...(publisher.sameAs ? { sameAs: publisher.sameAs } : {}),
    ...(jobTitle ? { jobTitle } : {}),
    ...(config.description[locale] ? { description: config.description[locale] } : {}),
  };
}

export function websiteJsonLd(config: SiteConfig, locale: string): WithContext<WebSite> {
  const person = { "@id": personId(config) };
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(config),
    name: config.name,
    ...(config.alternateName ? { alternateName: config.alternateName } : {}),
    url: homeUrl(config, locale),
    inLanguage: locale,
    publisher: person,
    author: person,
  };
}

/** `ProfilePage` for the About page: the page is about the Person. */
export function profilePageJsonLd(
  config: SiteConfig,
  locale: string,
  path = "/about/",
): WithContext<ProfilePage> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(config.siteUrl, localizedPath(path, locale, config)),
    inLanguage: locale,
    isPartOf: { "@id": websiteId(config) },
    mainEntity: { "@id": personId(config) },
  };
}

export interface Crumb {
  name: string;
  /** Unlocalized site path, e.g. `/reins/`. */
  path: string;
}

export function breadcrumbJsonLd(
  config: SiteConfig,
  crumbs: readonly Crumb[],
  locale: string,
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem" as const,
      position: i + 1,
      name: c.name,
      item: absoluteUrl(config.siteUrl, localizedPath(c.path, locale, config)),
    })),
  };
}
