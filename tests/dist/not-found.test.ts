/** 404 contract on the built HTML (requires `pnpm build:production` first). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";

const DIST = resolve(import.meta.dirname, "../../dist");

describe("404", () => {
  const html = readFileSync(join(DIST, "404.html"), "utf8");

  test("stays noindex", () => {
    assert.match(html, /<meta name="robots" content="[^"]*noindex/);
  });

  test("offers exits to home, projects and about in both locales", () => {
    for (const href of ["/", "/en/", "/projects/", "/about/", "/en/projects/", "/en/about/"]) {
      assert.ok(html.includes(`href="${href}"`), href);
    }
  });
});
