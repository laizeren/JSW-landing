# Public Drive live photos

No Google account creation, Google Cloud project, API key or service-account credential is required. The runtime reads the existing public folder pages and delivers display-sized public Drive images. It does not access private files or use the assistant's connected account.

## Activation

Local development uses the same handler through Vite middleware automatically. The hosted Pages site requires one initial deployment containing `public/_worker.js` and `_routes.json`. No ZIP is generated unless requested. The existing Terraform Pages resource remains unchanged in behavior and requires no Google secrets.

After that initial deployment, uploads to the linked Events and Testimonials folders appear without rebuilding. The visible page checks every minute and when returning to the tab. Allow approximately 2–3 minutes for the folder and response caches. Only `/api/drive/*` invokes the Worker; static assets bypass it to conserve free-tier requests.

## Upload conventions

The custom domain on GitHub Pages reads live media from the existing
`https://jsw-advisory-client-preview.pages.dev` Worker because GitHub Pages cannot
execute `/api/drive` handlers. Deploy the Worker with its public CORS response
header and the updated GitHub Pages frontend together. No additional account or
API key is needed. Local development continues to use its local endpoint.

- Events and Testimonials: add JPEG, PNG, WebP, AVIF or GIF directly inside their existing folders. HEIC/HEIF images use Google’s browser-compatible thumbnail when available. Videos are not supported by this photo viewer.
- Founders: include Joey or Shee in replacement filenames. The existing unnamed founder files are mapped by ID as fallbacks.
- Leaders: include Jason, Dexmond, Macso or Bionn in replacement filenames.
- Recognition: all folder photos are distributed round-robin across the three existing cards, with no filename prefixes required. Each card cycles through its assigned photos.
- Partners are not connected.

Folders and files must remain publicly viewable. This uses Google's public page format, not its supported Drive API, so Google changes or throttling can interrupt updates. Only files exposed in the initial public folder listing are discovered; large folders may be truncated by Google. Empty/unavailable listings retain the current bundled or displayed photos. Public Drive thumbnails are limited to 1800 pixels wide rather than downloading full originals.

## Checks

`node --test tests/public-drive.test.mjs` covers parsing, filtering, new-upload discovery after cache expiry, folder/file allowlisting and rejection of HTML masquerading as images. Live verification should check `/api/drive/events` and a returned image URL. No Google credentials are needed to perform either check.
