// Adapted from product-sites packages/seo/src/check/run.ts @ be352828
// Changed: none in behavior; only the provenance header.
import { pageRules } from "./page-rules.ts";
import { siteRules } from "./site-rules.ts";
import type { CheckContext, Finding } from "./types.ts";

export const allRules = [...pageRules, ...siteRules];

export function runChecks(ctx: CheckContext): Finding[] {
  return allRules
    .flatMap((rule) => rule(ctx))
    .sort((a, b) => a.file.localeCompare(b.file) || a.rule.localeCompare(b.rule));
}

/** Human-readable report grouped by file. */
export function formatReport(findings: Finding[], ctx: CheckContext): string {
  const errors = findings.filter((f) => f.severity === "error");
  const warnings = findings.length - errors.length;
  const lines: string[] = [];
  let current = "";
  for (const f of findings) {
    if (f.file !== current) {
      current = f.file;
      lines.push(`\n${current}`);
    }
    lines.push(`  ${f.severity === "error" ? "ERROR" : "warn "} [${f.rule}] ${f.message}`);
  }
  const target = `${ctx.pages.length} pages, ${ctx.files.size} files, ${ctx.siteUrl}`;
  const summary =
    errors.length === 0
      ? `seo:check passed (${target}; ${warnings} warning${warnings === 1 ? "" : "s"})`
      : `seo:check FAILED: ${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"} (${target})`;
  return `${lines.join("\n")}${lines.length ? "\n\n" : ""}${summary}\n`;
}
