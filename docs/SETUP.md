# Setup

## Use the app
- Desktop: open https://claude.ai/artifact/RXaa7WjbjhQhMGeeSq4vFT in the Claude desktop app, or in a browser where
  you're signed in to Claude. Link import works only in the desktop app.
- Phone: open the same link in Safari or Chrome while signed in, then **Add to Home Screen**.

## Develop
1. Install the tools (once): `winget install Git.Git GitHub.cli OpenJS.NodeJS.LTS`, then sign in with
   `gh auth login --web` (the owner does this; the agent never handles the token).
2. `git clone https://github.com/FahChotnoparatpat/MyRecipeBook`, then `npm ci`.
3. `npm run check` (the gate), and `npm run serve` to open the page at http://localhost:4173.

## Release
See doc 12 ("The release pipeline"). In short: gate green → the owner OKs it → republish the artifact from
`clip-and-cook.html` → merge the branch into `main` and push → open the live page and check it.

## Back up and restore your recipes
- **Back up:** in the sidebar (or the phone's menu row), tap **Back up** and save the file somewhere safe (Files,
  OneDrive, email it to yourself). Do it after big import sessions.
- **Restore:** tap **Restore**, pick a backup file, read the summary, and confirm. Restore adds and updates recipes
  and never deletes the ones you have. A file from a newer version of the app is refused.
