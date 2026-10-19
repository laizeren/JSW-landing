import { createSign } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'src/data/carousel.json');
const outputDirectory = path.join(root, 'public/images/carousel');
const allowedTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/avif', 'avif'],
]);

const serviceAccountJson = process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON;
if (!serviceAccountJson) {
  console.log('Drive sync skipped: set GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON to enable refreshes. Keeping the cached carousel images.');
  process.exit(0);
}

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const serviceAccount = JSON.parse(serviceAccountJson);
const folderId = process.env.JSW_DRIVE_CAROUSEL_FOLDER_ID || manifest.folderId;

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

async function getAccessToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const unsignedToken = `${header}.${claims}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsignedToken);
  signer.end();
  const assertion = `${unsignedToken}.${signer.sign(serviceAccount.private_key).toString('base64url')}`;
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!response.ok) throw new Error(`Google token request failed (${response.status}). Check the GitHub Actions service-account secret.`);
  return (await response.json()).access_token;
}

async function listFolderImages(accessToken) {
  const files = [];
  let pageToken;
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,md5Checksum)',
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    });
    if (pageToken) params.set('pageToken', pageToken);
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
      headers: { authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) throw new Error(`Could not list the carousel folder (${response.status}). Share it with the service account as a Viewer.`);
    const page = await response.json();
    files.push(...page.files.filter((file) => allowedTypes.has(file.mimeType)));
    pageToken = page.nextPageToken;
  } while (pageToken);
  return files;
}

async function downloadImage(file, accessToken) {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) throw new Error(`Could not download ${file.name} (${response.status}).`);
  return Buffer.from(await response.arrayBuffer());
}

await mkdir(outputDirectory, { recursive: true });
const accessToken = await getAccessToken();
const files = await listFolderImages(accessToken);
if (files.length === 0) {
  throw new Error('The Drive folder returned no supported images. Keeping the existing cache; check the folder ID and Viewer access.');
}
const previousById = new Map(manifest.images.map((image, index) => [image.id, { ...image, index }]));
files.sort((a, b) => {
  const aPrevious = previousById.get(a.id);
  const bPrevious = previousById.get(b.id);
  if (aPrevious && bPrevious) return aPrevious.index - bPrevious.index;
  if (aPrevious) return -1;
  if (bPrevious) return 1;
  return a.name.localeCompare(b.name);
});

const refreshedImages = [];
let downloadedCount = 0;
for (const file of files) {
  const extension = allowedTypes.get(file.mimeType);
  const previous = previousById.get(file.id);
  const imagePath = previous?.path || `images/carousel/photo-${file.id.slice(0, 8)}.${extension}`;
  if (!imagePath.startsWith('images/carousel/') || imagePath.includes('..')) throw new Error(`Unsafe carousel path in manifest for ${file.name}.`);
  const localPath = path.join(root, 'public', imagePath);
  const isUnchanged = previous?.md5Checksum && previous.md5Checksum === file.md5Checksum && existsSync(localPath);
  if (!isUnchanged) {
    await writeFile(localPath, await downloadImage(file, accessToken));
    downloadedCount += 1;
  }
  refreshedImages.push({
    id: file.id,
    name: file.name,
    path: imagePath,
    modifiedTime: file.modifiedTime || null,
    md5Checksum: file.md5Checksum || null,
    alt: previous?.alt || 'JSW Advisory team photo',
    caption: previous?.caption || 'THE JSW TEAM',
  });
}

const refreshedIds = new Set(refreshedImages.map((image) => image.id));
for (const previous of manifest.images) {
  if (!refreshedIds.has(previous.id) && previous.path?.startsWith('images/carousel/') && !previous.path.includes('..')) {
    const stalePath = path.join(root, 'public', previous.path);
    if (existsSync(stalePath)) await unlink(stalePath);
  }
}

await writeFile(manifestPath, `${JSON.stringify({ folderId, syncedAt: new Date().toISOString(), images: refreshedImages }, null, 2)}\n`);
console.log(`Drive carousel sync complete: ${refreshedImages.length} image(s), ${downloadedCount} downloaded.`);
