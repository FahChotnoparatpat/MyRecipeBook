# SOP & Coding Structure — Clip & Cook

How this project is designed, built, tested, reviewed and released. The fill-in docs cover what's specific to this
project. The method docs are the shared way of working, adapted from a friend's SOP template (2026-11-30).

> **The project in one line:** a personal recipe box that runs as a claude.ai artifact. It imports recipes from the web
> and social media, sorts them, remixes them, and builds a grocery list.

**Size: Small, plus the data-safety rules.** It's a personal tool kept in a few files, and it holds data the owner
can't rebuild. So it keeps `CLAUDE.md`, `docs/STATUS.md`, `docs/ROADBLOCKS.md`, one gate command, a branch per change,
release on the owner's word, and doc 11 in full. It skips CI, ADRs and design rounds until it grows (doc 07, "How
much of this, by size"). Docs 02 (designing) and 13 (applying the SOP) are kept for reference.

| # | Doc | Kind | What it's for |
|---|-----|------|---------------|
| 01 | [`01-vision.md`](01-vision.md) | fill in | What it is, for whom, priorities, out of scope. |
| 02 | [`02-designing.md`](02-designing.md) | method | Research, real artifacts to react to, rounds, iterating from real use. |
| 03 | [`03-tech-stack-and-architecture.md`](03-tech-stack-and-architecture.md) | fill in | The stack and the load-bearing rules. |
| 04 | [`04-folder-structure.md`](04-folder-structure.md) | fill in | The tree and where each kind of file goes. |
| 05 | [`05-coding-conventions.md`](05-coding-conventions.md) | method | Naming, strictness, clean code, scripts. |
| 06 | [`06-domain-rules.md`](06-domain-rules.md) | fill in | **The load-bearing doc:** the owner's recipe data, and Claude/web input. |
| 07 | [`07-working-loop.md`](07-working-loop.md) | method | Lifecycle, sizing, the slice loop, asking, releasing, sessions. |
| 08 | [`08-testing-and-verification.md`](08-testing-and-verification.md) | method | Tests that bite, and running it for real. |
| 09 | [`09-review-and-quality-gates.md`](09-review-and-quality-gates.md) | method | Reviewer agents, the gate, definition of done. |
| 10 | [`10-git-and-docs.md`](10-git-and-docs.md) | method | Branches, commits, STATUS, ROADBLOCKS. |
| 11 | [`11-data-safety-and-resilience.md`](11-data-safety-and-resilience.md) | method | User data: validated reads, saves, errors, backup. |
| 12 | [`12-tooling-and-release.md`](12-tooling-and-release.md) | method + filled in | Windows and tools, permissions, **this project's release pipeline**. |
| 13 | [`13-applying-to-an-existing-project.md`](13-applying-to-an-existing-project.md) | method | How this SOP was applied (the 2026-11-30 audit). |

Where things stand: [`../docs/STATUS.md`](../docs/STATUS.md).

## The one principle behind all of it
**Work is done when evidence says so:** a test seen failing then passing, a green gate, the thing running the way
the owner will use it, and a reviewer who didn't write it.
