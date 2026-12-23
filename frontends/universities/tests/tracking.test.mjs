import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {pageData} from '../lib/pages.mjs';
import {campaigns} from '../config/campaigns.mjs';
test('BVDU landing and thank-you enable one approved GTM loader without other trackers',async()=>{
 const cwd=process.cwd();process.chdir(fileURLToPath(new URL('..',import.meta.url)));
 try { for(const page of ['index','thankyou']) {
  for(const variant of ['otp']) {
   const id=variant==='otp'?'bvdu-otp':'bvdu-direct';
   const {scripts}=await pageData(id,campaigns[id],page==='thankyou');
   const loaders=scripts.filter(s=>s.body.includes('googletagmanager.com/gtm.js'));
   assert.equal(loaders.length,1,`${variant}/${page}`);assert.ok(loaders[0].body.includes('GTM-5F6L4R7'));
   assert.doesNotMatch(JSON.stringify(scripts),/__GTM_ID__|bat.bing.net|Tawk_API/);
  }
 }} finally {process.chdir(cwd);}
});
