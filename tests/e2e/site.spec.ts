/**
 * Site-wide end-to-end checks, adapted from product-sites packages/testing/src/suite.ts
 * @ be352828. Differences: no response-header test (GitHub Pages cannot set headers), the
 * store-linked legacy pages are exempt from per-page checks (they are byte-identical copies,
 * covered by tests/dist/url-compat.test.ts), and the theme is driven by `data-theme`.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { LinkChecker } from "linkinator";

const SITE_URL = "https://endersonvizc.dev";
const DIST = resolve(import.meta.dirname, "../../dist");
/** axe tags: WCAG 2.0/2.1/2.2 A and AA. `wcag22aa` enables `target-size` (2.5.8). */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
] as const;
const LEGACY = /^\/(privacy|support|terms|child-safety|apps)\//;
/** Retired in-site Reins guide URLs: static redirect pages to reins.endersonvizc.dev. */
const REDIRECTS = [
  { path: "/reins/", target: "https://reins.endersonvizc.dev/es/guide/" },
  { path: "/en/reins/", target: "https://reins.endersonvizc.dev/guide/" },
] as const;
const REDIRECT_PATHS: string[] = REDIRECTS.map((r) => r.path);

/** Every built Astro page as a URL path (404, redirect and legacy pages are tested separately). */
const discoverPages = () => {
  const paths: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry === "index.html") {
        const file = relative(DIST, full).split(sep).join("/");
        paths.push(`/${file.replace(/index\.html$/, "")}`);
      }
    }
  };
  walk(DIST);
  return paths.filter((path) => !LEGACY.test(path) && !REDIRECT_PATHS.includes(path)).sort();
};

const pages = discoverPages();

/** Collects console errors, uncaught exceptions and failed or 4xx/5xx requests. */
const watchErrors = (page: Page) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`console.error: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => {
    if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  return () => problems;
};

const slug = (path: string) =>
  path === "/" ? "home" : path.replace(/^\/|\/$/g, "").replaceAll("/", "-");

test.describe("pages", () => {
  for (const path of pages) {
    test.describe(path, () => {
      test("renders with 200, no errors and no third-party requests", async ({ page }) => {
        const problems = watchErrors(page);
        const foreign: string[] = [];
        page.on("request", (r) => {
          if (!r.url().startsWith("http://127.0.0.1") && !r.url().startsWith("data:"))
            foreign.push(r.url());
        });
        const response = await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect(response?.status()).toBe(200);
        expect(problems()).toEqual([]);
        expect(foreign).toEqual([]);
      });

      test("has title, description, one h1, canonical, hreflang and JSON-LD", async ({ page }) => {
        await page.goto(path);
        await expect(page).toHaveTitle(/\S/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          `${SITE_URL}${path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          "content",
          /^https:\/\/endersonvizc\.dev\/og\/(es|en)\.png$/,
        );
        const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
        expect(blocks.length, "JSON-LD blocks").toBeGreaterThan(0);
        for (const block of blocks) expect(() => JSON.parse(block)).not.toThrow();
      });

      for (const vp of VIEWPORTS) {
        test(`fits ${vp.width}px without horizontal overflow`, async ({ page }, testInfo) => {
          await page.setViewportSize(vp);
          await page.goto(path);
          await page.waitForLoadState("networkidle");
          await testInfo.attach(`${slug(path)}-${vp.width}.png`, {
            body: await page.screenshot({ fullPage: true }),
            contentType: "image/png",
          });
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
        });
      }

      for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
        for (const scheme of ["light", "dark"] as const) {
          test(`passes axe WCAG 2.2 AA at ${vp.width}px (${scheme})`, async ({
            page,
          }, testInfo) => {
            await page.setViewportSize(vp);
            await page.emulateMedia({ colorScheme: scheme });
            await page.goto(path);
            await page.waitForLoadState("networkidle");
            await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
            const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
            const evaluated = [
              ...results.passes,
              ...results.violations,
              ...results.incomplete,
              ...results.inapplicable,
            ].map((r) => r.id);
            expect(evaluated, "target-size (WCAG 2.5.8) must be evaluated").toContain(
              "target-size",
            );
            if (results.incomplete.length) {
              const note = results.incomplete.map((r) => `${r.id} (${r.nodes.length})`).join(", ");
              testInfo.annotations.push({ type: "axe-incomplete", description: note });
            }
            const summary = results.violations.map(
              (v) =>
                `${v.id} [${v.impact}] ${v.help}\n${v.nodes.map((n) => `    ${n.target.join(" ")}`).join("\n")}`,
            );
            expect(summary, `axe violations (${scheme})`).toEqual([]);
          });
        }
      }
    });
  }
});

test.describe("site", () => {
  test("robots.txt and sitemaps are reachable with the right content types", async ({
    request,
  }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(robots.headers()["content-type"]).toMatch(/^text\/plain/);
    const sitemapUrl = (await robots.text()).match(/^Sitemap:\s*(\S+)/im)?.[1];
    expect(sitemapUrl?.startsWith(`${SITE_URL}/`), "robots.txt Sitemap line").toBe(true);
    const index = await request.get(new URL(sitemapUrl ?? "").pathname);
    expect(index.status()).toBe(200);
    const indexBody = await index.text();
    expect(indexBody).toContain("<sitemapindex");
    for (const [, loc] of indexBody.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const child = await request.get(new URL(loc ?? "").pathname);
      expect(child.status(), loc).toBe(200);
      expect(child.headers()["content-type"]).toMatch(/xml/);
    }
  });

  test("unknown URLs return the real 404 page", async ({ request, page }) => {
    const notFound = readFileSync(join(DIST, "404.html"), "utf8");
    const title = notFound.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    for (const path of ["/does-not-exist/", "/does-not-exist", "/en/does-not-exist/"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(404);
      expect(await response.text()).toContain(`<title>${title}</title>`);
    }
    const response = await page.goto("/does-not-exist/");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("URLs without a trailing slash redirect to the slash form", async ({ request, baseURL }) => {
    for (const path of pages.filter((p) => p !== "/")) {
      const response = await request.get(path.slice(0, -1), { maxRedirects: 0 });
      expect([301, 308], `${path.slice(0, -1)} status`).toContain(response.status());
      expect(new URL(response.headers().location ?? "", baseURL).pathname).toBe(path);
    }
  });

  test("navigation and the language switcher work", async ({ page, request }) => {
    await page.goto("/projects/");
    const hrefs = await page
      .locator("header a[href^='/']")
      .evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    for (const href of new Set(hrefs)) {
      expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    }
    await page.locator('.nav__lang a[hreflang="en"]').click();
    await expect(page).toHaveURL(/\/en\/projects\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.locator('.nav__lang a[hreflang="es"]').click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("the theme toggle switches and persists the theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.locator("[data-theme-toggle]").click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await page.goto("/projects/");
    await expect(html).toHaveAttribute("data-theme", "dark");
  });

  test("projects category badges carry no numerals", async ({ page }) => {
    for (const path of ["/projects/", "/en/projects/"]) {
      await page.goto(path);
      const badges = await page.locator(".pj-badge").allTextContents();
      expect(badges.length, `${path} badges`).toBeGreaterThanOrEqual(6);
      for (const text of badges) expect(text.trim()).not.toMatch(/^\d$/);
    }
  });

  test("the mobile menu opens, closes with Escape and exposes its state", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/");
    const toggle = page.locator("[data-menu-toggle]");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#nav-menu a").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  });

  for (const { path, target } of REDIRECTS) {
    test(`${path} is a noindex redirect page to ${target}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<meta http-equiv="refresh" content="0; url=${target}">`);
      expect(html).toContain(`<link rel="canonical" href="${target}">`);
      expect(html).toMatch(/<meta name="robots" content="[^"]*noindex/);
    });

    test(`${path} forwards ?network= and the #anchor to the new guide`, async ({ page }) => {
      await page.route("https://reins.endersonvizc.dev/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" }),
      );
      await page.goto(`${path}?network=wifi#installation`, { waitUntil: "commit" });
      await page.waitForURL(`${target}?network=wifi#installation`);
    });
  }

  test("the pixel hero draws a still frame and hides pause with reduced motion", async ({
    page,
  }) => {
    await page.goto("/");
    const canvas = page.locator("canvas.pixel-hero__canvas");
    await expect(canvas).toBeVisible();
    expect((await canvas.boundingBox())?.height ?? 0).toBeGreaterThan(50);
    await expect(page.locator(".pixel-hero__toggle")).toBeHidden();
  });

  test("the pixel hero caption matches the theme (no script swap)", async ({ browser }) => {
    for (const [scheme, shown, hidden] of [
      ["light", "day", "night"],
      ["dark", "night", "day"],
    ] as const) {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator(`.pixel-hero__caption--${shown}`)).toBeVisible();
      await expect(page.locator(`.pixel-hero__caption--${hidden}`)).toBeHidden();
      await context.close();
    }
  });

  test("the pixel hero pause control works when motion is allowed", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.goto("/en/");
    const toggle = page.locator(".pixel-hero__toggle");
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await context.close();
  });

  test("reduced motion is honoured: no running CSS animations", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  const LINKEDIN = "https://www.linkedin.com/in/endersonvizcaino/";

  for (const [name, home, viewport] of [
    ["desktop 1440x900", "/", { width: 1440, height: 900 }],
    ["mobile 390x844", "/", { width: 390, height: 844 }],
    ["desktop 1440x900 (en)", "/en/", { width: 1440, height: 900 }],
    ["mobile 390x844 (en)", "/en/", { width: 390, height: 844 }],
  ] as const) {
    test(`the LinkedIn action is in the first viewport (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(home);
      const cta = page.locator(`.sign a.cta[href="${LINKEDIN}"]`);
      await expect(cta).toBeVisible();
      await expect(cta).toHaveAttribute("target", "_blank");
      await expect(cta).toHaveAttribute("rel", /noopener/);
      const box = await cta.boundingBox();
      expect(box, "CTA box").not.toBeNull();
      expect(
        (box?.y ?? 0) + (box?.height ?? 0),
        "CTA bottom inside the first viewport",
      ).toBeLessThanOrEqual(viewport.height);
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(viewport.width);
    });
  }

  test("the line has seven stations with tabular years in fixed columns (desktop)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const years = page.locator(".stations > li .st-year");
    await expect(years).toHaveCount(7);
    expect(await years.locator("time").allTextContents()).toEqual([
      "2017",
      "2019",
      "2019",
      "2020",
      "2021",
      "2024",
      "2025",
    ]);
    const tabular = await years.evaluateAll((els) =>
      els.map((e) => getComputedStyle(e).fontVariantNumeric),
    );
    for (const value of tabular) expect(value).toContain("tabular-nums");
    const xs = await years.evaluateAll((els) =>
      els.map((e) => Math.round(e.getBoundingClientRect().x)),
    );
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    const steps = xs.slice(1).map((x, i) => x - (xs[i] ?? 0));
    for (const step of steps) expect(step).toBe(190);
  });

  test("the products heading shows above the fold at 1440x900 (es and en)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of ["/", "/en/"]) {
      await page.goto(path);
      const box = await page.locator("#productos-title").boundingBox();
      expect(box, `${path} products heading box`).not.toBeNull();
      expect(box?.y ?? 9999, `${path} products heading top`).toBeLessThan(900);
    }
  });

  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    test(`station names keep 16 px apart and the sign has a connector (${viewport.width}x${viewport.height})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      for (const path of ["/", "/en/"]) {
        await page.goto(path);
        const boxes = await page
          .locator(".stations > li:not(:last-child) .st-name")
          .evaluateAll((els) =>
            els.map((e) => {
              const r = e.getBoundingClientRect();
              return { left: r.left, right: r.right };
            }),
          );
        expect(boxes).toHaveLength(6);
        for (let i = 1; i < boxes.length; i++) {
          const gap = (boxes[i]?.left ?? 0) - (boxes[i - 1]?.right ?? 0);
          expect(gap, `${path} gap before station name ${i + 1}`).toBeGreaterThanOrEqual(16);
        }
        const connector = await page.evaluate(() => {
          const sign = document.querySelector(".sign");
          const dot = document.querySelector(".stations > li:last-child .dot");
          if (!sign || !dot) return null;
          const after = getComputedStyle(sign, "::after");
          const s = sign.getBoundingClientRect();
          const d = dot.getBoundingClientRect();
          const stubX =
            s.left + 3 + Number.parseFloat(after.left) + Number.parseFloat(after.width) / 2;
          return {
            content: after.content,
            height: Number.parseFloat(after.height),
            reach: d.top - s.bottom,
            offset: Math.abs(stubX - (d.left + d.width / 2)),
          };
        });
        expect(connector, `${path} connector`).not.toBeNull();
        expect(connector?.content).not.toBe("none");
        expect(connector?.height ?? 0, "stub height").toBeGreaterThan(12);
        expect(connector?.reach ?? 99, "stub reaches the dot").toBeLessThan(connector?.height ?? 0);
        expect(connector?.offset ?? 99, "stub is centred on the dot").toBeLessThanOrEqual(2);
      }
    });
  }

  test("the line is vertical and reversed on mobile (Siigo first)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const names = await page.locator(".stations > li .st-name").evaluateAll((els) =>
      els
        .map((e) => ({ text: e.textContent?.trim() ?? "", y: e.getBoundingClientRect().y }))
        .sort((a, b) => a.y - b.y)
        .map((e) => e.text),
    );
    expect(names[0]).toBe("Siigo");
    expect(names.at(-1)).toBe("Freelance");
  });

  test("nav and footer targets are at least 44x44 on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.locator("[data-menu-toggle]").click();
    const targets = page.locator("header a:visible, header button:visible, footer a:visible");
    const boxes = await targets.evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        return {
          label: (e.textContent || e.getAttribute("aria-label") || "").trim(),
          w: r.width,
          h: r.height,
        };
      }),
    );
    expect(boxes.length).toBeGreaterThan(6);
    for (const { label, w, h } of boxes) {
      expect(w, `${label} width`).toBeGreaterThanOrEqual(43.5);
      expect(h, `${label} height`).toBeGreaterThanOrEqual(43.5);
    }
  });

  test("with motion allowed nothing animates forever and the pixel hero can be paused", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(1500);
    const infinite = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY)
        .map((a) => (a as CSSAnimation).animationName ?? a.id),
    );
    expect(infinite, "infinite CSS animations").toEqual([]);
    const toggle = page.locator(".pixel-hero__toggle");
    await expect(toggle).toBeVisible();
    const box = await toggle.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    await context.close();
  });

  test("every internal link resolves to a 200 without redirects (linkinator crawl)", async ({
    baseURL,
  }) => {
    const origin = baseURL ?? "";
    const result = await new LinkChecker().check({
      path: origin,
      recurse: true,
      checkFragments: true,
      redirects: "error",
      linksToSkip: [`^(?!${origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}).*`],
    });
    const broken = result.links
      .filter((l) => l.state === "BROKEN")
      .map((l) => `${l.status ?? "ERR"} ${l.url} (from ${l.parent ?? "-"})`);
    expect(broken).toEqual([]);
    expect(result.links.length).toBeGreaterThan(pages.length);
  });
});
