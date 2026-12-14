# Profile site

A dependency-free static portfolio for Sandesh Kadel.

## Preview locally

Open `index.html` in a browser, or start a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Live site

The repository is connected to Vercel. Commits pushed to `main` trigger deployments automatically.

Live portfolio: https://sandeshkadel-profile.vercel.app/

## Animation and GitHub Overview

The interactive page uses Canvas to continuously animate falling binary digits behind the real portrait. It adapts to desktop and mobile and respects the browser's reduced-motion preference.

GitHub profile READMEs do not execute custom JavaScript or Canvas. The Overview therefore displays a preview banner and structured Markdown sections, with a link to the live page for the full animation.

## Project structure

- `README.md` — GitHub profile Overview content.
- `index.html` — accessible page structure and metadata.
- `styles.css` — responsive visual design.
- `scripts/main.js` — animated binary background.
- `assets/profile-preview.webp` — Overview preview banner.
- `assets/portrait-cutout.webp` — portrait foreground used by the live site.
- `assets/original-photo.webp` — original source portrait included in the ZIP package.
- `.nojekyll` — static hosting compatibility file.
