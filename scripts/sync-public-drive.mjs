import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { folders, parsePublicFolder } from './public-drive.mjs';

const aliases = {
  'JoeyLai.jpg': ['joey', '1sCMa2NM4-kYg-Oh4JGozgp0t3ZXZbeOf'],
  'SheeWuen.jpg': ['shee', '1xfmOsCwZuefVzwAo68pbMm4yAxG40q8w'],
  'jason-chia.jpg': ['jason'], 'dexmond-wong.jpg': ['dexmond'],
  'macso-chow.jpg': ['macso'], 'bionn-yu.jpg': ['bionn'],
  'leaders-group.jpg': ['dsc07460', '1da-dehzu28JAzM7D-mFIKCwqbsLlumLW'],
};
export function canonicalName(file) {
  return Object.entries(aliases).find(([, values]) => values.some(value =>
    file.id === value || file.name.toLowerCase().includes(value)))?.[0] || file.name;
}
async function request(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response;
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
}
export async function syncPublicDrive(root, get = request) {
  const manifest = join(root, 'src/data/drive-sections.json');
  const sections = JSON.parse(await readFile(manifest, 'utf8'));
  const directory = join(root, 'public/images/drive-public');
  await mkdir(directory, { recursive: true });
  for (const [section, id] of Object.entries(folders)) {
    const listing = await get(`https://drive.google.com/drive/folders/${id}?hl=en`);
    const files = parsePublicFolder(await listing.text(), id);
    if (!files.length) throw new Error(`No public photos found in ${section}; refusing to replace the working site`);
    const photos = [];
    for (const file of files) {
      const response = await get(`https://drive.google.com/thumbnail?id=${file.id}&sz=w1800`);
      const type = response.headers.get('content-type')?.split(';')[0].toLowerCase();
      const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' }[type];
      if (!extension) throw new Error(`Invalid image response for ${file.name}: ${type}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!bytes.length) throw new Error(`Empty image: ${file.name}`);
      const filename = createHash('sha256').update(bytes).digest('hex') + '.' + extension;
      await writeFile(join(directory, filename), bytes);
      photos.push({name: ['founders','leaders'].includes(section) ? canonicalName(file) : file.name, path: 'images/drive-public/' + filename});
    }
    // Newest matching portrait wins, with existing portraits retained if unnamed replacements appear.
    if (['founders','leaders'].includes(section)) {
      sections[section] = [...photos, ...sections[section]].filter((photo, index, all) => all.findIndex(p => p.name === photo.name) === index);
    } else sections[section] = photos;
    console.log(`${section}: ${photos.length} public photos`);
  }
  // A failure above leaves the previous manifest and published deployment intact.
  await writeFile(manifest + '.tmp', JSON.stringify(sections, null, 2) + '\n');
  await rename(manifest + '.tmp', manifest);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await syncPublicDrive(fileURLToPath(new URL('../', import.meta.url)));
}
