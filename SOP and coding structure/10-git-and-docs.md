# 10 — Git & Docs

Lightweight but disciplined: cheap for one person to keep, and legible to an agent resuming cold.

## Branches
- `main` is what the user runs (or always releasable). Never commit work in progress to it.
- **One branch per slice** (`feat/…`, `fix/…`, `docs/…`, `test/…`), cut from an up-to-date `main`. Where the host
  builds branches (preview URLs), use them; for desktop apps, build a branch into a separate test folder so it never
  replaces the user's copy.
- **Fast-forward merges** (doc 07, "Releasing"). Delete merged branches, local and remote, at milestones.
- **Worktrees:** keep the main folder on `main`; build in `.claude/worktrees/<name>`; `git worktree list` at session
  start; a different dev-server port per checkout.

## Commits
- **Conventional Commits:** `feat(scope): …`, `fix(…)`, `test(…)`, `docs: …`, `refactor`, `perf`, `chore`; `!` for a
  breaking change.
- **Atomic:** one logical change that builds and passes on its own. The body says **why**, and lists what a review
  fixed. Mark the user's decisions ("(owner)"). A formatter-only change is its own commit.
- Never `--no-verify`; never force-push a shared branch; never a bare `git stash` in a shared checkout (use a WIP
  commit).

## Two machines
GitHub is the single source of truth. **Push before leaving a machine; `git fetch` and pull before working.** If
another machine is ahead with unpushed work, it pushes first; then `git pull --ff-only`. Never force; diverged
histories → stop and ask. Knowledge a future session needs goes in the repo (STATUS, docs), not in one machine's
agent memory. A ref nobody fetched lies: always fetch before trusting "ahead/behind".

## The docs set
| File | Role | Rule |
|---|---|---|
| `CLAUDE.md` | always loaded | Lean and **true**: what it is, commands, what "release" means, where user data lives, load-bearing rules, do-nots. If removing a line wouldn't cause a mistake, cut it. |
| `docs/STATUS.md` | where things stand | **Rewritten, not appended**, every session; ≤ ~150 lines. Move long history to `docs/STATUS-history.md` rather than deleting it. |
| `docs/ROADBLOCKS.md` | real failures | Newest on top: symptom → root cause (evidence) → fix/lesson → cost. Only things that really bit. |
| `docs/adr/NNNN-*.md` | hard-to-reverse decisions | Proposed → Accepted (with the user's words) → Superseded by a new ADR; never edited after acceptance except dead links. |
| `SOP and coding structure/` | this SOP, tailored | The project owns its copy; keep it specific to the project. |
| `docs/<how-to>.md` | recipes | Repeatable procedures (adding content, restoring a backup, cutting a release). |
| `docs/SETUP.md` | install, run, release, recover | Steps a person follows, kept true. |
| `CHANGELOG.md` | optional | One line per user-facing release, newest on top, if kept at all. |

## STATUS.md (template: `docs/STATUS.md`)
A cold session must be able to start after reading only `CLAUDE.md` + `STATUS.md`:
- **Now:** what the user has, what's on branches, what's unverified (user checks pending, with steps).
- **Next action:** concrete, with the branch to use, or "no active work".
- **Decisions** the user made, dated, quoted where the wording matters. **On hold.** **Do NOT.** **Key pointers.**
- Differences from the design kept on purpose ("tell the owner if asked") belong here too, until the design catches up.

## ADRs (template: `docs/adr/0000-template.md`)
For storage, formats, sync models, backends, platforms, release targets, auth, paid services. Write it **Proposed**
with the options, the limits checked (with sources) and the open decisions; mark it **Accepted** with the user's
answers. Supersede, don't rewrite.

## Line endings
`.gitattributes` with `* text=auto eol=lf` (and binaries marked). Without it, Windows checkouts get CRLF: phantom
whole-file diffs and broken Linux builds.

## Milestone cleanup
- Make docs match the code: no files, scripts, libraries or features described that don't exist.
- Remove stale claims (things since built, dropped or replaced). Keep the project's specifics; move bulky history to
  a history file instead of deleting it.
- Delete merged branches; prune worktrees; move lasting knowledge from agent memory into the repo.
