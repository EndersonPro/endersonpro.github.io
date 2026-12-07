/**
 * Reins guide and 404 contract on the built HTML (requires `pnpm build:production` first).
 * The section/anchor ids are the guide's public anchors: the redesign must not move them.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";

const DIST = resolve(import.meta.dirname, "../../dist");
const read = (path: string) => readFileSync(join(DIST, path), "utf8");

// Captured from the build before the «La línea» redesign (document order).
const ANCHOR_IDS = [
  "components",
  "quick-start",
  "installation",
  "installation-app",
  "installation-ssh",
  "installation-herdr",
  "installation-agents",
  "installation-reins-hook",
  "connectivity",
  "pairing",
  "gateway",
  "gateway-service",
  "gateway-systemd",
  "gateway-manual",
  "gateway-config",
  "gateway-flags",
  "android-sdk-path",
  "gateway-restart",
  "daily-use",
  "notifications",
  "devices",
  "devices-bridge",
  "devices-android",
  "devices-ios",
  "devices-troubleshooting",
  "extras",
  "native-mode",
  "mosh",
  "keep-running",
  "keep-running-sleep",
  "keep-running-ssh",
  "keep-running-restart",
  "updating",
  "updating-manual",
  "updating-herdr",
  "troubleshooting",
  "security",
];

const APP_STORE = "https://apps.apple.com/app/id6808745918";
const ANDROID_OPT_IN = "https://play.google.com/apps/testing/dev.endersonvizc.reins";

for (const [locale, file] of [
  ["es", "reins/index.html"],
  ["en", "en/reins/index.html"],
] as const) {
  describe(`Reins guide (${locale})`, () => {
    const html = read(file);

    test("keeps every section and subsection anchor, in the same order", () => {
      const ids = [...html.matchAll(/<(?:section|h3)\b[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(ids, ANCHOR_IDS);
    });

    test("every TOC link targets an existing id", () => {
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      const targets = [...html.matchAll(/class="route__link[^"]*"[^>]*href="#([^"]+)"/g)].map(
        (m) => m[1],
      );
      assert.ok(targets.length >= 14);
      for (const target of targets) assert.ok(ids.has(target ?? ""), `#${target}`);
    });

    test("links the iOS App Store listing exactly twice and the Android beta opt-in", () => {
      assert.equal(html.split(`href="${APP_STORE}"`).length - 1, 2);
      assert.ok(html.includes(`href="${ANDROID_OPT_IN}"`));
    });

    test("never mentions TestFlight", () => {
      assert.ok(!/testflight/i.test(html));
    });

    test("every code block has a copy button with an accessible name", () => {
      const blocks = [...html.matchAll(/<div\b[^>]*\bdata-code-block\b/g)].length;
      assert.ok(blocks > 10);
      const buttons = [...html.matchAll(/<button[^>]*data-copy=/g)];
      assert.equal(buttons.length, blocks);
      for (const [tag] of buttons) assert.match(tag, /aria-label="[^"]+"/);
    });

    test("every scrollable code region stays keyboard reachable", () => {
      const pres = [...html.matchAll(/<pre\b[^>]*>/g)];
      assert.ok(pres.length > 10);
      for (const [tag] of pres) assert.match(tag, /tabindex="0"/);
    });

    test("the quick start is reachable before the parts table", () => {
      const quick = html.indexOf('class="guide__jump"');
      const parts = html.indexOf('id="components"');
      assert.ok(quick !== -1 && quick < parts);
      assert.match(html.slice(quick, quick + 200), /href="#quick-start"/);
    });
  });
}

describe("404", () => {
  const html = read("404.html");

  test("stays noindex", () => {
    assert.match(html, /<meta name="robots" content="[^"]*noindex/);
  });

  test("offers exits to home, projects and about in both locales", () => {
    for (const href of ["/", "/en/", "/projects/", "/about/", "/en/projects/", "/en/about/"]) {
      assert.ok(html.includes(`href="${href}"`), href);
    }
  });
});
