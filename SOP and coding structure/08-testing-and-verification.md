# 08 — Testing & Verification

Goal: the agent catches its own bugs, and proves the thing works the way the user will use it. A test earns its
place only if it would fail when the behavior breaks. Examples are TypeScript (Vitest); the rules are the same in
Python (pytest) or PowerShell (Pester).

## Part 1 — Tests

### Where the effort goes
- **Pure logic, most.** Dates and time, schedules, money, parsing, state rules, migrations: inputs in, outputs out,
  the clock injected, no mocks.
- **Integration through real layers, a lot.** Storage round-trips against an in-memory database (e.g.
  fake-indexeddb); a client driving the *real* server handler, which talks to a *fake* of the outside service. One
  test like that beats ten mocked unit tests.
- **Components, lightly.** Query by role and label (what the user sees), drive real events, assert visible results.
  Not styles, not internal state.
- **The real device or system, by hand:** listed as user checks (Part 2).

### Red first (the iron rule)
1. Write one failing test. If the code doesn't exist yet, add a stub that returns the wrong thing so the test runs
   (a function returning `null`, a handler returning 501).
2. **Run it and read the failure.** It must fail on the assertion that matters, not an import, a typo or a missing
   fixture. Paste the failing line.
3. Implement until it passes without weakening the test.
4. A bug report, a review finding, a user complaint → **a reproducing test first**, then the fix.

### Tests written after the code
Review fixes often get their test afterwards. Prove it bites, in Git Bash (never PowerShell `>`, which re-encodes the
file and can make a test fail for the wrong reason):
1. Copy the fixed file aside (`cp src/x.ts /tmp/x.fixed`).
2. Put the old code back: `git restore --source=HEAD -- src/x.ts` if the fix isn't committed yet, or
   `git restore --source=<fix-commit>^ -- src/x.ts` if it is (`HEAD` would already contain the fix).
3. Run the test: it must fail on the assertion that matters. Copy the fixed file back; run it green.
Report "fails on the old code: <assertion>". If it stays green, it tests nothing; rewrite it.

### Traps that produced green tests over real bugs
- **True for another reason.** "No element is marked celebrating" passed because the row had moved lists, while the
  flag that hid it was stuck forever. Ask *would this fail if the bug came back?*, then assert the thing itself in
  the state where the bug shows.
- **An early assertion masks a later bug.** The first failure stops the test: give each bug its own assertion in the
  state that exposes it, or its own test.
- **Leaking stubs.** Restore global stubs (`matchMedia`, `fetch`, timers) in `afterEach`, never at the end of a test
  body: a failed assertion skips that line and poisons later tests.
- **Test environment ≠ runtime.** jsdom has no `matchMedia` and no `meta.media`; Node has a `navigator` without
  `onLine` (test `!== false`, not truthiness). Know the gaps before trusting a green run.
- **Shared state between tests.** A fresh database (unique name) and a fresh fake server per test.

### Time, timers, async
- Inject `now`; run tests in a timezone with DST so day-boundary bugs show.
- Code with delays: inject a timers object (`set`/`clear`) and drive it with a `wait(ms)` helper that fires due
  timers and awaits the queue. When code awaits real promises, fake only `Date`.
- Test the nasty orders: a double tap, two runs overlapping, the response lost after the server acted, offline, a
  timeout, a write finishing after a later one, the day rolling over mid-action, a crash mid-write.

### Fakes over mocks
Fake the outside world **at its boundary, with behavior**: an in-memory version of the API that answers like the real
one (409 on a stale version, 422 on a missing one, 404 before the first write). Check the fake against the real thing
once (the docs, or a read-only real call). Reuse the same fake in the dev server so the whole flow runs locally
without real credentials.

### Data and formats
Every format version: a test that opens the previous version's real-shaped data and loses nothing. Restores: older
files migrate; newer files are refused; damaged files are refused (and kept).

### Don't test
Third-party libraries, pixels and styles, trivial getters, snapshots of anything that changes.

## Part 2 — Running it for real
Tests prove logic. Only running the thing proves wiring, styles, build output, environment quirks and timing.

| Kind | Run it how | Evidence |
|---|---|---|
| **Web app** | Dev server via a launch config; a production build for service workers/offline; the deployed preview | DOM and storage read with JS; screenshots for looks; console clean after a marker |
| **Desktop app (Electron…)** | The dev window, then the **packaged** build (paths, assets, permissions differ once packaged) | Screenshots of the real window (computer use); logs; files written |
| **CLI / script** | Real inputs in a temp folder; `--dry-run` first for anything that changes files, settings or devices | Exact output, exit code, files before/after; run twice to prove it's idempotent |
| **Service / function** | Locally against fakes; then the deployed endpoint | `curl` status and body; unauthenticated calls prove deploy + config without secrets |
| **Data pipeline** | A known input set with known answers; a dry run on real data | A diff against the expected output; counts |
| **Timing (audio, animation, schedulers)** | Measure on the real clock | Timestamps and positions at known moments |
| **Devices and accounts** | A sandbox or test target first; the real one with the user's OK | What the device did, confirmed by the user |

### Web recipes (browser pane)
- Servers through launch configs, never a backgrounded shell. Each port is its own origin with its own storage.
- Phone-sized apps at 375×812; check light and dark; reset the viewport after.
- **Read state, don't squint:** query the DOM, aria attributes and storage with JS. Click by role or label. Real
  typing for React inputs; stub `window.confirm` before a click that asks.
- **Console marker:** `console.error('MARKER n')`, reload, trust only errors after it (hot reload logs errors from
  files caught half-written). **"X is not defined" but the file is fine:** fetch the module source from the dev
  server; if it's current, restart the dev server.
- **Animations:** trigger, wait N ms, inject `*,*::before,*::after{animation-play-state:paused!important}`, measure
  (`getBoundingClientRect`, `getComputedStyle`), sample several moments to prove a sequence. A hidden pane only
  advances animations when it draws: take a screenshot first.
- **Deploys:** poll until the new build answers (a string from the new bundle, an API response), then open it; a fresh
  origin = a fresh install. **Test builds are ready to try:** demo data seeded when storage is empty, never in
  production (doc 11).

### Desktop specifics
The browser pane shows only the renderer as a web page: no main process, and storage differs (the web build may save
to browser storage where the app writes files). Use it for layout only. Check the real app with computer use; adding
Playwright's Electron support is a new dev dependency (ask). Test builds go to their own folder, never over the
user's copy, **and use their own app name or data folder**: an Electron build with the same name shares the real
app's `userData` and would read and write the user's real data.

### Timing specifics
Log scheduled times against the clock that matters (`AudioContext.currentTime` for audio) and compare with the
expected ones; render audio with `OfflineAudioContext` to check deterministically; sample positions at known times.
Check what happens when the window is hidden (browsers throttle timers) and across sleep and resume. The user listens
or watches for latency and sync: a user check.

### What only the user can tell
Touch vs scroll vs long-press, OS pickers and dialogs, installs and updates, the app backgrounded or killed, AutoFill,
accessibility settings, real hardware (audio latency, MIDI, smart devices), real network loss. List them as **user
checks**: exact steps and what they should see.

### The report
What you ran, what you saw (numbers and states), what failed first and how you fixed it, what you couldn't verify and
how the user can. Paste runner summaries ("Tests 381 passed"); never "tests pass" without the output.
