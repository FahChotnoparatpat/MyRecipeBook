// Loads <script id="core"> from clip-and-cook.html and runs it in an isolated context, returning CCCore.
// The tests use the exact script the page ships: there is no second copy of the logic.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HTML_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "clip-and-cook.html");

export function extractScripts(html = fs.readFileSync(HTML_PATH, "utf8")) {
  const core = html.match(/<script id="core">([\s\S]*?)<\/script>/);
  const app = html.match(/<script>\s*\(\(\) => \{([\s\S]*)<\/script>/);
  return { core: core && core[1], app: app && "(() => {" + app[1] };
}

export function loadCore() {
  const { core } = extractScripts();
  if (!core) throw new Error('No <script id="core"> found in clip-and-cook.html');
  const ctx = vm.createContext({ URL, Date, Math, JSON, Number, String, Array, Object, Set, Map, RegExp, console });
  vm.runInContext(core, ctx, { filename: "clip-and-cook.html#core" });
  return ctx.CCCore;
}
