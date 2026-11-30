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
// Every CCCore helper the app uses must be imported by its `const { … } = window.CCCore;` line
// (a missing one only fails at run time, on claude.ai, when that code path runs).
try {
  const { loadCore } = await import("./load-core.mjs");
  const exported = Object.keys(loadCore());
  const m = (app || "").match(/const \{([^}]*)\} = window\.CCCore;/);
  if (!m) fail("app script has no `const { … } = window.CCCore;` import line");
  else {
    const imported = new Set(m[1].split(",").map(s => s.trim()).filter(Boolean));
    const rest = app.replace(m[0], "");
    const missing = exported.filter(k => !imported.has(k) && new RegExp(`(?<![\\w.$])${k}\\b(?!\\s*:)`).test(rest)
      && !new RegExp(`(?:function|const|let|var)\\s+${k}\\b`).test(rest));
    missing.length ? fail("app uses CCCore helpers it doesn't import: " + missing.join(", ")) : console.log(`✓ app imports every CCCore helper it uses`);
  }
} catch (e) { fail("couldn't check CCCore imports: " + e.message); }
process.exit(failed ? 1 : 0);
