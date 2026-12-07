// Adapted from product-sites packages/seo/src/robots.ts @ be352828
// Changed: none in behavior; only the provenance header.

/** robots.txt body. Non-production builds disallow everything. */
export function robotsTxt(options: { siteUrl: string; production: boolean }): string {
  if (!options.production) return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\n\nSitemap: ${options.siteUrl}/sitemap-index.xml\n`;
}
