import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { defineSiteConfig } from "../../../src/lib/seo/schema.ts";

/** Predicate for assert.throws: the ZodError has an issue with exactly this message. */
const issue = (message: string) => (error: unknown) =>
  (error as { issues?: { message: string }[] }).issues?.some((i) => i.message === message) ?? false;

const valid = () => ({
  siteUrl: "https://endersonvizc.dev",
  name: "Enderson Vizcaino",
  description: { es: "Descripción en español.", en: "Description in English." },
  locales: ["es", "en"],
  defaultLocale: "es",
  publisher: {
    type: "Person" as const,
    name: "Enderson Vizcaino",
    url: "https://endersonvizc.dev",
    sameAs: ["https://github.com/EndersonPro"],
    jobTitle: { es: "Ingeniero de software", en: "Software Engineer" },
  },
  defaultOgImage: {
    path: { es: "/og/es.png", en: "/og/en.png" },
    width: 1200,
    height: 630,
    alt: { es: "Alt es", en: "Alt en" },
  },
});

describe("defineSiteConfig", () => {
  test("accepts a valid personal-site config without an app", () => {
    const config = defineSiteConfig(valid());
    assert.equal(config.siteUrl, "https://endersonvizc.dev");
    assert.equal(config.app, undefined);
    assert.equal(config.productSites, undefined);
  });

  test("accepts the optional productSites list", () => {
    const config = defineSiteConfig({
      ...valid(),
      productSites: ["https://reins.endersonvizc.dev"],
    });
    assert.deepEqual(config.productSites, ["https://reins.endersonvizc.dev"]);
  });

  test("fails when a locale has no description", () => {
    const input = valid();
    input.description = { es: "Solo español." } as typeof input.description;
    assert.throws(() => defineSiteConfig(input), issue('Missing description for locale "en"'));
  });

  test("fails when a locale has no og image or alt", () => {
    const input = valid();
    input.defaultOgImage.alt = { es: "Alt es" } as typeof input.defaultOgImage.alt;
    assert.throws(() => defineSiteConfig(input), issue('Missing og image alt for locale "en"'));
    const other = valid();
    other.defaultOgImage.path = { es: "/og/es.png" } as typeof other.defaultOgImage.path;
    assert.throws(() => defineSiteConfig(other), issue('Missing og image path for locale "en"'));
  });

  test("fails when defaultLocale is not listed", () => {
    assert.throws(
      () => defineSiteConfig({ ...valid(), defaultLocale: "fr" }),
      issue("defaultLocale must be listed in locales"),
    );
  });

  test("fails on a siteUrl with a trailing slash or without https", () => {
    assert.throws(() => defineSiteConfig({ ...valid(), siteUrl: "https://endersonvizc.dev/" }));
    assert.throws(() => defineSiteConfig({ ...valid(), siteUrl: "http://endersonvizc.dev" }));
  });

  test("app, when given, is validated as in product-sites", () => {
    assert.throws(() =>
      defineSiteConfig({ ...valid(), app: { category: "", operatingSystems: [] } }),
    );
    const ok = defineSiteConfig({
      ...valid(),
      app: { category: "Productivity", operatingSystems: ["iOS"] },
    });
    assert.equal(ok.app?.category, "Productivity");
  });
});
