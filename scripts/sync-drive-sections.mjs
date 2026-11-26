import { readFile, mkdir, rename, writeFile, readdir, unlink, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import { allowedTypes, getAccessToken, listFolder, downloadImage } from './drive-client.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const settings = JSON.parse(await readFile(join(root, 'infra/github-pages/drive.auto.tfvars.json'), 'utf8'));
const folderId = process.env.JSW_DRIVE_PARENT_FOLDER_ID?.trim() || settings.drive_parent_folder_id;
if (!/^[\w-]+$/.test(folderId)) throw new Error('Expected a Drive parent folder ID.');
if (!process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON) throw new Error('Missing Drive service account credential.');

const token = await getAccessToken(JSON.parse(process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON));
const cache = join(root, 'public/images/drive-sections');
const manifest = join(root, 'src/data/drive-sections.json');
const sections = {};
const used = new Set();
const folderType = 'application/vnd.google-apps.folder';

async function atomicWrite(path, data) {
  const temp = path + '.' + randomUUID();
  await writeFile(temp, data);
  await rename(temp, path);
}

function childFolder(entries, name) {
  const matches = entries.filter(file => file.mimeType === folderType && file.name.trim().toLowerCase() === name);
  if (matches.length > 1) throw new Error('Duplicate Drive folder: ' + name);
  return matches[0];
}

await mkdir(cache, { recursive: true });
const top = await listFolder(folderId, token);
const gallery = childFolder(top, 'gallery');
const galleryFolders = gallery ? await listFolder(gallery.id, token) : [];
for (const section of ['recognition', 'founders', 'leaders', 'events', 'testimonials', 'partners']) {
  const parent = ['events', 'testimonials'].includes(section) ? galleryFolders : top;
  const folder = childFolder(parent, section);
  const files = folder ? await listFolder(folder.id, token) : [];
  const photos = files.filter(file => allowedTypes.has(file.mimeType));
  photos.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) || a.id.localeCompare(b.id));
  sections[section] = [];
  for (const file of photos) {
    const hash = createHash('sha256').update(JSON.stringify([file.id, file.md5Checksum, file.modifiedTime])).digest('hex');
    const filename = hash + '.' + allowedTypes.get(file.mimeType);
    const destination = join(cache, filename);
    const existing = await stat(destination).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!existing) await atomicWrite(destination, await downloadImage(file, token));
    sections[section].push({ name: file.name, path: 'images/drive-sections/' + filename });
    used.add(filename);
  }
}
await atomicWrite(manifest, JSON.stringify(sections, null, 2) + '\n');
for (const filename of await readdir(cache)) {
  if (/^[a-f0-9]{64}\.(jpg|png|webp|avif)$/.test(filename) && !used.has(filename)) await unlink(join(cache, filename));
}
console.log('Section images synced:', Object.fromEntries(Object.entries(sections).map(([key, photos]) => [key, photos.length])));
