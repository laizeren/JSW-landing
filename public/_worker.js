// Cloudflare Pages advanced-mode Worker. Public Drive only: no credentials or API keys.
export const folders = {
  events: '1zoRDrDSVJOY6n5kRJgLC_MiCNes8td1H',
  testimonials: '1J4t9i4svMJb0MqUtdC9AX6Oo3RrNFITJ',
  founders: '1s-fkq9a5ToUVLSXgP_h5O0gQ4rIJrHTv',
  leaders: '1pazz9xLOLtLWTd4_kzVMHJtTWtd2-fcq',
  recognition: '1SsNUndzgQ1MfagiN0DGO9YvtdagYSLv5',
};
// Parse data, never execute scripts supplied by the public Drive page.
export function parsePublicFolder(html, folderId) {
  const raw = html.match(/window\['_DRIVE_ivd'\]\s*=\s*'((?:\\.|[^'\\])*)'/)?.[1];
  if (!raw) throw new Error('Public folder listing unavailable');
  const decoded = raw.replace(/\\x([0-9a-f]{2})|\\u([0-9a-f]{4})|\\(.)/gi,
    (_, hex, unicode, char) => hex || unicode
      ? String.fromCharCode(parseInt(hex || unicode, 16))
      : ({n: '\n', r: '\r', t: '\t'}[char] ?? char));
  const data = JSON.parse(decoded);
  if (!Array.isArray(data[0])) throw new Error('Unexpected public folder format');
  return data[0].filter(row => Array.isArray(row) && /^[\w-]+$/.test(row[0]) &&
    Array.isArray(row[1]) && row[1].includes(folderId) && typeof row[2] === 'string' &&
    /^image\/(jpeg|png|webp|avif|gif|heic|heif)$/.test(row[3]))
    .map(row => ({id: row[0], name: row[2], mimeType: row[3], modifiedTime: String(row[9] || row[10] || 0)}))
    .sort((a, b) => Number(b.modifiedTime) - Number(a.modifiedTime) || a.id.localeCompare(b.id));
}
const listings = new Map();
export async function listPhotos(section) {
  if (!Object.hasOwn(folders, section)) throw new Error('Unknown folder');
  const previous = listings.get(section);
  if (previous && previous.expires > Date.now()) return previous.files;
  const response = await fetch(`https://drive.google.com/drive/folders/${folders[section]}?hl=en`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Public folder unavailable');
  const files = parsePublicFolder(await response.text(), folders[section]);
  listings.set(section, {files, expires: Date.now() + 60000});
  return files;
}
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/drive/')) return env.ASSETS.fetch(request);
    if (request.method !== 'GET') return new Response('Method not allowed', {status: 405});
    const [, , , section, id] = url.pathname.split('/');
    if (!Object.hasOwn(folders, section)) return new Response('Not found', {status: 404});
    const cache = globalThis.caches?.default;
    const cached = await cache?.match(request);
    if (cached) {
      const response = new Response(cached.body, cached);
      response.headers.set('Access-Control-Allow-Origin', '*');
      return response;
    }
    try {
      const files = await listPhotos(section);
      let result;
      if (id) {
        const file = files.find(file => file.id === id);
        if (!file) return new Response('Not found', {status: 404});
        const media = new URL('https://drive.google.com/thumbnail');
        media.search = new URLSearchParams({id, sz: 'w1800'}).toString();
        const response = await fetch(media, {signal: AbortSignal.timeout(15000)});
        const contentType = response.headers.get('Content-Type') || '';
        if (!response.ok || !/^image\/(jpeg|png|webp|avif|gif)(;|$)/i.test(contentType)) throw new Error('Drive image unavailable');
        result = new Response(response.body, {headers: {'Content-Type': contentType, 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff'}});
      } else {
        result = Response.json(files.map(file => ({id: file.id, name: file.name, src: `/api/drive/${section}/${file.id}?v=${encodeURIComponent(file.modifiedTime)}`})), {headers: {'Cache-Control': 'public, max-age=60'}});
      }
      // These are already-public photos; allow the GitHub Pages custom domain to read them.
      result.headers.set('Access-Control-Allow-Origin', '*');
      if (cache) ctx.waitUntil(cache.put(request, result.clone()));
      return result;
    } catch {
      return Response.json({error: 'Live media temporarily unavailable'}, {status: 502});
    }
  },
};
