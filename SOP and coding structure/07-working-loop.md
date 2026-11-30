# 07 — The Working Loop

How an idea becomes released, working software, tuned for one owner (owner) and an AI coding agent. One idea under all
of it: **work is done when evidence says so** — a test seen failing then passing, a green gate, the thing running the
way the user will use it, and a reviewer who didn't write it. "Looks done" and "tests pass" are not done.

## The lifecycle
1. **Shape:** vision, priority order, walking skeleton, out of scope (doc 01).
2. **Research** when the domain or tech is new; **design** with real artifacts in rounds; **hand off** (doc 02).
3. **Build** in thin slices, each through the loop below.
4. **Release:** a test build or preview → the user checks → release on their word → verify the release.
5. **Iterate from real use:** the user's notes become batch slices; big new ideas restart at research (doc 02 §5).

## How much of this, by size
| Size | Example | Do |
|---|---|---|
| **Tiny** | one script, a one-off automation | README with usage and an example run; test the core function or a dry run; run it for real on a copy; never destroy originals. No STATUS, ADR or CI. |
| **Small** | a personal tool in a few files | + `CLAUDE.md`, `docs/STATUS.md`, the one gate command, a branch per change, ROADBLOCKS when something bites. |
| **App** | persistent user data, a UI, releases, daily use | Everything: vision, design rounds, handoff, slices, reviewers, test builds, ADRs, backups. |
Grow the ceremony when the project grows, not before.

## The loop (every slice)
1. **Orient.** `CLAUDE.md`, `docs/STATUS.md` (on the newest branch if work happens in a worktree), `git fetch`,
   `git status -sb`, `git worktree list`. Another machine ahead? Sync first (doc 10).
2. **Slice.** The thinnest change the user can see end to end (logic → storage → interface), reachable by the user,
   on its own branch cut from an up-to-date `main`. Code nobody can reach isn't done.
3. **Test first.** One failing test, run, red for the right reason; then the code (doc 08).
4. **Gate.** The one check command green (doc 09).
5. **Run it** the way the user will, and measure (doc 08).
6. **Review.** Non-trivial work goes to a fresh-context reviewer; UI also gets a design-diff (doc 09). Fix what it
   confirms, each fix with a test that fails without it.
7. **Release** on the user's word, then verify it (below).
8. **Record:** atomic commits, STATUS rewritten, ROADBLOCKS for real failures, an ADR for hard-to-reverse choices.

## The spec
- Design docs or mockups exist → **they are the spec** (doc 02 §4). Ask only about contradictions, platform limits
  or real trade-offs, batched.
- No spec → a short interview, then a 5–15 line spec: goal (what the user can do), out of scope, done-when.
- New and hard to reverse (a backend, a sync model, a paid service, a platform) → an **ADR first**: the options, the
  limits checked (free tiers, with sources), the user's decisions. Build after they answer.

## Asking the user
- Ask only what's genuinely theirs. Batch it (≤ 4 questions), recommended option first with the reason and the
  consequence in plain words. Decide the rest and say what you decided.
- Read free-text answers closely; they often change the question.
- When a feature isn't worth it after all, say so plainly and let them drop it; record the design so it isn't
  re-researched.

## Autonomy defaults
- **Free:** commits on feature branches, docs commits, pushing feature branches, test builds that don't replace the
  user's copy, local tooling.
- **Ask first, each time:** releasing (merging to `main`, publishing, replacing the installed copy), deleting remote
  things, new dependencies, network calls, backends, paid services, anything sent to other people.
- **A denied action stays denied:** if a permission system or a site blocks something, don't retry it or route
  around it (not through a browser either). Give the user the exact step, ask whether they'll run it or want you to
  retry it, and carry on with the rest. Retry the same step only when they explicitly say so ("you do it"); an offer
  of other tools ("use my Chrome") is not that.
- **Secrets never pass through the agent** (doc 11).
- Build a whole slice and self-check it before coming back. Come back for checks only the user can do, real
  decisions or blockers. Make their checks one tap: demo data in test builds, links straight to the screen.

## Releasing
1. Gate green on the exact commit; the STATUS update is in the branch.
2. `git fetch`; confirm a fast-forward (`git merge-base --is-ancestor origin/main HEAD`).
3. `git push origin HEAD:main`; then `git pull --ff-only` in every other checkout of `main`.
4. **Verify the release:** a website → poll the live URL until the new build answers, then check it; a desktop app
   → rebuild from `main` and launch it; a script or package → install or run the released version.
5. Tell the user what changed for them, in their words, and anything they must do.

## Sessions
- **Start:** the Orient step. Recall memory notes, but verify any file, flag or branch they name still exists;
  project knowledge belongs in the repo (memory stays on one machine).
- **End (or a milestone):** rewrite STATUS; ROADBLOCKS entries; push; confirm nothing is left unpushed
  (`git log --branches --not --remotes` is empty); list what's unverified with exact steps for the user. At
  milestones: clean up docs (doc 10), delete merged branches, refresh memory.
- **Where STATUS lives while work is pending:** each branch updates its own STATUS as part of its work, and it reaches
  `main` with the release. The newest branch's STATUS is the truth meanwhile (`git branch -a --sort=-committerdate`).
- **`main` moved under a pushed branch:** merge `origin/main` into the branch (no rebase, no force-push), rerun the
  gate.
- **Context:** one task per session where possible; reference files by path; wide reading → a subagent that returns
  a summary; reviews → fresh-context subagents; don't split interdependent coding across agents. Long sessions get
  compacted: STATUS and commit messages are what survive. Corrected twice on the same thing → stop, re-read the
  source, restate the goal.

## Talking to the user
Outcome first (what changed for them), then what they must do (exact steps), then what's unverified. Numbers over
adjectives. Explain a term the first time it matters. Blunt: correct them when they're wrong, with the reason.

## Red flags: stop when you catch yourself thinking
| Thought | Reality |
|---|---|
| "Tests pass, so it works." | Tests prove what they assert. Run the thing and measure. |
| "I wrote the test after the fix; it's green." | Remove the fix, watch it fail, restore. Green-only proves nothing. |
| "Small change, no review." | Delays, async saves, timers, input handling, file writes, sync: where reviewers keep finding bugs. |
| "The user said release it, so I'll skip the checks." | "Release" never skips the gate, the review of data/timing/input work, or their device check. Say so, run them (minutes), release after. An OK given before review fixes changed the code needs a fresh OK. |
| "Denied, I'll try another way." | A denial is an answer. Give the user the exact step. Switching tools (a browser, another command) to get the same effect is routing around it. |
| "They said do it, so I'll paste the token." | Secrets never pass through the agent. Set up around them. |
| "I'll say it's done." | Show the output and the numbers. Name what you couldn't verify. |
| "STATUS can wait." | The next session starts from STATUS. Rewrite it before you stop. |
| "The user can set up the test data." | Make it one tap. |
