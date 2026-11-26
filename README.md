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

The current landing page uses the section folders described below. The older carousel can still be refreshed separately with `node scripts/sync-drive-carousel.mjs`.

## Before launch

- Confirm the carousel photos and captions are approved for public use.
- Confirm the English/Chinese brand wording, service descriptions, and contact destination.
- Set the correct GitHub Pages base/domain and configure Pages to use GitHub Actions.

### Section photos

Share the parent Drive folder with the sync service account as **Viewer**. The parent folder ID is configured in `infra/github-pages/drive.auto.tfvars.json` for both Terraform and the daily/manual sync workflow. For a local refresh, set `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` in the environment and run `node scripts/sync-drive-sections.mjs`. Set the repository Actions secret `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` to the service-account JSON. GitHub Actions refreshes the folders on pushes to main, on manual runs, and daily at 11:17 a.m. Malaysia time. It restores photo files from the most recent Actions cache, downloads missing versions, and builds the site with the refreshed manifest. A cache miss triggers fresh downloads. If the secret is absent, the workflow builds the checked-in photos. A failed Drive request stops publication. Images are served as site assets. Missing slots keep their Illustrator placeholders.

| Drive folder | File naming |
| --- | --- |
| Recognition | Start with 01, 02, or 03 for the left, middle, or right card. Use one image per slot. |
| Founders | JoeyLai.png or joey-lai; chow.png or shee-wuen |
| Leaders | jason-chia, dexmond-wong, macso-chow, bionn-yu |
| Gallery/Events and Gallery/Testimonials | Any image filename. Numeric prefixes control browse order. |
| Partners | One image per logo. Use a descriptive filename, optionally prefixed with a number. |

Supported extensions are JPG, PNG, WebP, and AVIF. The top team photo stays in the site artwork.
