/**
 * Static server for `dist/` that reproduces the GitHub Pages behaviours this site relies on:
 * - `/dir` → 301 to `/dir/` when `dir/index.html` exists;
 * - `/dir/` → `dir/index.html`;
 * - `/page` → `page.html` with 200 when that file exists (extension resolution, used by
 *   store-linked legal URLs such as `/privacy/infinity`);
 * - anything else → `404.html` with status 404.
 *
 * Usage: node scripts/serve-dist.ts [dir=dist] [port=4321]
 */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

const isFile = async (path: string) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

/** Resolve a URL pathname against the root, or describe a redirect. Pure except for fs checks. */
export const resolveRequest = async (
  root: string,
  pathname: string,
): Promise<{ status: 200 | 404; file: string } | { status: 301; location: string }> => {
  const decoded = decodeURIComponent(pathname);
  const target = normalize(join(root, decoded));
  if (!target.startsWith(root)) return { status: 404, file: join(root, "404.html") };

  if (decoded.endsWith("/")) {
    const index = join(target, "index.html");
    if (await isFile(index)) return { status: 200, file: index };
  } else if (await isFile(target)) {
    return { status: 200, file: target };
  } else if (await isFile(join(target, "index.html"))) {
    return { status: 301, location: `${decoded}/` };
  } else if (!extname(decoded) && (await isFile(`${target}.html`))) {
    return { status: 200, file: `${target}.html` };
  }
  return { status: 404, file: join(root, "404.html") };
};

export const startServer = (root: string, port: number) =>
  createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    const result = await resolveRequest(root, url.pathname);
    if (result.status === 301) {
      response.writeHead(301, { location: result.location + url.search });
      response.end();
      return;
    }
    if (!(await isFile(result.file))) {
      response.writeHead(result.status, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(result.status, {
      "content-type": TYPES[extname(result.file)] ?? "application/octet-stream",
    });
    createReadStream(result.file).pipe(response);
  }).listen(port, "127.0.0.1");

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? "dist");
  const port = Number(process.argv[3] ?? 4321);
  startServer(root, port);
  console.log(`Serving ${root} at http://127.0.0.1:${port}/ (GitHub Pages semantics)`);
}
