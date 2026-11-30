# MyRecipeBook

**Clip & Cook** is a recipe organizer that runs as a single HTML page (`clip-and-cook.html`) published as a Claude artifact.

## Features

- **Import recipes** from cooking websites, Substack posts and social media reels (including recipes hidden in captions or comments). You can import from a link (Claude desktop app only), from pasted text, or from screenshots. Claude pulls out the ingredients, steps and timings.
- **Auto-categorize** recipes by course, cuisine and tags, and file them into your own cookbooks.
- **Write your own** recipes, with an optional photo.
- **Remix studio:** combine several recipes into a new one, either by blending them with Claude or by picking ingredients and steps by hand. Each remix links back to its sources.
- **Cooking view:** scale ingredients (½×–3×), tick them off as you go, and copy the recipe as text.
- **Grocery list:** add a recipe's ingredients (edited and scaled as you like), then mark each item as bought or still needed.
- **Back up & restore:** save everything to one file, and restore it later without deleting anything.
- Works on desktop and mobile, in light and dark mode.

## How it runs

The page uses the claude.ai artifact runtime (`window.claude.use(...)`):

| Capability | Used for |
| --- | --- |
| `db` | Storing recipes, cookbooks and the grocery list |
| `sample` | Asking Claude to extract, categorize and remix recipes (text and screenshots) |
| `mcp` → `host:claude_browser` | Opening a recipe link in the Claude desktop app's browser and reading the page |
| `assets` | Uploading recipe photos |
| `downloads` | Saving a backup file |

If you open the file outside claude.ai, it still loads, but nothing is saved and the Claude features are turned off.

## Develop
Install Node.js LTS, then run `npm ci`. `npm run check` is the gate; `npm run serve` runs the page locally (add
`?fake=1` for a fake runtime). How the project is run: `CLAUDE.md`, `docs/STATUS.md` and `SOP and coding structure/`.
