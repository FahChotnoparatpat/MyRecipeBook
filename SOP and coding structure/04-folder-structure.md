# 04 — Folder Structure

```
clip-and-cook.html        the whole app (published as the artifact); core logic in <script id="core">
package.json              dev scripts: check, test, serve (no runtime dependencies)
scripts/
  load-core.mjs           pulls <script id="core"> out of the HTML so Node can run it
  check-html.mjs          gate step: both page scripts parse, and no script loads from a non-allowlisted host
  serve.mjs               tiny local static server for running the page (npm run serve)
tests/
  core.test.mjs           tests for CCCore (Vitest)
  fixtures/               real-shaped data from earlier format versions
docs/
  STATUS.md               where things stand; rewritten every session
  ROADBLOCKS.md           real failures and their lessons
  SETUP.md                install, run, release, restore a backup
SOP and coding structure/ this SOP, tailored
CLAUDE.md                 the agent's guide (always loaded)
README.md                 what it is and how to use it
```

## Rules
- Pure logic goes in the core script and gets a test. Anything touching the DOM or `window.claude` stays in the app
  script.
- No generated files are committed (`node_modules/` is in `.gitignore`).
- Recipe data is **never** committed. It lives in the artifact's database, and backups stay on the owner's devices.
