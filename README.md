# JSW Advisory website — V1

Static Astro landing page for GitHub Pages. The visual direction follows the dark charcoal, champagne-gold, and restrained wine-red accents discussed from the NCSE reference. Copy is draft positioning based on the public JSW Advisory Instagram bio; confirm it with the client before launch.

## Local preview

```sh
npm install
npm run dev
```

## GitHub Pages

The repository workflow builds and deploys the `main` branch through GitHub Actions. In repository Settings → Pages, choose **GitHub Actions** as the source. The current Astro `base` is `/JSW-landing`, matching the repository URL. Remove that base for a custom domain serving the site from its root, then add the domain through Pages settings and DNS.

## Client image handoff

The V1 artwork is CSS-based until approved photos are supplied. The `public/images/manifest.json` file reserves a stable mapping for a future Google Drive sync. A Drive sync should copy changed assets into `public/images/` and update the manifest before Astro builds; the public website should serve the cached local copies, not hotlink Drive. No Drive credentials or client data are included in this repository.

## Before launch

- Replace the abstract hero and community artwork with client-approved photography when available.
- Confirm the English/Chinese brand wording, service descriptions, and contact destination.
- Set the correct GitHub Pages base/domain and configure Pages to use GitHub Actions.
- Implement a Drive sync only after the client chooses the folder and access model.
