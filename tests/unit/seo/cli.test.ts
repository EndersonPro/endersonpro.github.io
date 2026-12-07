import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { goodDist, page, removeDist, SITE, writeDist } from "./helpers.ts";

const CLI = fileURLToPath(new URL("../../../scripts/seo-check/cli.ts", import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), "seo-check-cwd-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

function run(...args: string[]) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8", cwd: scratch });
  return { stdout: r.stdout, stderr: r.stderr, code: r.status };
}

describe("seo-check CLI", () => {
  test("exits 0 and reports success on a good dist (site URL from the site info)", () => {
    const dir = writeDist(goodDist());
    try {
      const r = run(dir, "--env", "production");
      assert.equal(r.code, 0, r.stderr);
      assert.match(r.stdout, /seo:check passed/);
      assert.ok(r.stdout.includes(SITE));
    } finally {
      removeDist(dir);
    }
  });

  test("exits 1 with file-grouped findings on a bad dist", () => {
    const files = goodDist();
    files["index.html"] = page({ path: "/", noindex: true, alternates: [] });
    files["robots.txt"] = "User-agent: *\nDisallow: /\n";
    const dir = writeDist(files);
    try {
      const r = run(dir, "--site-url", SITE, "--env", "production");
      assert.equal(r.code, 1);
      assert.match(r.stderr, /index\.html/);
      assert.match(r.stderr, /ERROR \[noindex\]/);
      assert.match(r.stderr, /ERROR \[robots\] `Disallow: \/`/);
      assert.match(r.stderr, /seo:check FAILED/);
    } finally {
      removeDist(dir);
    }
  });

  test("exits 2 on usage errors", () => {
    assert.equal(run().code, 2);
    const missing = run("/definitely/not/here", "--site-url", SITE);
    assert.equal(missing.code, 2);
    assert.match(missing.stderr, /dist directory not found/);
    assert.equal(run(scratch, "--site-url", "not a url").code, 2);
    assert.equal(run(scratch, "--config", "./nope.ts").code, 2);
  });
});
