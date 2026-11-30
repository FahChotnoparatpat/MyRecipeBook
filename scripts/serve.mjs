// Tiny static server for running the page locally: http://localhost:4173/clip-and-cook.html
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css" };
const port = Number(process.env.PORT) || 4173;
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(root, p === "/" ? "clip-and-cook.html" : p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("Not found"); }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  if (path.basename(file) === "clip-and-cook.html") {
    const fake = new URL(req.url, "http://x").searchParams.get("fake") === "1"
      ? '<script src="/scripts/fake-claude.js"></script>' : "";
    // claude.ai wraps the published page in this skeleton (charset, phone viewport, small reset); do the same locally.
    return res.end('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
      '<style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>' +
      "</head><body>" + fake + fs.readFileSync(file, "utf8") + "</body></html>");
  }
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`Serving on http://localhost:${port}/`));
