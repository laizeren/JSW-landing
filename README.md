# JSW Advisory website — V1

Static Astro landing page for GitHub Pages. The visual direction follows the dark charcoal, champagne-gold, and restrained wine-red accents discussed from the NCSE reference. Copy is draft positioning based on the public JSW Advisory Instagram bio; confirm it with the client before launch.

## Local preview

```sh
npm install
npm run dev
```

## GitHub Pages

The repository workflow builds and deploys the `main` branch through GitHub Actions. Enable Pages with the Terraform configuration in `infra/github-pages/` using a GitHub token with repository administrator access (`GITHUB_TOKEN`), then run `terraform init` and `terraform apply` from that directory. Keep Terraform state private and persistent; it is ignored by Git. The current Astro `base` is `/JSW-landing`, matching the repository URL. Remove that base for a custom domain serving the site from its root, then add the domain through Pages settings and DNS.

## Carousel photos from Google Drive

The carousel serves local copies from `public/images/carousel/`; visitors never fetch images from Drive. `src/data/carousel.json` maps each Drive file to its cached path and stores the current alt text and caption. The GitHub Pages workflow checks the Drive folder once per day (11:17 a.m. Malaysia time) and on each deployment, downloads only changed photos, removes photos deleted from the folder, then builds the site. A Drive upload itself does not trigger an immediate rebuild; use the workflow's **Run workflow** button for an immediate refresh. If the Drive credential is not configured, the existing cached photos still build and deploy.

To enable refreshes, create a Google service account with Drive API access, share the carousel folder with its service-account email as **Viewer**, and add the full service-account JSON as the repository Actions secret `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` (Settings → Secrets and variables → Actions). Keep the key out of the repository. The folder ID is already in `src/data/carousel.json`; override it with the `JSW_DRIVE_CAROUSEL_FOLDER_ID` environment variable only if the source folder changes. Run `node scripts/sync-drive-carousel.mjs` locally with that environment variable set to refresh the checked-out cache.

## Before launch

- Confirm the carousel photos and captions are approved for public use.
- Confirm the English/Chinese brand wording, service descriptions, and contact destination.
- Set the correct GitHub Pages base/domain and configure Pages to use GitHub Actions.
