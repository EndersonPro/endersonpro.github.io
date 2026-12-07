/**
 * URL compatibility (S3): every URL the site served before the Astro migration keeps
 * answering 200 at the exact same path (legacy store-linked files byte-identical, plus
 * their extensionless variants), app routes answer 200 with a trailing slash (301 from the
 * slashless form), and unknown paths get a real 404. Runs against the built `dist/` served
 * with GitHub Pages semantics (scripts/serve-dist.ts). Requires `pnpm build` first.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { startServer } from "../../scripts/serve-dist.ts";
import legacy from "../fixtures/legacy-files.json" with { type: "json" };

const DIST = resolve(import.meta.dirname, "../../dist");
let server: Server;
let origin: string;

before(async () => {
  server = startServer(DIST, 0);
  await new Promise((done) => server.once("listening", done));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => new Promise((done) => server.close(done)));

const get = (path: string) => fetch(origin + path, { redirect: "manual" });

describe("legacy files are byte-identical at the same path", () => {
  for (const { path, sha256 } of legacy.files) {
    test(path, async () => {
      const bytes = await readFile(join(DIST, path));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256);
      const response = await get(path);
      assert.equal(response.status, 200);
      assert.equal(createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex"), sha256);
    });
  }
});

describe("legacy pages also answer without the .html extension", () => {
  for (const { path } of legacy.files.filter(({ path }) => path.endsWith(".html"))) {
    const bare = path.slice(0, -".html".length);
    test(bare, async () => {
      const response = await get(bare);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type") ?? "", /text\/html/);
      assert.equal(await response.text(), await readFile(join(DIST, path), "utf8"));
    });
  }
});

describe("app routes are real pages in both locales", () => {
  for (const route of ["/", "/projects/", "/about/", "/reins/"]) {
    for (const path of [route, route === "/" ? "/en/" : `/en${route}`]) {
      test(path, async () => {
        const response = await get(path);
        assert.equal(response.status, 200);
        assert.match(await response.text(), /<h1[\s>]/);
      });
    }
  }

  for (const path of ["/reins", "/about", "/projects", "/en"]) {
    test(`${path} redirects permanently to ${path}/`, async () => {
      const response = await get(path);
      assert.equal(response.status, 301);
      assert.equal(response.headers.get("location"), `${path}/`);
    });
  }
});

describe("crawler files", () => {
  for (const [path, type] of [
    ["/robots.txt", /text\/plain/],
    ["/sitemap.xml", /xml/],
    ["/sitemap-index.xml", /xml/],
    ["/app-ads.txt", /text\/plain/],
  ] as const) {
    test(path, async () => {
      const response = await get(path);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type") ?? "", type);
    });
  }
});

test("unknown paths get a real 404 page", async () => {
  const response = await get("/does-not-exist/");
  assert.equal(response.status, 404);
  const html = await response.text();
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.doesNotMatch(html, /\?redirect=/);
});
