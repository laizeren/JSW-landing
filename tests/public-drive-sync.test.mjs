import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { syncPublicDrive, canonicalName } from '../scripts/sync-public-drive.mjs';
import { folders } from '../scripts/public-drive.mjs';
const page = rows => `window['_DRIVE_ivd'] = '${Array.from(JSON.stringify([rows]), c => '\\u' + c.charCodeAt(0).toString(16).padStart(4,'0')).join('')}';`;
test('public sync produces static assets, canonical names, and preserves manifest on failure', async () => {
 const root = await mkdtemp(join(tmpdir(), 'jsw-drive-test-'));
 try {
  await mkdir(join(root,'src/data'),{recursive:true});
  const manifest=join(root,'src/data/drive-sections.json');
  const initial=Object.fromEntries([...Object.keys(folders),'partners'].map(k=>[k,[]]));
  await writeFile(manifest,JSON.stringify(initial));
  let fail=false;
  const get=async url=> {
   if(url.includes('/thumbnail'))return new Response(fail?'login':'image bytes',{headers:{'content-type':fail?'text/html':'image/jpeg'}});
   const id=new URL(url).pathname.split('/').pop();
   return new Response(page([['photo',[id],'Jason.JPG','image/jpeg',0,0,0,0,0,1]]));
  };
  await syncPublicDrive(root,get);
  const saved=await readFile(manifest,'utf8');const data=JSON.parse(saved);
  assert.equal(data.leaders[0].name,'jason-chia.jpg');
  assert.match(data.recognition[0].path,/^images\/drive-public\/.*\.jpg$/);
  assert.equal((await readFile(join(root,'public',data.recognition[0].path))).toString(),'image bytes');
  fail=true;await assert.rejects(syncPublicDrive(root,get),/Invalid image response/);
  assert.equal(await readFile(manifest,'utf8'),saved);
  assert.equal(canonicalName({id:'x',name:'DSC07460.jpg'}),'leaders-group.jpg');
  assert.equal(canonicalName({id:'1xfmOsCwZuefVzwAo68pbMm4yAxG40q8w',name:'unnamed.jpg'}),'SheeWuen.jpg');
 } finally {await rm(root,{recursive:true,force:true});}
});
