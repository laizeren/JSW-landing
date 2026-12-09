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
