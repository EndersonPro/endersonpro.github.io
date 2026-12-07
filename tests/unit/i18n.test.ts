import assert from "node:assert/strict";
import { describe, test } from "node:test";
import en from "../../messages/en.json" with { type: "json" };
import es from "../../messages/es.json" with { type: "json" };
import {
  alternates,
  createT,
  localeOfPath,
  localizedPath,
  richHtml,
  stripLocale,
} from "../../src/i18n/index.ts";

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort();

describe("messages", () => {
  test("ES and EN have the same keys", () => {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(es).sort());
  });

  test("every message has the same {placeholders} in both locales and no empty value", () => {
    for (const [key, value] of Object.entries(es)) {
      if (key === "$schema") continue;
      const other = (en as Record<string, string>)[key] ?? "";
      assert.ok(value.trim() && other.trim(), `${key} is empty`);
      assert.deepEqual(placeholders(other), placeholders(value), key);
    }
  });
});

describe("createT", () => {
  test("translates per locale and interpolates params", () => {
    assert.equal(createT("es")("nav_projects"), "Proyectos");
    assert.equal(createT("en")("nav_projects"), "Projects");
    assert.equal(createT("en")("footer_copy", { year: 2026 }), "© 2026 Enderson Vizcaino");
  });

  test("leaves unknown placeholders untouched", () => {
    assert.equal(createT("es")("footer_copy"), "© {year} Enderson Vizcaino");
  });
});

describe("locale paths", () => {
  test("Spanish is unprefixed, English lives under /en/", () => {
    assert.equal(localizedPath("/reins/", "es"), "/reins/");
    assert.equal(localizedPath("/reins/", "en"), "/en/reins/");
    assert.equal(localizedPath("/", "en"), "/en/");
  });

  test("locale detection and stripping round-trip", () => {
    assert.equal(localeOfPath("/en/about/"), "en");
    assert.equal(localeOfPath("/about/"), "es");
    assert.equal(localeOfPath("/english/"), "es");
    assert.equal(stripLocale("/en/about/"), "/about/");
    assert.equal(stripLocale("/en/"), "/");
    assert.equal(stripLocale("/about/"), "/about/");
  });

  test("alternates list every locale's URL in locale order", () => {
    assert.deepEqual(alternates("/projects/"), [
      { locale: "es", path: "/projects/" },
      { locale: "en", path: "/en/projects/" },
    ]);
  });
});

describe("richHtml", () => {
  test("renders bold, italic and code spans", () => {
    assert.equal(richHtml("a **b** _c_ `d`"), "a <b>b</b> <i>c</i> <code>d</code>");
  });

  test("escapes HTML everywhere, including inside spans", () => {
    assert.equal(
      richHtml('<script>x</script> **<i>** `a<b` "q"'),
      "&lt;script&gt;x&lt;/script&gt; <b>&lt;i&gt;</b> <code>a&lt;b</code> &quot;q&quot;",
    );
  });
});
