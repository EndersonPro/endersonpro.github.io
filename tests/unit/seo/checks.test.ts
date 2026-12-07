import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { LEGACY_STATIC_PREFIXES } from "../../../scripts/seo-check/dist.ts";
import { check, goodDist, lines, page, png, SITE } from "./helpers.ts";

const has = (findings: ReturnType<typeof check>, needle: string) =>
  lines(findings).some((l) => l.includes(needle));

describe("seo-check: good dist", () => {
  test("a bilingual production dist with legacy and utility pages passes every rule", () => {
    assert.deepEqual(lines(check(goodDist())), []);
  });

  test("legacy prefixes are the store-linked static pages", () => {
    assert.deepEqual(
      [...LEGACY_STATIC_PREFIXES],
      ["/privacy/", "/support/", "/terms/", "/child-safety/", "/apps/"],
    );
  });
});

describe("seo-check: page rules", () => {
  test("singletons: a missing canonical is an error", () => {
    const files = goodDist();
    files["index.html"] = page({
      path: "/",
      canonical: false,
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
    });
    assert.ok(
      has(check(files), "error:singletons:index.html: expected exactly one canonical link"),
    );
  });

  test("canonical must be self-referencing and on the production host", () => {
    const files = goodDist();
    files["en/index.html"] = (files["en/index.html"] as string).replace(
      `rel="canonical" href="${SITE}/en/"`,
      `rel="canonical" href="https://example.com/en/"`,
    );
    assert.ok(has(check(files), "error:canonical:en/index.html"));
  });

  test("html lang must match the locale of the path", () => {
    const files = goodDist();
    files["en/index.html"] = (files["en/index.html"] as string).replace('lang="en"', 'lang="es"');
    assert.ok(has(check(files), "error:html-lang:en/index.html"));
  });

  test("titles must be unique across indexable pages", () => {
    const files = goodDist();
    const alternates: [string, string][] = [
      ["es", `${SITE}/`],
      ["en", `${SITE}/en/`],
      ["x-default", `${SITE}/`],
    ];
    files["en/index.html"] = page({ path: "/en/", lang: "en", title: "Title /", alternates });
    assert.ok(has(check(files), "error:unique-title:index.html"));
  });

  test("json-ld: ProfilePage is allowed, an unknown type is not", () => {
    const files = goodDist();
    files["index.html"] = (files["index.html"] as string).replace(
      '"@type":"WebSite"',
      '"@type":"ProfilePage"',
    );
    assert.deepEqual(lines(check(files)), []);
    files["index.html"] = (files["index.html"] as string).replace(
      '"@type":"ProfilePage"',
      '"@type":"Spaceship"',
    );
    assert.ok(has(check(files), 'JSON-LD @type "Spaceship" is not in the allowlist'));
  });

  test("social: a missing og:image file is reported", () => {
    const files = goodDist();
    delete files["og/es.png"];
    const out = lines(check(files));
    assert.ok(out.some((l) => l.includes('og:image file "og/es.png" does not exist in dist')));
  });

  test("social: a wrong og:image size is reported", () => {
    const files = goodDist();
    files["og/es.png"] = png(600, 315);
    assert.ok(has(check(files), "og:image is 600x315, expected 1200x630"));
  });

  test("hreflang: missing x-default and non-reciprocal links are reported", () => {
    const files = goodDist();
    files["index.html"] = page({
      path: "/",
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
      ],
    });
    assert.ok(has(check(files), "hreflang set has no x-default"));
    files["en/index.html"] = page({
      path: "/en/",
      lang: "en",
      alternates: [["en", `${SITE}/en/`]],
    });
    assert.ok(has(check(files), "not reciprocal"));
  });

  test("internal links: broken and non-canonical links are reported", () => {
    const files = goodDist();
    files["index.html"] = page({
      path: "/",
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
      body: '<a href="/missing/">x</a> <a href="/en">y</a>',
    });
    const out = lines(check(files));
    assert.ok(out.some((l) => l.includes('"/missing/": no such page in dist')));
    assert.ok(out.some((l) => l.includes('"/en": use the trailing-slash form "/en/"')));
  });

  test("legacy pages are exempt from page rules (no canonical, hreflang or h1)", () => {
    const findings = check(goodDist());
    assert.equal(findings.filter((f) => f.file === "privacy/reins.html").length, 0);
  });

  test("utility pages: /og/ must be noindex and /404.html must not have a canonical", () => {
    const files = goodDist();
    files["og/index.html"] = page({ path: "/og/", canonical: false });
    assert.ok(has(check(files), "error:utility-pages:og/index.html"));
    const withCanonical = goodDist();
    withCanonical["404.html"] = page({ path: "/404.html", noindex: true });
    assert.ok(has(check(withCanonical), "404 page must not have a canonical link"));
  });

  test("utility pages: a localized /en/404/ page must be noindex too", () => {
    const files = goodDist();
    files["en/404/index.html"] = page({ path: "/en/404/", lang: "en", canonical: false });
    assert.ok(has(check(files), "error:utility-pages:en/404/index.html"));
  });
});

describe("seo-check: site rules", () => {
  test("sitemap: a legacy .html URL that exists in dist is accepted", () => {
    assert.deepEqual(lines(check(goodDist())), []);
  });

  test("sitemap: a URL that does not exist in dist is rejected", () => {
    const files = goodDist();
    files["sitemap-0.xml"] = (files["sitemap-0.xml"] as string).replace(
      "</urlset>",
      `<url><loc>${SITE}/privacy/gone.html</loc></url></urlset>`,
    );
    assert.ok(has(check(files), `${SITE}/privacy/gone.html does not exist in dist`));
  });

  test("sitemap: an Astro page missing from the sitemap is reported", () => {
    const files = goodDist();
    files["sitemap-0.xml"] = (files["sitemap-0.xml"] as string).replace(
      `<url><loc>${SITE}/en/</loc></url>`,
      "",
    );
    assert.ok(has(check(files), "indexable page is missing from the sitemap"));
  });

  test("sitemap: a noindex page listed in the sitemap is reported", () => {
    const files = goodDist();
    files["sitemap-0.xml"] = (files["sitemap-0.xml"] as string).replace(
      "</urlset>",
      `<url><loc>${SITE}/og/</loc></url></urlset>`,
    );
    assert.ok(has(check(files), "is listed but the page is noindex"));
  });

  test("sitemap: a missing sitemap is reported", () => {
    const files = goodDist();
    delete files["sitemap-index.xml"];
    assert.ok(has(check(files), "no sitemap-index.xml or sitemap.xml in dist"));
  });

  test("robots: Disallow / is an error in production and a warning otherwise", () => {
    const files = goodDist();
    files["robots.txt"] = `User-agent: *\nDisallow: /\n\nSitemap: ${SITE}/sitemap-index.xml\n`;
    assert.ok(has(check(files), "error:robots:robots.txt: `Disallow: /`"));
    assert.ok(has(check(files, { production: false }), "warn:robots:robots.txt: `Disallow: /`"));
  });

  test("noindex: a noindex home page is an error in production", () => {
    const files = goodDist();
    files["index.html"] = page({
      path: "/",
      noindex: true,
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
    });
    assert.ok(has(check(files), "error:noindex:index.html"));
  });

  test("forbidden urls: github.io and localhost in indexable output are errors", () => {
    const files = goodDist();
    files["index.html"] = page({
      path: "/",
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
      body: '<a href="https://endersonpro.github.io">old</a> http://localhost:4321',
    });
    assert.ok(has(check(files), "error:forbidden-urls:index.html"));
  });

  test("forbidden urls: loopback addresses in documentation text are allowed, as URLs they are errors", () => {
    const docs = goodDist();
    docs["index.html"] = page({
      path: "/",
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
      body: "<p>Run <code>reins-gateway --addr 127.0.0.1:24543</code> then <code>curl -s http://127.0.0.1:24543/health</code> on localhost.</p>",
    });
    assert.equal(has(check(docs), "error:forbidden-urls:index.html"), false);

    const linked = goodDist();
    linked["index.html"] = page({
      path: "/",
      alternates: [
        ["es", `${SITE}/`],
        ["en", `${SITE}/en/`],
        ["x-default", `${SITE}/`],
      ],
      body: '<a href="http://127.0.0.1:4321/">preview</a>',
    });
    assert.ok(has(check(linked), "error:forbidden-urls:index.html"));
  });

  test("forbidden urls: legacy pages are reported as warnings, never errors", () => {
    const files = goodDist();
    files["apps/cf/delete-account.html"] =
      '<a href="https://endersonpro.github.io">Enderson Vizcaino</a>';
    const out = lines(check(files));
    assert.ok(out.some((l) => l.startsWith("warn:forbidden-urls:apps/cf/delete-account.html")));
    assert.equal(
      out.some((l) => l.startsWith("error:")),
      false,
    );
  });

  test("not-found: a missing 404.html is reported", () => {
    const files = goodDist();
    delete files["404.html"];
    assert.ok(has(check(files), "404.html is missing"));
  });

  test("favicons: a missing favicon.ico is a warning", () => {
    const files = goodDist();
    delete files["favicon.ico"];
    assert.ok(has(check(files), "warn:favicons:favicon.ico"));
  });
});
