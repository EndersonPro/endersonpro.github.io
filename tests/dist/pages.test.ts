/**
 * Projects and about pages in «La línea»: the full route index and the detailed route, read
 * from the built HTML. Requires `pnpm build:production` first.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, test } from "node:test";

const DIST = resolve(import.meta.dirname, "../../dist");
const html = (path: string) => readFileSync(join(DIST, path, "index.html"), "utf8");
const prefix = (locale: string) => (locale === "es" ? "" : "en");

const LINKEDIN = "https://www.linkedin.com/in/endersonvizcaino/";
const GITHUB = "https://github.com/EndersonPro";

/** The `<li class="pj-stop">` blocks of the list whose opening tag contains `marker`. */
const stopsOf = (markup: string, marker: string) => {
  const list = markup.split(marker)[1]?.split("</ol>")[0] ?? "";
  return list.split(/(?=<li class="pj-stop")/).filter((chunk) => chunk.startsWith("<li"));
};

const nameOf = (stop: string) => stop.match(/<h3[^>]*>\s*([^<]+?)\s*<\/h3>/)?.[1];
const hrefsOf = (stop: string) => [...stop.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href);

for (const locale of ["es", "en"]) {
  describe(`projects index (${locale})`, () => {
    const page = html(join(prefix(locale), "projects"));

    test("one h1 and no tracked-caps eyebrow above it", () => {
      assert.equal(page.match(/<h1[\s>]/g)?.length, 1);
      assert.doesNotMatch(page, /class="eyebrow"/);
    });

    test("the four own products come first, in order, with their real links", () => {
      const stops = stopsOf(page, '<ol class="prows">');
      assert.deepEqual(stops.map(nameOf), ["Clari", "Reins", "Infinity", "Pear Music"]);
      const [clari, reins, infinity, pear] = stops.map(hrefsOf);
      assert.deepEqual(clari, ["https://clari.endersonvizc.dev", "https://apps.apple.com/app/id6826743525"]);
      const site = locale === "es" ? "https://reins.endersonvizc.dev/es/" : "https://reins.endersonvizc.dev/";
      assert.deepEqual(reins, [
        site,
        `${site}guide/`,
        "https://apps.apple.com/app/id6808745918",
        `${site}guide/#installation-app`,
      ]);
      assert.deepEqual(infinity, [
        "https://apps.apple.com/app/id6802155816",
        "https://play.google.com/store/apps/details?id=dev.endersonvizc.infinity",
      ]);
      assert.deepEqual(pear, ["https://play.google.com/store/apps/details?id=dev.endersonvizc.pearmusic"]);
      assert.doesNotMatch(page, /href="(\/en)?\/reins\//);
    });

    test("the three open-source tools link their repositories", () => {
      const stops = stopsOf(page, '<ol class="pj-tools">');
      assert.deepEqual(stops.map(nameOf), ["perfscope", "flutree", "codex-imagegen-cli"]);
      assert.deepEqual(stops.map(hrefsOf), [
        ["https://github.com/EndersonPro/perfscope"],
        ["https://github.com/EndersonPro/flutree"],
        [GITHUB],
      ]);
    });

    test("the four client projects link their store listings or sites", () => {
      const stops = stopsOf(page, '<ol class="pj-client">');
      assert.deepEqual(stops.map(nameOf), ["Melonn Drivers", "Melonn Ops", "EstarBien Uninorte", "Solutoday"]);
      assert.deepEqual(stops.map(hrefsOf), [
        ["https://play.google.com/store/apps/details?id=com.melonn.drivers"],
        ["https://melonn.com/"],
        ["https://play.google.com/store/apps/details?id=co.edu.uninorte.estarbien.dev"],
        ["https://solutoday.com/"],
      ]);
    });

    test("every external link opens safely", () => {
      const main = page.split('<main')[1]?.split("</main>")[0] ?? "";
      for (const [tag] of main.matchAll(/<a [^>]*href="https?:[^>]*>/g)) {
        assert.match(tag, /target="_blank"/, tag);
        assert.match(tag, /rel="noopener noreferrer"/, tag);
      }
    });
  });

  describe(`about route (${locale})`, () => {
    const page = html(join(prefix(locale), "about"));

    test("one h1 and no tracked-caps eyebrow above it", () => {
      assert.equal(page.match(/<h1[\s>]/g)?.length, 1);
      assert.doesNotMatch(page, /class="eyebrow"/);
    });

    test("all seven roles are stations in chronological order with their years", () => {
      const list = page.split('<ol class="ab-route">')[1]?.split("</ol>")[0] ?? "";
      const stops = list.split(/(?=<li class="ab-stop)/).filter((chunk) => chunk.startsWith("<li"));
      assert.equal(stops.length, 7);
      const names = stops.map((stop) => stop.match(/<h3[^>]*>\s*([^<]+?)\s*<\/h3>/)?.[1]);
      assert.deepEqual(names, ["Freelance", "JQAgencia", "SuperPesos", "Condor Labs", "Melonn SAS", "Melonn SAS", "Siigo SAS"]);
      const years = stops.map((stop) => stop.match(/<time[^>]*datetime="(\d{4})-[^"]*"[^>]*>\s*(\d{4})\s*<\/time>/)?.slice(1));
      assert.deepEqual(years, [
        ["2017", "2017"],
        ["2019", "2019"],
        ["2019", "2019"],
        ["2020", "2020"],
        ["2021", "2021"],
        ["2024", "2024"],
        ["2025", "2025"],
      ]);
      const roles = stops.map((stop) => stop.match(/class="ab-role">([^<]+)</)?.[1]);
      assert.deepEqual(roles, [
        "Fullstack Developer",
        "Fullstack Developer",
        "Backend Developer Jr",
        "Software Engineer",
        "Cloud Engineer",
        "Mobile Dev Lead",
        "Flutter Developer Sr",
      ]);
      assert.match(stops[6] ?? "", locale === "es" ? /Actualidad/ : /Present/);
      assert.match(stops[6] ?? "", locale === "es" ? /Estás aquí/ : /You are here/);
    });

    test("education and the AWS certification are depot signs", () => {
      const depot = page.split('class="ab-depot"')[1] ?? "";
      assert.match(depot, locale === "es" ? /Ingeniero de Sistemas/ : /Systems Engineer/);
      assert.match(depot, /Universidad Del Magdalena/);
      assert.match(depot, /AWS Developer Associate/);
      assert.match(depot, /Amazon Web Services/);
    });

    test("LinkedIn is the primary action and GitHub the secondary one", () => {
      const main = page.split("<main")[1] ?? "";
      assert.match(main, new RegExp(`<a class="cta" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">`));
      assert.ok(main.indexOf(LINKEDIN) < main.indexOf(GITHUB), "LinkedIn comes first");
      assert.match(main, new RegExp(`<a class="chip" href="${GITHUB}"`));
    });

    test("the profile photo is the eager high-priority image on the terminus sign", () => {
      const img = page.match(/<img[^>]+profile[^>]*>/)?.[0] ?? "";
      assert.match(img, /fetchpriority="high"/);
      assert.match(img, /loading="eager"/);
      assert.match(img, /width="\d+" height="\d+"/);
    });

    test("the stack legend lists every skill group", () => {
      for (const item of ["Flutter, Dart, React Native", "React, TypeScript, Angular, Vue", "Node.js, Go, C#, PHP", "AWS, Docker, CI/CD", "MongoDB, PostgreSQL, Firebase"]) {
        assert.ok(page.includes(item), item);
      }
    });
  });
}
