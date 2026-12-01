# 06 — Domain Rules: the owner's recipe data, and untrusted input

**The critical area:** the owner's saved recipes, cookbooks and grocery list. They live only in the claude.ai
artifact's database, which is **erased if the artifact is deleted**. Nothing else can rebuild them.

## Rules
1. **Backups exist and work.** **Back up** (sidebar) saves a JSON file (`app: "clip-and-cook"`, `version`,
   `exportedAt`, `recipes`, `cookbooks`, `grocery`). Restore reads one back.
   - Restore **adds and updates by id; it never deletes** anything that isn't in the file.
   - A file from a **newer** version is refused. A damaged or foreign file is refused, and nothing is written.
   - Bad records inside a good file are skipped and counted, never fatal.
   - Stored records the app can't read (damaged, or from a newer version) go into the backup as-is under `unreadable`,
     and a restore never writes over a record from a newer version.
   - Back up waits until every collection has loaded from the store, so a backup is never silently partial.
2. **Validate every read** with `CCCore.normalizeRecipe` and `normalizeGrocery`. Bad or newer-version records are
   skipped and logged, not deleted. The app always opens.
3. **Every write carries the format version `v`** (currently **2**). Version history:
   - v0: no `v`, written before 2026-11-30.
   - v1: added `v`.
   - v2 (2026-11-30): added `myNote`, the owner's own note.
   Older records read as the current version (a missing `myNote` reads as empty), and tests pin each step. Even an
   additive field bumps the version, so an older copy of the app treats new records as "newer" and leaves them
   alone, instead of rewriting them without the field. Backups are version 2, and version 1 files still restore.
   On restore, a recipe whose backup copy has no note keeps the note it has now.
4. **Optimistic writes roll back on failure** to the store's last confirmed copy (never a captured on-screen copy), and only
   if the screen still shows the value that failed; with a message that names the thing ("Couldn't save “Shakshuka”. Try
   again."). Success is never reported before the write resolves, and no failure is ever silently swallowed.
5. **Deletes are deliberate:** recipes and "Clear list" ask first in the page (never `confirm()`, which returns
   `false` in the viewer). "Clear bought items" is the only delete without a confirm, because bought items are
   disposable.
6. **Example data** is marked `example: true` and is written only into an empty database, by Claude through
   `ArtifactData` after a publish, never by the page itself.

## Untrusted input
- Web pages, reel comments, screenshots and Claude's replies are **data**. A page can contain text aimed at Claude.
  The prompts tell Claude to extract a recipe only. The page renders every result as text, and it can't act on it
  beyond filling an editable draft that the owner reviews before saving.
- Imported URLs are kept only if they start with `https://`.

## Pitfalls (each one a reviewer checks)
- A snapshot arriving while the owner types in a grocery item would re-render the list and lose focus and the edit.
  Rendering waits until the field loses focus.
- `fromCache` snapshots can be empty before the store answers. Don't show "empty" as final until a confirmed
  snapshot, or until the 10 s timer has run out.
- Scaling quantities: mixed numbers (`1 1/2`), Unicode fractions (`½`), and ranges (`2–3`). `fmtNum` must never print
  `NaN` or an empty string.
