# Public Drive photos on GitHub Pages

GitHub Actions downloads photos directly from the existing public Google Drive folders,
then builds and publishes the static site. Visitors load images from GitHub Pages;
there is no Cloudflare service, Google account, API key or service-account credential.

The deploy workflow runs on pushes to main, manually, and hourly at minute 17 UTC.
GitHub can delay scheduled runs; uploads appear after the next successful deployment,
not instantly. An already-open page needs a refresh to see the new gallery.

Run `node scripts/sync-public-drive.mjs` locally before `npm run build` to refresh photos.
All five folders must list successfully and every photo must download before the
manifest is replaced. If syncing or building fails, deployment stops and the last
published site remains online. No generated-photo commits or ZIP files are needed.

Recognition photos are distributed evenly across the three cards. Arrows appear
only when a card has more than one photo. Events and testimonials include all photos;
the Instagram placeholder remains the first testimonial. Founder and leader portraits
match Joey, Shee, Jason, Dexmond, Macso and Bionn in filenames, with known founder IDs
as fallbacks. DSC07460 is the group leader photo and remains the first mobile slide.
Partners remain unchanged.

The folders must remain public. This reads Google's public folder page format,
which is undocumented and can change or truncate large listings. HEIC images use
Google's browser-compatible thumbnail. Scheduled Actions usage counts against the
repository's existing GitHub allowance; no paid service is added.

GitHub repository Settings > Pages > Source must be **GitHub Actions**, not a branch.
The Terraform configuration in `infra/github-pages` manages that setting and needs
repository administrator access. This prevents Jekyll from publishing the README.
