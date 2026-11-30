# Roadblocks

Real failures and their lessons, newest first. Each entry: symptom → root cause (evidence) → fix/lesson → cost.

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
