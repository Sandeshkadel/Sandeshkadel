# Profile site

A dependency-free static portfolio for Sandesh Kadel.

## Preview locally

Open `index.html` in a browser, or start a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## GitHub Pages

The included workflow at `.github/workflows/pages.yml` deploys the repository root to GitHub Pages when files change on `main`, and can also be run manually from the Actions tab.

The expected site URL is:

`https://sandeshkadel.github.io/Sandeshkadel/`

On the first deployment, GitHub may require the repository Pages source to be set to **GitHub Actions** under **Settings → Pages**. Check the Actions tab for the deployment result.

## Animation and GitHub Overview

The interactive page uses a Canvas layer to animate falling binary digits behind the portrait. The portrait itself remains a separate foreground image. The animation respects the browser's reduced-motion preference and resizes with the viewport.

GitHub profile README content cannot execute custom JavaScript or Canvas code. The Overview therefore displays a preview image and text-based profile sections, while the linked Pages site provides the live animation.

## Project structure

- `README.md` — profile Overview content.
- `index.html` — accessible page structure and metadata.
- `styles.css` — responsive visual design.
- `scripts/main.js` — animated binary background.
- `assets/profile-preview.webp` — Overview preview image.
- `assets/portrait-cutout.webp` — portrait foreground used by the site.
- `assets/original-photo.webp` — original source portrait included in the ZIP package.
- `assets/profile-overview.gif` — animated banner preview included in the ZIP package.
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow.
