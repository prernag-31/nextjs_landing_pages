import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runtimeScriptsFor} from '../lib/tracking.mjs';
import site from '../config/site.mjs';
const metadata={scripts:[{external:false,src:'/js/script.js',body:''},
 {external:true,body:"load('__GTM_ID__')"},{external:true,body:'bat.bing.net'},
 {external:true,src:'https://widget.example.invalid',body:''}]};
test('GTM loads independently without enabling other trackers or affecting form scripts',()=>{
 const scripts=runtimeScriptsFor(metadata,{EMAIL_HASH:'',PHONE_HASH:''},{...site,enableGtm:true,enableTracking:false,gtmId:'GTM-TEST123'});
 assert.equal(scripts.length,2);assert.equal(scripts[0].src,'/js/script.js');assert.equal(scripts[1].body,"load('GTM-TEST123')");
});
test('missing, placeholder or invalid container IDs do not load tracking',()=>{
 for(const gtmId of ['', 'abc','GTM-','G-TEST123',"GTM-X');alert(1)//"])
  assert.equal(runtimeScriptsFor(metadata,{},{...site,gtmId}).length,1);
 assert.equal(runtimeScriptsFor(metadata,{},{...site,enableGtm:false,gtmId:'GTM-TEST123'}).length,1);
});

test('configured container is present once on landing and thank-you pages',async()=>{
 for(const page of ['index','thankyou']) {
  const {readFile}=await import('node:fs/promises');
  const metadata=JSON.parse(await readFile(new URL(`../content/${page}.json`,import.meta.url),'utf8'));
  const scripts=runtimeScriptsFor(metadata,{EMAIL_HASH:'',PHONE_HASH:''},site);
  const gtm=scripts.filter(script=>script.body.includes('googletagmanager.com/gtm.js'));
  assert.equal(gtm.length,1);assert.ok(gtm[0].body.includes('GTM-5F6L4R7'));
 }
});