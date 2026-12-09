# JSW Advisory website — V1

Static Astro landing page for GitHub Pages. The visual direction follows the dark charcoal, champagne-gold, and restrained wine-red accents discussed from the NCSE reference. Copy is draft positioning based on the public JSW Advisory Instagram bio; confirm it with the client before launch.

## Local preview

```sh
npm install
npm run dev
```

## GitHub Pages

The repository workflow builds and deploys the `main` branch through GitHub Actions. Enable Pages with the Terraform configuration in `infra/github-pages/` using a GitHub token with repository administrator access (`GITHUB_TOKEN`), then run `terraform init` and `terraform apply` from that directory. Keep Terraform state private and persistent; it is ignored by Git. The current Astro `base` is `/JSW-landing`, matching the repository URL. Remove that base for a custom domain serving the site from its root, then add the domain through Pages settings and DNS.

## Photos from public Google Drive

See [Public Drive photo syncing](docs/live-drive.md). The Pages workflow syncs public photos on each deployment and hourly, without Google credentials. Visitors load static photos from GitHub Pages.

## Before launch

- Confirm the carousel photos and captions are approved for public use.
- Confirm the English/Chinese brand wording, service descriptions, and contact destination.
- Set the correct GitHub Pages base/domain and configure Pages to use GitHub Actions.

### Section photos

See [Public Drive photo syncing](docs/live-drive.md) for the current credential-free setup.
