/**
 * The old Reins guide URLs are static redirect pages to the product site
 * (requires `pnpm build:production` first). GitHub Pages cannot send HTTP redirects, so each
 * page carries a meta refresh, a canonical to the target, noindex, a visible link and a
 * hashed inline script that keeps `?network=` and `#anchor` on the way out.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";

const DIST = resolve(import.meta.dirname, "../../dist");
const read = (path: string) => readFileSync(join(DIST, path), "utf8");

const REDIRECTS = [
  { path: "/reins/", file: "reins/index.html", lang: "es", target: "https://reins.endersonvizc.dev/es/guide/" },
  { path: "/en/reins/", file: "en/reins/index.html", lang: "en", target: "https://reins.endersonvizc.dev/guide/" },
] as const;

for (const { path, file, lang, target } of REDIRECTS) {
  describe(`redirect page ${path}`, () => {
    const html = read(file);

    test(`refreshes immediately to ${target}`, () => {
      assert.match(html, new RegExp(`<meta http-equiv="refresh" content="0; ?url=${target}">`));
    });

    test("canonicalises to the target and is not self-canonical", () => {
      assert.ok(html.includes(`<link rel="canonical" href="${target}">`));
      assert.ok(!html.includes(`href="https://endersonvizc.dev${path}"`));
    });

    test("is noindex and declares its language", () => {
      assert.match(html, /<meta name="robots" content="[^"]*noindex/);
      assert.match(html, new RegExp(`<html lang="${lang}"`));
    });

    test("has no hreflang alternates", () => {
      assert.ok(!/hreflang=/.test(html));
    });

    test("shows one h1 and a visible link to the target", () => {
      assert.equal([...html.matchAll(/<h1[\s>]/g)].length, 1);
      assert.ok(html.includes(`<a href="${target}"`));
    });

    test("keeps query and hash with a hashed inline script (no third-party requests)", () => {
      const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "");
      const redirect = scripts.find((s) => s.includes("location.replace"));
      assert.ok(redirect, "redirect script");
      assert.ok(redirect.includes('link[rel="canonical"]'), "target comes from the canonical");
      assert.ok(redirect.includes("location.search") && redirect.includes("location.hash"));
      assert.ok(!/src="https?:/.test(html));
      const hash = createHash("sha256").update(redirect).digest("base64");
      assert.ok(html.includes(`'sha256-${hash}'`), "script hash is allowed by the CSP meta");
    });
  });
}

describe("sitemap", () => {
  const sitemap = read("sitemap-0.xml");

  test("lists neither redirect page", () => {
    assert.ok(!sitemap.includes("/reins/"));
    assert.ok(!sitemap.includes("/en/reins/"));
  });

  test("keeps the legacy Reins privacy page", () => {
    assert.ok(sitemap.includes("https://endersonvizc.dev/privacy/reins.html"));
  });
});

describe("guide leftovers", () => {
  test("the App Store privacy page is still served", () => {
    assert.ok(existsSync(join(DIST, "privacy/reins.html")));
    assert.ok(existsSync(join(DIST, "privacy/assets/reins.png")));
  });

  test("no built page links to the old guide URLs", () => {
    const pages = ["index.html", "en/index.html", "projects/index.html", "en/projects/index.html", "about/index.html", "en/about/index.html", "404.html"];
    for (const page of pages) {
      assert.doesNotMatch(read(page), /href="(\/en)?\/reins\//, page);
    }
  });
});
