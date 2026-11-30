# Clip & Cook — Agent Guide

The owner's personal recipe box. It imports recipes from cooking sites, Substack and reels; sorts them into courses,
cuisines, tags and cookbooks; remixes them into new recipes; and keeps a grocery list. It's one HTML file that runs as
a private claude.ai artifact, on desktop and phone.
Live at: https://claude.ai/artifact/RXaa7WjbjhQhMGeeSq4vFT · Code: https://github.com/FahChotnoparatpat/MyRecipeBook

The full playbook is in [`SOP and coding structure/`](SOP%20and%20coding%20structure/) (size: Small + data safety).
**At the start of every session, read [`docs/STATUS.md`](docs/STATUS.md).**

## Before building
- Scope: [`01-vision.md`](SOP%20and%20coding%20structure/01-vision.md). How we work:
  [`07-working-loop.md`](SOP%20and%20coding%20structure/07-working-loop.md).
- Touching stored data, backup/restore, or anything Claude or the web returns? Read
  [`06-domain-rules.md`](SOP%20and%20coding%20structure/06-domain-rules.md) first. It's **mandatory**.
- No spec yet? Do a short interview, then write a 5–15 line spec (doc 07).

## Stack
One HTML file with vanilla JS and CSS and no runtime dependencies, running on the claude.ai artifact runtime (`db`,
`sample`, `mcp` host browser, `assets`, `downloads`). Dev: Node.js LTS and Vitest. Details:
[`03`](SOP%20and%20coding%20structure/03-tech-stack-and-architecture.md).

## Commands
Node is installed at `C:\Program Files\nodejs`. A shell started before the install may need it added to `PATH`.
- `npm run check`: **the gate**. Both page scripts parse, script hosts are allowlisted, the app imports every
  `CCCore` helper it uses, and all tests pass.
- `npm test`: tests in watch mode.
- `npm run serve` (launch config `clip-and-cook`): http://localhost:4173 runs the page as claude.ai would. Add
  `?fake=1` for a fake in-memory runtime with seeded data (`window.__fake.failWrites = true` makes every write fail).
  Without `?fake=1` there's no runtime: nothing saves and the Claude features are off.
- The app script has no automated tests. Data paths (save/undo, backup, restore) get checked by hand against
  `?fake=1` before a release.

## Release and data
- **Release means** republishing the artifact (same URL) from the branch's `clip-and-cook.html`, then merging the
  branch into `main` and pushing. Every change goes on a branch first. **Release only on the owner's word.** A
  republish that adds a capability must pass the full `capabilities` set. Pipeline:
  [`12`](SOP%20and%20coding%20structure/12-tooling-and-release.md).
- **The owner's data lives in** the artifact's database (`recipes`, `meta/cookbooks`, `grocery`). It's erased if the
  artifact is deleted. Backups are JSON files the owner saves from the page. Recipe data never goes into git.

## Architecture — the load-bearing rules
1. Pure logic lives in `<script id="core">` (`window.CCCore`), and the tests load that exact script. No DOM and no
   `window.claude` in it.
2. Every read goes through `CCCore.normalize*`. Bad or newer records are skipped and logged, never deleted.
3. **Never risk the owner's data.** Every write carries `v`. Format changes need a new version, a migration, and a
   test from the old data. Restore never deletes. Failed writes roll back visibly.
4. Web, Claude and database text is never markup (`esc()` or `textContent`; `https://` links only).
5. **Minimal:** no new capability, network call or dependency without asking the owner.

## Working loop
Explore → slice on a branch → **test first (seen red)** → `npm run check` → **run it for real** → **fresh-context
review** → atomic Conventional Commit → STATUS. Details: docs 07–10.

## How the owner wants the agent to work
- Plain words. The owner isn't a programmer: explain terms the first time, and lead with what changed for them.
- Be blunt and show evidence for "it works". Name what wasn't verified.
- Commit and push feature branches freely. **Republishing the artifact or merging into `main` needs the owner's OK.**
- Never type passwords, codes, tokens or keys. GitHub sign-in is the owner's to do (`gh auth login`).

## Do NOT
- Host it outside claude.ai. It would load, but nothing would save and Claude wouldn't work.
- Use `confirm()`, `alert()` or `prompt()` (the viewer blocks them), or `<a download>` (use the `downloads`
  capability).
- Commit recipe data or backups to the repo. It's public.
