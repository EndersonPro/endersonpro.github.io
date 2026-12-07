/**
 * Release assertions ported from tests/portfolio-release.test.mjs (which rendered React
 * components) to the built HTML. Requires `pnpm build` first.
 *
 * One deliberate difference: the old test expected two Infinity screenshots, but the data
 * already listed four and that test failed on main before the migration; this one follows
 * the published data (four localized Infinity screenshots).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";

const DIST = resolve(import.meta.dirname, "../../dist");
const html = (path: string) => readFileSync(join(DIST, path, "index.html"), "utf8");
const prefix = (locale: string) => (locale === "es" ? "" : "en");

/** The `<li>` of the home product list whose `<h3>` is `name`. */
const homeCard = (markup: string, name: string) => {
  const list = markup.split('<ol class="products">')[1]?.split("</ol>")[0] ?? "";
  return list.split("</li>").find((card) => new RegExp(`>${name}</h3>`).test(card)) ?? "";
};

const shotsOf = (card: string) => {
  const gallery = card.split('class="product__shots">')[1] ?? "";
  return [...gallery.matchAll(/<img[^>]+>/g)].map(([tag]) => tag);
};

const srcOf = (tag: string) => tag.match(/src="([^"]+)"/)?.[1] ?? "";

for (const locale of ["es", "en"]) {
  describe(`home and projects (${locale})`, () => {
    const home = html(prefix(locale));
    const projects = html(join(prefix(locale), "projects"));

    test("Clari replaces Cuenta Fácil and links to the App Store", () => {
      const clari = homeCard(home, "Clari");
      assert.match(clari, /href="https:\/\/apps\.apple\.com\/app\/id6826743525"/);
      assert.match(clari, /status--live[^>]*>[^<]*App Store/);
      assert.match(clari, /src="[^"]*\/clari\.[^"]*\.webp"/);
      assert.match(projects, />Clari<\/h3>.*?href="https:\/\/apps\.apple\.com\/app\/id6826743525"/s);
      assert.doesNotMatch(home + projects, /Cuenta Fácil|TestFlight/);
    });

    test("Reins links to the iOS release and retains the Android beta", () => {
      const reins = homeCard(home, "Reins");
      assert.match(reins, /href="https:\/\/apps\.apple\.com\/app\/id6808745918"/);
      assert.match(reins, /status--live[^>]*>[^<]*App Store[^<]*Android/);
      assert.match(reins, /src="[^"]*\/reins\.[^"]*\.webp"/);
      assert.match(projects, />Reins<\/h3>.*?href="https:\/\/apps\.apple\.com\/app\/id6808745918"/s);
    });

    for (const [name, count, store] of [
      ["Clari", 4, "https://apps.apple.com/app/id6826743525"],
      ["Reins", 4, "https://apps.apple.com/app/id6808745918"],
      ["Infinity", 4, "https://apps.apple.com/app/id6802155816"],
      ["Pear Music", 2, "https://play.google.com/store/apps/details?id=dev.endersonvizc.pearmusic"],
    ] as const) {
      test(`${name} shows ${count} lazy screenshots and keeps its store link`, () => {
        const card = homeCard(home, name);
        assert.ok(card.includes(`href="${store}"`), name);
        const shots = shotsOf(card);
        assert.equal(shots.length, count, name);
        for (const shot of shots) {
          assert.ok(shot.includes(`alt="${name}: `), shot);
          assert.ok(shot.includes('loading="lazy"'), shot);
          assert.match(shot, /width="\d+" height="\d+"/);
        }
      });
    }

    test("Clari and Reins lead the product lists", () => {
      const expected = ["Clari", "Reins", "Infinity", "Pear Music"];
      for (const [markup, listClass] of [
        [home, "products"],
        [projects, "prows"],
      ]) {
        const list = markup.split(`<ol class="${listClass}">`)[1]?.split("</ol>")[0] ?? "";
        const names = [...list.matchAll(/<h3[^>]*>\s*([^<]+?)\s*<\/h3>/g)].map(([, n]) => n);
        assert.deepEqual(names, expected);
      }
    });

    test("the Reins guide links the iOS release twice and the Android beta opt-in", () => {
      const guide = html(join(prefix(locale), "reins"));
      assert.equal(guide.match(/href="https:\/\/apps\.apple\.com\/app\/id6808745918"/g)?.length, 2);
      assert.match(guide, /href="https:\/\/play\.google\.com\/apps\/testing\/dev\.endersonvizc\.reins"/);
      assert.doesNotMatch(guide, /TestFlight/i);
    });
  });
}

test("screenshots are localized: ES and EN galleries use different images", () => {
  for (const name of ["Clari", "Reins", "Infinity", "Pear Music"]) {
    const es = shotsOf(homeCard(html(""), name)).map(srcOf);
    const en = shotsOf(homeCard(html("en"), name)).map(srcOf);
    assert.equal(es.length, en.length, name);
    es.forEach((src, i) => assert.notEqual(src, en[i], `${name} shot ${i}`));
  }
});
