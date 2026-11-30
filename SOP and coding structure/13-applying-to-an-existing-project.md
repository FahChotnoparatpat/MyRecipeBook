# 13 — Applying this SOP to an existing project

For bringing a project that already exists up to this standard. Keep what it already decided; add what's missing;
where its own rules conflict with this SOP, **each conflict is a question for the owner**, not a silent overwrite. The
project keeps its own SOP, tailored and specific; this template is the source, not a replacement.

## 1. Get the true latest (before trusting anything)
- `git fetch`, then `git status -sb`, `git log --oneline HEAD..origin/main` (what GitHub has that this copy doesn't)
  and `git log --oneline origin/main..HEAD` (what this copy has that GitHub doesn't). A ref nobody fetched lies:
  "behind by 1" can really be 5.
- Spot other machines: commit authors and dates, the clone date, a newer `origin` than any local work.
- **Another machine holds unpushed work** (the owner says so, or the history suggests it): it pushes first; then
  `git pull --ff-only` here. Never force; diverged histories → stop and ask.
- Until this copy is current you may audit (label it **provisional**), never implement.

## 2. Audit without writing files
Read `CLAUDE.md`, `README`, `docs/STATUS.md`, `CHANGELOG`, the SOP folder, ADRs, the scripts, the test setup, CI, how
it runs and releases, where the user's data lives, how secrets are handled. Check the docs **against the code**: the
files they name, the features they describe, the libraries they say are used. Run only checks that don't write (e.g.
`tsc -p <config> --noEmit`, the linter, `prettier --check`); skip test runners and builds that write caches, or run
them in a throwaway worktree.

## 3. Score it (each row: OK / partial / missing / N/A for this size)
| Area | Standard (doc) |
|---|---|
| Docs true to the code | CLAUDE.md, README, STATUS describe what exists today (10) |
| Vision and domain doc | 01 filled; the critical area written down with its pitfalls (06) |
| Gate | One command: typecheck + lint + format + tests (09) |
| Tests | A runner; the core logic covered; red-first habit (08) |
| Running it for real | A way to run it as the user does + a user-check list (08) |
| Reviews | Correctness (+ design-diff for UI) per slice (09) |
| Data safety | Validated reads, crash-safe writes, versioned formats with tests, backups (11) |
| Secrets | Server-side or OS-held, least privilege, never in git (11) |
| CI | The same gate on every push (09) |
| Branch & release flow | A branch per change; test builds that don't replace the owner's copy; release on their word (07, 12) |
| Machines | Nothing unpushed elsewhere; project knowledge in the repo (10) |
| Records | STATUS with a next action, ROADBLOCKS, ADRs (10) |

## 4. Propose
A short report in plain words: what's good; the gaps **ordered by risk** (data loss first, then docs that would
mislead the next session, then the gate, then the rest); bugs the audit found, as findings with evidence (they become
the first slices); the conflicts with this SOP, as questions with a recommended answer; anything that costs something
(Actions minutes on a private repo, a new dev dependency).

## 5. Implement on a branch, in small commits
1. **Docs that are true:** `CLAUDE.md` and `docs/STATUS.md` from this template's versions, filled with the project's
   facts (a real snapshot and a next action); `docs/ROADBLOCKS.md` with failures found in history. Move knowledge
   from agent memory or other machines into the repo.
2. **The SOP:** copy the template's method docs in, tailored to the project; keep its vision, domain doc and ADRs.
   Where the project's existing rules differ, apply the owner's answers from step 4.
3. **The gate:** `format:check` and `check` scripts; formatting debt → one formatter-only commit, after the sync.
4. **CI** from `.github/workflows/ci.yml`; a test runner if missing (a dev dependency: verify it exists, ask first).
5. **Running it:** launch configs where they apply; a test-build location that never replaces the owner's copy; the
   user-check list in STATUS.
6. Then the first real slice: usually the riskiest bug the audit found, test first.

## 6. Prove it
Run the gate (paste the summary), run the thing, show it working, then the normal release flow (doc 07).

## Don't
- Rewrite the vision or reverse an ADR without the owner.
- Add tooling the size doesn't need (doc 07, "How much of this, by size").
- Replace the project's domain doc (audio timing, money rules) with generic text, or flatten its specifics.
