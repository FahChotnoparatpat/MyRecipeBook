// Gate step: both page scripts must parse, and external scripts may load only from the artifact CSP allowlist.
import fs from "node:fs";
import vm from "node:vm";
import { HTML_PATH, extractScripts } from "./load-core.mjs";

const html = fs.readFileSync(HTML_PATH, "utf8");
const { core, app } = extractScripts(html);
let failed = 0;
const fail = msg => { console.error("✗ " + msg); failed++; };
for (const [name, src] of [["core", core], ["app", app]]) {
  if (!src) { fail(`${name} script not found`); continue; }
  try { new vm.Script(src, { filename: `clip-and-cook.html#${name}` }); console.log(`✓ ${name} script parses`); }
  catch (e) { fail(`${name} script does not parse: ${e.message}`); }
}
const ALLOWED = ["https://cdnjs.cloudflare.com/", "https://cdn.jsdelivr.net/npm/", "https://unpkg.com/", "https://cdn.tailwindcss.com/", "https://code.jquery.com/"];
const srcs = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m => m[1]);
const bad = srcs.filter(s => !ALLOWED.some(a => s.startsWith(a)));
bad.length ? bad.forEach(s => fail("script from a blocked host: " + s)) : console.log(`✓ script hosts allowed (${srcs.length} external)`);
if (/\b(?:window\.)?(?:confirm|alert|prompt)\(/.test(app || "")) fail("app uses confirm()/alert()/prompt(), which the viewer blocks");
else console.log("✓ no confirm/alert/prompt");
process.exit(failed ? 1 : 0);
