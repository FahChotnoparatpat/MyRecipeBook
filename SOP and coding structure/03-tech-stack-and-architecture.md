# 03 — Tech Stack & Architecture

## Stack
- **One HTML file**, `clip-and-cook.html`: hand-written HTML, CSS and vanilla JavaScript. No framework, no build step,
  no runtime dependencies. Fonts come from Google Fonts with system fallbacks.
- **Runs as a claude.ai artifact.** It uses the artifact runtime through `window.claude.use(name)`:
  | Capability | Used for |
  |---|---|
  | `db` | Recipes (`recipes/<id>`), the cookbook list (`meta/cookbooks`), and grocery items (`grocery/<id>`). Rules: everyone admitted reads; only the owner writes. |
  | `sample` (with images) | Claude extracts recipes from page text or screenshots, suggests categories, and writes remixes. |
  | `mcp` → `host:claude_browser` (`preview_start`, `get_page_text`) | Link import: opens the URL in the Claude desktop app's browser and reads the text. Desktop app only. |
  | `assets` | Recipe photos. |
  | `downloads` | Saving a backup file. |
- **Dev tooling:** Node.js (LTS) and Vitest, dev-only. `npm run check` is the gate (doc 09).

## Architecture
- **Two scripts in the page:**
  1. `<script id="core">`: **pure logic only** (no DOM, no `window.claude`), exposed as `window.CCCore`. This covers
     normalizing records, scaling quantities, parsing ingredient text, and building and reading backups. The tests
     load this exact script text, so there's no second copy of the logic.
  2. The app script: state, rendering, event handlers, and every call to the runtime.
- **State** lives in one object `S`. The database's live snapshots (`onSnapshot`) are the source of truth. Local edits
  are optimistic: they show at once, and **roll back** with a plain message if the write fails (doc 11 §4).

## The load-bearing rules
1. **All stored data goes through `CCCore.normalize*` on read.** A record that fails validation, or comes from a
   newer format, is skipped and logged, never deleted (doc 06).
2. **Every write carries `v` (the format version).** A format change means a new version, plus a migration in
   `CCCore`, plus a test that loads the previous version's data.
3. **Text from the web, from Claude, or from the database is never markup.** Use `textContent` or `esc()`. Links only
   if they start with `https://`; images only from `/_blob/` or `https://`.
4. **Minimal:** no new capability, network call or dependency without the owner's OK.
