import type { APIRoute } from "astro";

/**
 * `/sitemap.xml` was the hand-written sitemap URL before the migration (robots.txt and
 * search consoles may still reference it). It now serves a sitemap index pointing at the
 * generated sitemap, so the old URL keeps working without duplicating URLs.
 */
export const GET: APIRoute = ({ site }) => {
  const base = site?.origin ?? "https://endersonvizc.dev";
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${base}/sitemap-0.xml</loc></sitemap>
</sitemapindex>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
