# Sandesh Kadel — GitHub profile and interactive portfolio

A dependency-free static portfolio that pairs with the GitHub profile Overview.

## Run locally

Open `index.html` directly, or start a local server from this folder:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Animation and interaction

- Falling binary digits animate across the background.
- The portrait assembles from sampled binary glyphs when the page opens.
- The grayscale portrait reveals the original photo's colour inside a soft circular spotlight when the pointer moves over it. Touch users can tap and drag.
- The responsive layout includes the name, role, five information cards, social links and a scrolling technology ticker.
- The page respects reduced-motion preferences and adapts to mobile screens.

## GitHub profile Overview

GitHub profile READMEs cannot execute custom JavaScript or Canvas. The Overview therefore uses the static `assets/profile-preview.webp` banner and normal searchable Markdown for the biography, skills and selected work.

Open the interactive portfolio to see the continuous binary animation and colour spotlight:

`https://sandeshkadel-profile.vercel.app/`

## Deployment

The interactive portfolio is deployed to Vercel and connected to this GitHub repository. GitHub Pages is not used by this project.

## Project structure

- `README.md` — GitHub profile Overview and searchable profile details.
- `index.html` — portfolio structure and metadata.
- `styles.css` — responsive dark digital visual design.
- `scripts/main.js` — binary rain, portrait formation and colour spotlight.
- `scripts/build_banner.py` — generator for the animated Overview GIF.
- `assets/profile-overview.gif` — looping animated banner included in the ZIP package.
- `assets/profile-preview.webp` — banner embedded in the GitHub README.
- `assets/portrait-cutout.webp` — transparent portrait used by the interactive page.
- `assets/original-photo.webp` — supplied original portrait included in the ZIP package.
