# 11 — Data Safety & Resilience

The user's data is the one thing that can't be rebuilt: an app's database, their files, their settings, their
accounts. Every rule here came from a bug or a near miss. **No error may lose data; the core loop must survive
anything else failing.**

## 1. Files, settings and devices (scripts and tools)
- **Dry run first.** Anything that renames, moves, deletes or rewrites files, changes the registry or system settings,
  or sends commands to a device or account gets a `--dry-run` that prints exactly what it would do.
- **Never destroy originals.** Copy before converting; delete only what the tool created, after the result is
  verified. Idempotent: running it twice does no harm. Log what changed so it can be undone.
- Real devices and accounts: a test target or sandbox first; the real one with the user's OK.

## 2. Data files the app owns (JSON, CSV, SQLite files…)
- **Crash-safe writes:** write a temp file next to it, then rename over the original; keep the previous version as
  `.bak`.
- **An unreadable file is not an empty file.** If it fails to parse, stop and keep it (show an error, offer the
  `.bak`); never treat it as empty and save over it.
- **A version field** in the file; a migration step per version, tested from the previous version's data.
- One writer at a time; reread before writing if another process could have changed it.

## 3. App databases
- **One source of truth behind a repository;** UI never touches storage. Multi-record writes in one transaction.
- **Derive, never accumulate;** the clock injected (doc 06).
- **Validate every read** (stored data may come from an older version or an interrupted write): skip and log a bad
  record, never delete it automatically; the app always opens.
- **Schema changes = a new version + a forward migration**, tested from the previous version's data; never edit a
  shipped version. Backups and exports migrate through the same steps; a newer version is refused.
- **Device-local facts** (when this device last opened the app, sync bookkeeping) aren't data: keep them out of
  exports and shared copies; keep the device's own values on restore.
- Browser storage can be evicted: request persistent storage, and give the user a backup (section 7).

## 4. Delayed and optimistic saves
- **Save at the action; delay only the visual.** For a celebration or an exit animation, save on the tap and animate
  a visual copy out. Animations never block or postpone saving.
- When a save truly must wait (a debounce while typing): the facts of the action (which day, which item) come from
  the moment of the action; everything else is the **latest** state when it saves, not the copy captured earlier.
- Flush pending saves when the app is hidden, closed or unmounted: the OS may never run the timer again.
- Clear UI markers ("leaving", "saving") in the same update that shows the result, and on failure.
- Don't open an editor on an item whose delayed save is pending (it would hold the pre-save copy).
- Optimistic UI: show the change at once, roll back and say so plainly if the save fails ("Couldn't save X. Try
  again."); never report success before it happened.

## 5. Environments, demo data, secrets
- Test builds and previews never write production data: a separate path at minimum; separate credentials or account
  to make it airtight. A test build never replaces the user's installed copy, and never shares its data folder (a
  desktop test build needs its own app name or data path).
- **Demo data** (so the user is one tap from the feature): only when storage is completely empty, only outside
  production, written through the normal import/restore path.
- **Secrets:** server-side or OS-held only; least privilege (one repo, one permission); data in its own repo or bucket,
  away from code (a token that can write the code repo can ship code). The agent never types, pastes or reads a secret:
  it generates keys straight into a file without printing them; the user pastes them and keeps them in a password
  manager. When helping in a browser, stop taking screenshots or reading the page once a secret can appear, and close
  that tab after. Never in git, logs, chat, URLs or backups. Note each secret's expiry and how to rotate it in
  `docs/SETUP.md`.

## 6. Errors
- An error boundary at the root (a friendly screen with a copyable error summary, no personal data) and around each
  non-critical feature, so one broken card can't take down the core.
- Boundaries miss async code and handlers: try/catch at the call site; global `error`/`unhandledrejection` handlers
  that log and keep running.
- Storage-full and permission errors get plain messages, not generic failures.
- Logs through one wrapper or a consistent `[scope]` prefix; no personal data; crash reporting off the device only with
  the user's OK and an ADR.

## 7. Backup and sync (writing the user's data somewhere else)
- **An ADR first:** what's copied, when, where, who may write, how restore works, the free-tier limits (checked, with
  sources), the user's setup steps. Putting personal data on a third-party service (even a private repo, as plain
  text) is the user's call: say it plainly.
- **Failures are visible:** show when the last backup went up, and flag it when backups stop (an expired token, a
  refused key), or it silently stops protecting anything.
- **One writer** unless there's a real merge design: per-record merges of related records produce states the rules
  forbid, and deletes come back.
- **Never overwrite blindly:** every write names the version it replaces (sha, etag, revision); the server refuses a
  stale or missing one; the client computes the version from what it actually read.
- **Keep sync state with the data** (same storage), so a wiped device has no version and can't write over the backup.
- **An empty device is only offered "restore";** a much smaller copy than the last backup (all gone, or under half)
  asks first. Keep **history** (each backup a version).
- **Unreliable networks:** remember writes sent but never answered (they may have landed); don't send while known
  offline; time out; one request at a time; at most one a minute; an HTML page where JSON was expected = offline or
  "not set up", never data. "Unchanged" = a hash of the data (without device-local facts).
- **The server** keeps the token, checks the client's key in constant time, passes the file through without parsing
  it when CPU is limited; previews write a separate path or have no credentials.
- **Test** the real client against the real handler against a behaving fake of the remote (first backup, unchanged,
  changed, another writer, a fresh device, a lost response, offline, a bad key, a missing deploy, a much smaller copy,
  restore); then the deployed endpoint unauthenticated; then the user turns it on and you confirm the first copy
  arrived (read-only).
- **Tell the user plainly** what it does and doesn't do ("it makes a wipe recoverable; it doesn't stop the OS
  wiping"), how often it runs, what it costs, how to restore.
