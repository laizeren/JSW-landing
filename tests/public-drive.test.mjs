import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker, {parsePublicFolder, folders} from '../public/_worker.js';
const page = rows => `window['_DRIVE_ivd'] = '${Array.from(JSON.stringify([rows]), char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')).join('')}';`;
const row = (id, name, type = 'image/jpeg', parent = folders.events, time = 1) => [id, [parent], name, type, 0, null, 0, 0, 0, time];
test('parses escaped names; filters folders, unsupported files and unrelated parents', () => {
  const result = parsePublicFolder(page([
    row('first', "Joey's \\\"photo\\\".jpg"), row('second', 'new.jpg', 'image/jpeg', folders.events, 2),
    row('video', 'x.mp4', 'video/mp4'), row('foreign', 'x.jpg', 'image/jpeg', 'other'),
  ]), folders.events);
  assert.deepEqual(result.map(x => x.id), ['second','first']);
  assert.equal(result[1].name, "Joey's \\\"photo\\\".jpg");
  assert.throws(() => parsePublicFolder('<html>Sign in</html>', folders.events));
});
test('new public uploads are discovered after cache expiry; media is allowlisted', async () => {
  const originalFetch = globalThis.fetch, originalNow = Date.now;
  let now = 1000, uploaded = false;
  Date.now = () => now;
  globalThis.fetch = async url => String(url).includes('/thumbnail')
    ? new Response('<html>Sign in</html>', {headers: {'Content-Type':'text/html'}})
    : new Response(page([row('first','first.jpg'), ...(uploaded ? [row('new','new.jpg')] : [])]));
  const get = path => worker.fetch(new Request(`https://site/api/drive/${path}`), {}, {});
  try {
    const listing = await get('events');
    assert.equal(listing.headers.get('Access-Control-Allow-Origin'), '*');
    assert.equal((await listing.json()).length,1);
    uploaded = true; now += 61000;
    assert.equal((await (await get('events')).json()).length,2);
    assert.equal((await get('unknown')).status,404);
    assert.equal((await get('events/not-in-folder')).status,404);
    assert.equal((await get('events/first')).status,502);
  } finally { globalThis.fetch = originalFetch; Date.now = originalNow; }
});
