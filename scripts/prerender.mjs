/* ============================================================
   Build-time prerender for GitHub Pages.

   Renders every public route in the sitemap in headless Chrome and
   writes the fully rendered HTML, so crawlers get real page content,
   a unique title/description and a self-referencing canonical without
   needing JavaScript. Deep links also return HTTP 200 on GitHub Pages.

   Run after `vite build` (and after any route-shell script):
       node scripts/prerender.mjs

   Env:
     PRERENDER_LIMIT=5       render only the first N routes (debugging)
     PRERENDER_CONCURRENCY=3 parallel browser tabs
     CHROME_PATH=...         override the Chrome/Chromium executable
   ============================================================ */
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { dirname, extname, join } from "node:path";

/* ---- per-site settings ------------------------------------ */
const LAYOUT = "flat"; // "flat" -> /route serves /route.html (no trailing slash) | "dir" -> /route/ serves /route/index.html
const EXCLUDE = []; // route paths to skip (app-only pages, etc.)
/* ----------------------------------------------------------- */

const require = createRequire(import.meta.url);
function loadPuppeteer() {
  try {
    return require("puppeteer-core");
  } catch {
    const globalRoot = execSync("npm root -g", { encoding: "utf8", shell: true }).trim();
    return require(join(globalRoot, "puppeteer-core"));
  }
}
const puppeteer = loadPuppeteer();

function findBrowser() {
  const env = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (env && existsSync(env)) return env;
  const candidates =
    process.platform === "win32"
      ? [
          "C:/Program Files/Google/Chrome/Application/chrome.exe",
          "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
          "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
          "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
          ]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/opt/google/chrome/chrome",
          ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("No Chrome/Chromium found. Set CHROME_PATH.");
  return found;
}

const root = process.cwd();
const dist = join(root, "dist");
if (!existsSync(join(dist, "index.html"))) {
  throw new Error("dist/index.html is missing. Run the production build first.");
}
const sitemapFile = [join(dist, "sitemap.xml"), join(root, "public/sitemap.xml")].find((p) => existsSync(p));
if (!sitemapFile) throw new Error("No sitemap.xml found in dist/ or public/.");
const sitemapXml = readFileSync(sitemapFile, "utf8");
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const origin = new URL(locs[0]).origin;

const routes = [];
const seen = new Set();
for (const loc of locs) {
  let u;
  try {
    u = new URL(loc);
  } catch {
    continue;
  }
  const clean = decodeURIComponent(u.pathname).replace(/\/+$/, "") || "/";
  if (seen.has(clean)) continue;
  seen.add(clean);
  if (EXCLUDE.some((x) => (typeof x === "string" ? x.replace(/\/+$/, "") === clean : x.test(clean)))) continue;
  routes.push(clean);
}
const limit = Number(process.env.PRERENDER_LIMIT || 0);
const queue = limit > 0 ? routes.slice(0, limit) : routes;
const CONCURRENCY = Math.max(1, Number(process.env.PRERENDER_CONCURRENCY || 3));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

const server = createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (rel.includes("..")) {
      res.writeHead(400).end("bad path");
      return;
    }
    const tryFiles = [join(dist, rel), join(dist, rel + ".html"), join(dist, rel, "index.html")];
    let file = rel ? tryFiles.find((f) => existsSync(f) && statSync(f).isFile()) : join(dist, "index.html");
    if (!file) file = join(dist, "index.html"); // SPA fallback while rendering
    res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream" });
    createReadStream(file).pipe(res);
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
});

const listen = () => new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server.address().port)));
const port = await listen();
const base = `http://127.0.0.1:${port}`;

const outputFor = (route) =>
  route === "/"
    ? join(dist, "index.html")
    : LAYOUT === "flat"
      ? join(dist, `${route.slice(1)}.html`)
      : join(dist, route.slice(1), "index.html");
const canonicalFor = (route) => (route === "/" ? `${origin}/` : LAYOUT === "flat" ? `${origin}${route}` : `${origin}${route}/`);

const browser = await puppeteer.launch({
  executablePath: findBrowser(),
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--hide-scrollbars",
    "--mute-audio",
    "--no-first-run",
    "--disable-extensions",
    "--force-color-profile=srgb",
  ],
  protocolTimeout: 120000,
});

const done = [];
const failed = [];
let next = 0;

async function renderRoute(route, page) {
  const url = base + (route === "/" ? "/" : route);
  await page.goto(url, { waitUntil: "load", timeout: 60000 });
  // Wait for the app to paint real content into #root (or <main>).
  await page
    .waitForFunction(
      () => {
        const node = document.querySelector("#root") || document.querySelector("#app") || document.body;
        const text = (node.innerText || "").trim();
        return text.length > 120 && !/loading/i.test(document.title);
      },
      { timeout: 15000 }
    )
    .catch(() => {});
  // Trigger lazy/IntersectionObserver sections, then return to top.
  await page
    .evaluate(async () => {
      const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < Math.min(document.body.scrollHeight, 12000); y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    })
    .catch(() => {});
  await new Promise((r) => setTimeout(r, 120));

  const current = new URL(page.url());
  const currentPath = current.pathname.replace(/\/+$/, "") || "/";
  const expectedPath = route === "/" ? "/" : route;
  if (current.origin + currentPath !== base + expectedPath) {
    // Client-side redirect (e.g. auth guard) — never save a redirected page under this route.
    return { ok: false, reason: "client redirect to " + current.pathname };
  }

  const canonical = canonicalFor(route);
  const html = await page.evaluate((canon) => {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.setAttribute("href", canon);
    for (const sel of ['meta[property="og:url"]', 'meta[name="twitter:url"]']) {
      const meta = document.head.querySelector(sel);
      if (meta) meta.setAttribute("content", canon);
    }
    return "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
  }, canonical);

  const words = await page.evaluate(() => (document.body.innerText || "").trim().split(/\s+/).filter(Boolean).length);
  const title = await page.title();
  const out = outputFor(route);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html, "utf8");
  return { ok: true, words, title, bytes: html.length };
}

async function worker() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  // Speed: DOM content is what we capture, so skip images/media/fonts.
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const type = req.resourceType();
    if (type === "image" || type === "media" || type === "font") req.abort().catch(() => {});
    else req.continue().catch(() => {});
  });
  while (true) {
    const i = next++;
    if (i >= queue.length) break;
    const route = queue[i];
    try {
      const r = await renderRoute(route, page);
      if (r.ok) {
        done.push(route);
        if (process.env.PRERENDER_VERBOSE) console.log(`  ✓ ${route} (${r.words}w, ${r.bytes}b) ${r.title.slice(0, 60)}`);
      } else {
        failed.push(`${route} :: ${r.reason}`);
      }
    } catch (e) {
      failed.push(`${route} :: ${String(e.message || e).split("\n")[0].slice(0, 140)}`);
    }
  }
  await page.close();
}

console.log(`prerender: ${queue.length} routes (${LAYOUT}), origin ${origin}`);
const started = Date.now();
try {
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length || 1) }, worker));
} finally {
  await browser.close();
  server.close();
}
console.log(`prerender: ${done.length} rendered, ${failed.length} failed in ${((Date.now() - started) / 1000).toFixed(1)}s`);
if (failed.length) {
  console.log("failures:\n  " + failed.slice(0, 25).join("\n  "));
}
if (done.length === 0 && queue.length > 0) {
  process.exitCode = 1;
}
