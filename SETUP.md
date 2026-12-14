# Sandesh Kadel — GitHub profile and portfolio

A dependency-free static portfolio designed to pair with the GitHub profile Overview.

## Run locally

Open `index.html` directly, or start a local server from this folder:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## What is animated

- The full-page background renders continuously falling `0` and `1` characters.
- The portrait resolves from sampled binary glyphs during the opening animation.
- The portrait stays grayscale; moving the pointer across it reveals the original photo's colour inside a soft circular spotlight.
- A responsive layout presents the name, role, five profile cards, links and scrolling technology ticker.
- Reduced-motion preferences are respected.

## GitHub profile Overview

GitHub profile READMEs do not execute arbitrary JavaScript or Canvas. The README therefore embeds `assets/profile-overview.gif`, a looping animated preview of the same visual concept. The rest of the README remains normal text and Markdown, so it is still readable and searchable.

## GitHub Pages deployment

The `.github/workflows/pages.yml` workflow deploys the repository root when site assets change on `main` and supports manual runs from the Actions tab.

For the first deployment, GitHub Pages must be enabled for this repository. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. Then open **Actions** and run **Deploy profile site to GitHub Pages**. The deployment URL is:

`https://sandeshkadel.github.io/Sandeshkadel/`

The workflow does not attempt to change repository-level Pages settings. GitHub requires an additional administrative token to perform that one-time enablement automatically; selecting GitHub Actions in Settings avoids storing an admin token in the workflow.

## Project structure

- `README.md` — GitHub profile Overview with the looping animated banner and profile details.
- `index.html` — portfolio structure and metadata.
- `styles.css` — responsive dark digital visual design.
- `scripts/main.js` — binary rain, portrait formation and colour spotlight.
- `assets/profile-overview.gif` — animated banner embedded in the README.
- `assets/profile-preview.webp` — static social-preview image.
- `assets/portrait-cutout.webp` — transparent portrait for the interactive page.
- `assets/original-photo.webp` — supplied original portrait, kept in the project package.
- `.github/workflows/pages.yml` — GitHub Pages workflow.
