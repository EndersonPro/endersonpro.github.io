// STUB — replaced by the SEO unit (T4). Signatures are the contract.
import type { Locale } from "../../i18n";

export const personJsonLd = (_locale: Locale): object => ({ "@type": "Person" });
export const websiteJsonLd = (_locale: Locale): object => ({ "@type": "WebSite" });
export const profilePageJsonLd = (_locale: Locale): object => ({ "@type": "ProfilePage" });
export const breadcrumbJsonLd = (_items: Array<{ name: string; path: string }>, _locale: Locale): object => ({
  "@type": "BreadcrumbList",
});
