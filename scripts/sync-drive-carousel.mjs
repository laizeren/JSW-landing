import { allowedTypes, getAccessToken, listFolder, downloadImage } from './drive-client.mjs';
import { existsSync } from 'node:fs';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'src/data/carousel.json');
const outputDirectory = path.join(root, 'public/images/carousel');
const serviceAccountJson = process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON;
if (!serviceAccountJson) {
  console.log('Drive sync skipped: set GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON to enable refreshes. Keeping the cached carousel images.');
  process.exit(0);
}

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const serviceAccount = JSON.parse(serviceAccountJson);
const folderId = process.env.JSW_DRIVE_CAROUSEL_FOLDER_ID || manifest.folderId;

await mkdir(outputDirectory, { recursive: true });
const accessToken = await getAccessToken(serviceAccount);
const files = (await listFolder(folderId, accessToken)).filter(file => allowedTypes.has(file.mimeType));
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
