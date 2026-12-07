import assert from "node:assert/strict";
import { test } from "node:test";
import { splitComment, startsCommand } from "../../../src/components/code-block/split-comment.ts";
import {
  modeFromSearch,
  nextModeForKey,
  searchForMode,
} from "../../../src/components/reins/network-mode.ts";

test("modeFromSearch defaults to tailscale and reads ?network=wifi", () => {
  assert.equal(modeFromSearch(""), "tailscale");
  assert.equal(modeFromSearch("?network=other"), "tailscale");
  assert.equal(modeFromSearch("?network=wifi"), "wifi");
});

test("searchForMode drops the default and keeps other params", () => {
  assert.equal(searchForMode("?network=wifi", "tailscale"), "");
  assert.equal(searchForMode("", "wifi"), "?network=wifi");
  assert.equal(searchForMode("?a=1&network=wifi", "tailscale"), "?a=1");
});

test("nextModeForKey wraps and supports Home/End", () => {
  assert.equal(nextModeForKey("tailscale", "ArrowRight"), "wifi");
  assert.equal(nextModeForKey("wifi", "ArrowLeft"), "tailscale");
  assert.equal(nextModeForKey("tailscale", "Home"), "wifi");
  assert.equal(nextModeForKey("wifi", "End"), "tailscale");
  assert.equal(nextModeForKey("wifi", "Enter"), undefined);
});

test("splitComment separates trailing and full-line comments", () => {
  assert.deepEqual(splitComment("ls"), [{ text: "ls", kind: "code" }]);
  assert.deepEqual(splitComment("# hi"), [{ text: "# hi", kind: "comment" }]);
  assert.deepEqual(splitComment("ls # x"), [
    { text: "ls ", kind: "code" },
    { text: "# x", kind: "comment" },
  ]);
});

test("startsCommand skips blanks, comments, continuations and plain blocks", () => {
  const lines = ["a \\", "  b", "", "# c", "d"];
  assert.deepEqual(
    lines.map((_, i) => startsCommand(lines, i, false)),
    [true, false, false, false, true],
  );
  assert.equal(startsCommand(lines, 0, true), false);
});
