# Status — 2026-11-30

## Now
- **Live (what the owner uses):** artifact **version 4**, released 2026-11-30 on the owner's fresh OK ("Yes, release
  it", given after the review fixes): https://claude.ai/artifact/RXaa7WjbjhQhMGeeSq4vFT. Capabilities are unchanged
  from version 3.
- **`main` on GitHub** = the live version 4 code (fast-forwarded from `feat/remix-builder`; `sop-setup` is also kept).
- **Version 4 (remix builder):** in Remix studio → Pick parts, a section checkbox takes a whole section (or all
  steps), and single lines still work. Recipes can be searched, added and removed in the studio, which opens from the
  sidebar or phone row. An optional **Tidy with Claude** button uses only the picked parts, and its draft opens in the
  editor. One Claude request runs at a time, and the studio is paused while it runs. Logic: `combinePicks` (core,
  tested). An independent review found 1 medium and 3 low issues, all fixed.
  - Owner's choices: whole sections, add-in-studio, and Tidy as an optional button. No live preview or reordering.
  - Not verified on the live app: Tidy with real Claude (it was checked against the fake). Owner check: put two
    recipes in the studio, take one section from each, tap **Tidy with Claude**, and the draft should contain only
    those parts.
- **Branch `feat/my-note` (pushed, not released):** **My note**, the owner's own note on a recipe. It can be added
  in the Import window (never sent to Claude), sits under the description in the editor and on the recipe page, and
  search includes it. It's separate from Notes (the recipe's tips, often from Claude). Saved format goes to **v2**
  (see doc 06, rule 3). Backups go to version 2, and version 1 files still restore. Independent review: nothing
  serious. Its three findings are fixed: the format bump, notes kept on restore, and an emoji-safe 2,000-character
  cap. Checked by hand against `?fake=1`: import with a note, edit an older recipe, heart, remix (starts without a
  note), restore of an older backup (note kept), a v1 backup, and a note containing markup (shown as text).
  - After release: reload any Clip & Cook tab left open on another device. Don't roll the artifact back below this
    version without a plan, because older versions would leave v2 recipes out.
- **Version 3 release check (done):** the live page serves the new code. The stored data is unchanged: 3 example recipes,
  2 cookbooks, an empty grocery list. Every stored recipe (all written before `v` existed) runs through the shipped
  `normalizeRecipe` with every field unchanged, and a backup made from them restores all 3 with none skipped.
- **What version 3 added** (the SOP, plus the data-safety work):
  - Back up & restore: a JSON file saved via the `downloads` capability, with a copy-text fallback. Restore validates,
    refuses newer or damaged files, never deletes, and never writes over newer-format records.
  - Versioned records (`v: 1`). Every read is validated, and unreadable records are kept and included in backups.
  - Failed saves and deletes roll back to the store's confirmed copy, with a named message. The editor stays open on
    failure, and success messages show only after the write lands.
  - Cookbook adds merge with what's stored instead of rewriting the list.
  - An error catcher shows a notice you can dismiss, and listener failures pause changes and backups.
  - The gate: `npm run check`, with 23 tests, plus a check that the app imports every helper it uses.
  - A local fake runtime (`npm run serve`, then `?fake=1`) for running the data paths with failures on purpose.

## Verified (2026-11-30, local, against the fake runtime)
- Two quick favorite clicks that both fail: the screen matches the store.
- A failed delete: the recipe comes back with a message, and there's no "deleted" toast.
- A failed editor save: the editor stays open with the edits, and closing mid-save is blocked.
- A failed cookbook add: only that name is removed, and the stored list is untouched.
- Backup: includes the readable recipes, all cookbooks (including empty ones), and the unreadable record as-is.
- Restore: the newer-format record is left alone, a same-id recipe is replaced (and the confirm said so), a new
  one is added, cookbooks are merged, and the file picker is disabled during the restore.
- Phone width (375 px): no sideways scroll, and the sheets are full width. No console errors after the marker.

## Not verified yet (the owner's checks on the live app)
1. Tap **Back up & restore → Save backup file**. You should get a save prompt for
   `clip-and-cook-backup-YYYY-MM-DD.json`. Open the file: your recipes should be in it.
2. On your phone, open the app and tap **Back up** in the top row. Saving should work, or use **Copy backup text**.
3. Restore that same file. The confirm should say "N that will replace your current version", and nothing should
   change visibly.
4. Favorite and unfavorite a recipe, add a grocery item, and check them off. These should behave as before.

## Next action
- The owner runs the 4 checks above and reports anything off. Each one becomes a `fix/…` branch, test first.
- No active work. Start new work on a branch cut from `main`.
- When republishing, the stored capabilities are `{db: {rules: [{path: "", read: "view", write: "owner"}]}, sample:
  {images: true}, mcp: {servers: [{server: "host:claude_browser", tools: ["preview_start", "get_page_text"]}]},
  assets: {}, downloads: true}`. Leave `capabilities` out to keep them.

## Decisions
- 2026-11-30: apply the friend's SOP at **Small + data safety** ("Yes, apply it").
- 2026-11-30: GitHub repo `MyRecipeBook` is public. It holds code only, never recipe data.
- 2026-11-30: host on claude.ai only. On the phone, use the artifact link added to the home screen.

## On hold
- CI on GitHub Actions: not needed at this size. It's free on a public repo if wanted later.
- Automated tests for the app script (DOM): it's covered by the fake-runtime run for now.

## Do NOT
- Republish the artifact or push to `main` without the owner's OK.
- Put recipe data or backups in the repo.

## Key pointers
- SOP: `SOP and coding structure/` (start at its README). Data rules: doc 06. Release: doc 12.
- The independent review's findings and fixes are in the commit messages on `sop-setup`.
