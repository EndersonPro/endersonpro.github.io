import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  breadcrumbJsonLd,
  personId,
  personJsonLd,
  personNode,
  profilePageJsonLd,
  websiteId,
  websiteJsonLd,
} from "../../../src/lib/seo/builders.ts";
import { robotsTxt } from "../../../src/lib/seo/robots.ts";
import { defineSiteConfig } from "../../../src/lib/seo/schema.ts";
import { serializeJsonLd } from "../../../src/lib/seo/serialize.ts";
import {
  absoluteUrl,
  localeOfPath,
  localizedPath,
  stripLocale,
} from "../../../src/lib/seo/urls.ts";

const config = defineSiteConfig({
  siteUrl: "https://endersonvizc.dev",
  name: "Enderson Vizcaino",
  description: { es: "Descripción.", en: "Description." },
  locales: ["es", "en"],
  defaultLocale: "es",
  publisher: {
    type: "Person",
    name: "Enderson Vizcaino",
    url: "https://endersonvizc.dev",
    sameAs: ["https://github.com/EndersonPro", "https://www.linkedin.com/in/endersonvizcaino/"],
    jobTitle: { es: "Ingeniero de software", en: "Software Engineer" },
  },
  defaultOgImage: {
    path: { es: "/og/es.png", en: "/og/en.png" },
    width: 1200,
    height: 630,
    alt: { es: "a", en: "b" },
  },
});

describe("urls", () => {
  test("default locale is unprefixed, others are prefixed", () => {
    assert.equal(localizedPath("/reins/", "es", config), "/reins/");
    assert.equal(localizedPath("/reins/", "en", config), "/en/reins/");
    assert.equal(localizedPath("/en/reins/", "es", config), "/reins/");
    assert.equal(stripLocale("/en/", config), "/");
    assert.equal(localeOfPath("/en/about/", config), "en");
    assert.equal(localeOfPath("/about/", config), "es");
    assert.equal(absoluteUrl(config.siteUrl, "/en/"), "https://endersonvizc.dev/en/");
  });
});

describe("jsonld builders", () => {
  test("person has a stable @id, sameAs and the locale's jobTitle", () => {
    assert.equal(personId(config), "https://endersonvizc.dev/#person");
    const es = personJsonLd(config, "es") as unknown as Record<string, unknown>;
    assert.equal(es["@context"], "https://schema.org");
    assert.equal(es["@type"], "Person");
    assert.equal(es["@id"], "https://endersonvizc.dev/#person");
    assert.equal(es.name, "Enderson Vizcaino");
    assert.deepEqual(es.sameAs, config.publisher.sameAs);
    assert.equal(es.jobTitle, "Ingeniero de software");
    const en = personJsonLd(config, "en") as unknown as Record<string, unknown>;
    assert.equal(en.jobTitle, "Software Engineer");
    assert.equal(es.url, "https://endersonvizc.dev/");
    assert.equal(en.url, "https://endersonvizc.dev/en/");
  });

  test("website has a stable @id, inLanguage per locale and the person as publisher/author", () => {
    assert.equal(websiteId(config), "https://endersonvizc.dev/#website");
    const en = websiteJsonLd(config, "en");
    assert.equal(en["@type"], "WebSite");
    assert.equal(en["@id"], "https://endersonvizc.dev/#website");
    assert.equal(en.inLanguage, "en");
    assert.equal(en.url, "https://endersonvizc.dev/en/");
    assert.deepEqual(en.publisher, { "@id": "https://endersonvizc.dev/#person" });
    assert.deepEqual(en.author, { "@id": "https://endersonvizc.dev/#person" });
    assert.equal(websiteJsonLd(config, "es").inLanguage, "es");
    assert.equal(websiteJsonLd(config, "es").url, "https://endersonvizc.dev/");
  });

  test("profile page points at the person and is localized", () => {
    const en = profilePageJsonLd(config, "en", "/about/");
    assert.equal(en["@type"], "ProfilePage");
    assert.equal(en.url, "https://endersonvizc.dev/en/about/");
    assert.equal(en.inLanguage, "en");
    // Google requires mainEntity to be a typed Person/Organization on the page itself:
    // a bare @id reference fails Search Console ("mainEntity" object type is not valid).
    assert.deepEqual(en.mainEntity, personNode(config, "en"));
    assert.equal((en.mainEntity as { "@type": string })["@type"], "Person");
    assert.equal((en.mainEntity as { "@id": string })["@id"], "https://endersonvizc.dev/#person");
    assert.deepEqual(en.isPartOf, { "@id": "https://endersonvizc.dev/#website" });
  });

  test("breadcrumbs are absolute, localized and positioned from 1", () => {
    const crumbs = breadcrumbJsonLd(
      config,
      [
        { name: "Home", path: "/" },
        { name: "Reins", path: "/reins/" },
      ],
      "en",
    );
    const list = crumbs as unknown as Record<string, unknown>;
    assert.equal(list["@type"], "BreadcrumbList");
    const items = list.itemListElement as Array<{ position: number; item: string }>;
    assert.deepEqual(
      items.map((i) => [i.position, i.item]),
      [
        [1, "https://endersonvizc.dev/en/"],
        [2, "https://endersonvizc.dev/en/reins/"],
      ],
    );
  });

  test("serialization escapes `<` so the script tag cannot be closed", () => {
    const out = serializeJsonLd({ name: "</script><b>" });
    assert.ok(!out.includes("<"));
    assert.deepEqual(JSON.parse(out), { name: "</script><b>" });
  });
});

describe("robots", () => {
  test("production allows everything and declares the sitemap index", () => {
    assert.equal(
      robotsTxt({ siteUrl: "https://endersonvizc.dev", production: true }),
      "User-agent: *\nAllow: /\n\nSitemap: https://endersonvizc.dev/sitemap-index.xml\n",
    );
  });

  test("non-production disallows everything", () => {
    assert.equal(
      robotsTxt({ siteUrl: "https://endersonvizc.dev", production: false }),
      "User-agent: *\nDisallow: /\n",
    );
  });
});
