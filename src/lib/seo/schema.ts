// Adapted from product-sites packages/seo/src/schema.ts @ be352828
// Changed: `app` is optional (personal site); per-locale og image path and alt; optional
// Person `jobTitle` per locale; optional `productSites` (cross-links, empty until the hosts resolve).
import { z } from "zod";

const localeCode = z.string().regex(/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/, "Invalid locale code");
const httpsUrl = z.url({ protocol: /^https$/ });

export const publisherSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("Person"),
    name: z.string().min(1),
    url: httpsUrl,
    sameAs: z.array(httpsUrl).optional(),
    /** Per-locale job title; only real copy that already exists on the site. */
    jobTitle: z.record(localeCode, z.string().min(1)).optional(),
  }),
  z.object({
    type: z.literal("Organization"),
    name: z.string().min(1),
    url: httpsUrl,
    sameAs: z.array(httpsUrl).optional(),
  }),
]);

export const siteConfigSchema = z
  .object({
    /** Production origin without trailing slash, e.g. https://endersonvizc.dev */
    siteUrl: httpsUrl.refine((u) => !u.endsWith("/"), "siteUrl must not end with a slash"),
    name: z.string().min(1),
    alternateName: z.string().min(1).optional(),
    /** One entry per locale; meta descriptions should be 70-160 characters. */
    description: z.record(localeCode, z.string().min(1)),
    locales: z.array(localeCode).min(1),
    defaultLocale: localeCode,
    publisher: publisherSchema,
    twitter: z.object({ site: z.string().regex(/^@\w{1,15}$/) }).optional(),
    /** Default social image: one file and one alt text per locale, a shared size. */
    defaultOgImage: z.object({
      /** Site-relative path per locale, e.g. { es: "/og/es.png" } */
      path: z.record(localeCode, z.string().startsWith("/")),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      alt: z.record(localeCode, z.string().min(1)),
    }),
    /** Only for sites that ARE a single app; a personal site leaves it out. */
    app: z
      .object({
        category: z.string().min(1),
        operatingSystems: z.array(z.string().min(1)).min(1),
        stores: z
          .object({ appStore: httpsUrl.optional(), playStore: httpsUrl.optional() })
          .optional(),
        /** Only set with a real, public price. Leave undefined otherwise. */
        price: z.object({ amount: z.string(), currency: z.string().length(3) }).optional(),
      })
      .optional(),
    /**
     * Product-site origins to cross-link from visible links and JSON-LD. Keep empty until
     * each host resolves with HTTP 200 (S6 of odd/tasks/astro-seo-migration.md).
     */
    productSites: z.array(httpsUrl).optional(),
  })
  .superRefine((cfg, ctx) => {
    if (!cfg.locales.includes(cfg.defaultLocale)) {
      ctx.addIssue({
        code: "custom",
        message: "defaultLocale must be listed in locales",
        path: ["defaultLocale"],
      });
    }
    for (const locale of cfg.locales) {
      if (!cfg.description[locale]) {
        ctx.addIssue({
          code: "custom",
          message: `Missing description for locale "${locale}"`,
          path: ["description", locale],
        });
      }
      if (!cfg.defaultOgImage.path[locale]) {
        ctx.addIssue({
          code: "custom",
          message: `Missing og image path for locale "${locale}"`,
          path: ["defaultOgImage", "path", locale],
        });
      }
      if (!cfg.defaultOgImage.alt[locale]) {
        ctx.addIssue({
          code: "custom",
          message: `Missing og image alt for locale "${locale}"`,
          path: ["defaultOgImage", "alt", locale],
        });
      }
    }
  });

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type Publisher = z.infer<typeof publisherSchema>;

/** Validate and freeze a site config. Throws a readable error at build time. */
export function defineSiteConfig(input: z.input<typeof siteConfigSchema>): SiteConfig {
  return siteConfigSchema.parse(input);
}
