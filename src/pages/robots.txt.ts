// Adapted from product-sites apps/*/src/pages/robots.txt.ts pattern + packages/seo robots helper
// @ be352828. Changed: site URL from src/site.config.ts.

import { SITE_ENV } from "astro:env/server";
import type { APIRoute } from "astro";
import { robotsTxt } from "../lib/seo/robots.ts";
import { site } from "../site.config.ts";

export const GET: APIRoute = () =>
  new Response(robotsTxt({ siteUrl: site.siteUrl, production: SITE_ENV === "production" }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
