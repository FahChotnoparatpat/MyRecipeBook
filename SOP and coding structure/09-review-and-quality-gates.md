# 09 — Review Agents & Quality Gates

Solo means the machine has to say no, not willpower: one gate command, CI running it, and reviewers who didn't write
the code. The agent that wrote the code rationalizes its own shortcuts; a fresh-context reviewer doesn't. In the
project this SOP came from, reviewers found real bugs in almost every slice after all tests were green.

## 1. The gate
- **One command** (`npm run check` or the project's equivalent): typecheck (every config) + lint (zero warnings) +
  format check + tests. Green before every commit and every release.
- **CI** (`.github/workflows/ci.yml`) runs the same command plus the build on every push. It needs the `workflow`
  scope to push (the user runs `gh auth refresh -s workflow`). Private repos spend Actions minutes: say so.
- Pre-commit hooks, if any, stay fast and staged-only. Never `--no-verify`.

## 2. Reviewer agents
### When
- Every non-trivial slice, **before** asking the user to release it.
- Always for: user data (files, databases, migrations, backups), money, auth, delays and timers, input handling,
  concurrency, network, anything timing-critical. UI work also gets a **design-diff**. One review per slice; a second
  only after a big rework.

### How to brief one
- A fresh subagent, **read-only** ("do not edit files; report findings only"); reviewers run in parallel.
- Give paths, not conclusions: the diff range (`git diff origin/main..HEAD`), the spec or ADR, the files that matter,
  how to run the tests. Never say what you think is fine.
- Say what matters most (the invariant: "the user's data must never be lost", "notes play on time"), where it runs,
  the bug classes below that apply, and **the pitfalls checklist from doc 06**.
- Ask for: file:line, the bug, a concrete scenario (state + action → wrong result), a fix, and **CONFIRMED** (traced or
  reproduced) or **PLAUSIBLE**. Most severe first. No style nits. "If nothing serious, say so plainly." It may write
  repro tests in a scratch copy, never in the repo.

### Bug classes (each has bitten for real)
- **State and time:** a delayed or async save writing the copy captured when the user acted (wiping edits made
  since); a flag for an animation or pending action never cleared; clock boundaries while the program keeps running
  (midnight or the app's day boundary, DST, a timer mistaken for a user action, wall-clock time where a monotonic or
  audio clock was needed).
- **Input:** double taps or clicks saving twice; success reported as failure; platform quirks (touch's synthetic click
  after a long press, multi-touch, mouse buttons, key repeat, disabled elements eating events, focus lost when
  controls swap); impossible input creating records that can never be seen or deleted (31 Nov, an empty name).
- **Data:** objects stringified as keys (`"[object Object]"`); reads racing writes in flight; a later failure hiding an
  earlier success; deletes leaving orphans that come back; partial file writes; an unreadable file treated as empty;
  an empty or fresh copy written over good data.
- **Boundaries:** the write landed but the answer was lost; offline; timeouts; an HTML page where JSON was expected;
  process boundaries (desktop main vs renderer, IPC exposure, paths); test-vs-runtime gaps; tests that pass for the
  wrong reason (doc 08).

### Correctness brief (template)
> Review a change for correctness and data safety. Do NOT edit files; report findings only.
> Repo: `<path>`, branch `<branch>`. Review `git diff <base>..HEAD`. Intent: `<spec/ADR path>`.
> Context: `<what it is, where it runs, what data it holds>`. Most important: `<the invariant>`.
> Look hard for: `<the bug classes that apply, made concrete>`; the pitfalls in `SOP…/06-domain-rules.md`.
> Run `<test command>` if useful; don't start servers or write to the repo.
> Report most severe first: file:line, the bug, a concrete scenario, a fix, CONFIRMED or PLAUSIBLE. Skip style nits.
> If nothing serious, say so plainly.

### Design-diff brief (template)
> Compare the built UI with `<mockup path>` (with no mockup: its sibling components and the design rules/tokens).
> Read-only. List every difference: type, spacing, colors not from tokens, copy, states, light and dark, target sizes
> for the platform (44 px on touch), accessibility (labels, roles, focus, announcements). File:line, what it is, what
> it should be, why. Most visible first.

### Triage
- Fix every CONFIRMED finding; fix a PLAUSIBLE one if it touches data or is cheap.
- Each fix gets a test that fails without it (doc 08, "Tests written after the code").
- Tell the user what you fixed and every finding or design difference you kept, with the reason.

## 3. Dependencies
Verify every new package exists and is the real one before installing (AI invents names; attackers register them).
No new runtime dependency without the user's OK. Never `npm audit fix --force`; review advisories deliberately.

## 4. Definition of done
- [ ] Gate green (output pasted); new behavior has new tests; no test deleted or loosened.
- [ ] Red seen for the right reason (or the break-it check for tests written after).
- [ ] It runs the way the user will use it (doc 08), with evidence; user checks listed.
- [ ] A format/schema change: new version + migration tested from the previous version (doc 11).
- [ ] Reviewers run; findings fixed with tests; kept findings and design differences reported.
- [ ] Atomic Conventional Commits; STATUS rewritten; ROADBLOCKS/ADR written if earned.
- [ ] Released only on the user's word, then the release verified.
