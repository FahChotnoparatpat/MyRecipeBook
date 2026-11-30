# Roadblocks

Real failures and their lessons, newest first. Each entry: symptom → root cause (evidence) → fix/lesson → cost.

## 2026-11-30 — The gate was green, but the app couldn't load its recipes
- **Symptom:** against the fake runtime the grid stayed empty. The console showed
  `ReferenceError: safeNormalize is not defined` inside the recipes snapshot handler.
- **Cause:** new `CCCore` helpers were exported but not added to the app's `const { … } = window.CCCore;` line.
  Parsing both scripts can't see that, and the tests only load the core script.
- **Fix/lesson:** `check-html.mjs` now fails when the app uses an exported helper it doesn't import (seen red, then
  green). Run the page against `?fake=1` before calling data work done; "tests pass" was not "it works".
- **Cost:** none to the owner. It was caught before release.

## 2026-11-30 — The local page rendered at desktop width on a phone-size screen
- **Cause:** claude.ai wraps the published page in a skeleton with the viewport meta. The raw file served locally had
  none, so phones fell back to a 980 px layout.
- **Fix:** `serve.mjs` adds the same skeleton.

## 2026-11-30 — GitHub sign-in looked done but wasn't
- **Symptom:** the owner said "signed in", but `gh auth status` still said not logged in.
- **Cause:** `gh auth login --web` waits in the terminal at two prompts: a Y/n question, then "Press Enter to open
  the browser". Signing in on github.com alone doesn't complete it. The terminal tab showed it still waiting.
- **Lesson:** after starting an interactive sign-in, read the terminal before asking the owner whether it's done, and
  tell them about each prompt they'll meet.
- **Cost:** two extra round trips.

## 2026-11-30 — No git, gh or Node on the machine
- **Symptom:** `git`, `gh` and `node` were not found.
- **Fix:** installed Git, GitHub CLI and Node.js LTS with `winget`, with the owner's OK. The Git and Node installers
  ask for admin approval. Shells that were already open don't see the new `PATH`, so refresh it or use full paths.
