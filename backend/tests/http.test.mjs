import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHandler,createAuthenticator} from '../src/server.mjs';
import {createStore} from '../src/supabase.mjs';
test('unconfigured deployment is explicit and does not claim submission readiness',async()=>{
 const server=createServer(createHandler({configured:false,execute:async()=>{throw Error('must not run');}}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try {
  const base=`http://127.0.0.1:${server.address().port}`;
  assert.equal((await (await fetch(base+'/health')).json()).status,'setup_required');
  assert.equal((await fetch(base+'/ready')).status,503);
 }finally{await new Promise(r=>server.close(r));}
});
test('HTTP boundary rejects unknown origins, oversized JSON and malformed payload without leaking data',async()=>{
 let calls=0;const logs=[];
 const server=createServer(createHandler({authenticate:createAuthenticator({demo:'synthetic-service-token-for-http-tests'}),registry:{demo:{origins:['https://page.example.invalid']}},execute:async()=>{calls++;throw Error('synthetic-private-key');},logger:s=>logs.push(s)}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try {
  const base=`http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(base+'/health')).status,200);
  const url=base+'/v1/campaigns/demo/enquiry-form-submit';
  const options={method:'POST',headers:{Origin:'https://page.example.invalid','Content-Type':'application/json','X-MBA-Service-Token':'synthetic-service-token-for-http-tests'},body:'{}'};
  assert.equal((await fetch(url,{...options,headers:{Origin:'https://page.example.invalid','Content-Type':'application/json'}})).status,401);
  assert.equal((await fetch(url,{...options,headers:{...options.headers,Origin:'https://evil.invalid'}})).status,403);
  const validation = await fetch(url,{...options,body:'['});
  assert.equal(validation.status,400);
  const validationBody = await validation.json();
  assert.equal(validationBody.message,'Invalid JSON.');
  assert.ok(validationBody.reference);
  assert.ok(logs.some(line=>JSON.parse(line).reference===validationBody.reference));
  assert.equal((await fetch(url,{...options,body:JSON.stringify({value:'x'.repeat(33000)})})).status,413);
  const failed=await fetch(url,options);assert.equal(failed.status,503);assert.doesNotMatch(await failed.text(),/synthetic-private-key/);
  assert.doesNotMatch(logs.join(''),/synthetic-private-key/);assert.equal(calls,1);
  assert.equal(failed.headers.get('cache-control'),'no-store');
 }finally{await new Promise(r=>server.close(r));}
});
test('service tokens are mandatory, compared safely and isolated to each campaign',()=>{
 const authenticate=createAuthenticator({'mba-otp':'otp-synthetic-token-with-more-than-32-characters','mba-direct':'direct-synthetic-token-with-more-than-32-characters'});
 assert.equal(authenticate({headers:{}},'mba-otp'),false);
 assert.equal(authenticate({headers:{'x-mba-service-token':'wrong'}},'mba-otp'),false);
 assert.equal(authenticate({headers:{'x-mba-service-token':'otp-synthetic-token-with-more-than-32-characters'}},'mba-otp'),true);
 assert.equal(authenticate({headers:{'x-mba-service-token':'otp-synthetic-token-with-more-than-32-characters'}},'mba-direct'),false);
});
test('Supabase new secret keys stay in API headers and no secret reaches request URLs/errors',async()=>{
 let seen;
 const store=createStore({url:'https://project.example.invalid',key:'sb_secret_synthetic',fetcher:async(url,options)=>{seen={url:String(url),options};return {ok:true,status:200,json:async()=>true};}});
 assert.equal(await store.limit('hashed-session'),true);assert.doesNotMatch(seen.url,/sb_secret/);assert.equal(seen.options.headers.apikey,'sb_secret_synthetic');assert.equal(seen.options.headers.Authorization,undefined);
 const broken=createStore({url:'https://project.example.invalid',key:'synthetic',fetcher:async()=>({ok:false,status:401})});await assert.rejects(broken.limit('hash'),/STORAGE_UNAVAILABLE/);
 await assert.rejects(broken.limit('hash'),error=>error.code==='SUPABASE_HTTP_401' && !error.message.includes('synthetic'));
});
test('Supabase project and dashboard REST URLs normalize safely without changing credentials',async()=>{
 for(const url of ['https://project.example.invalid','https://project.example.invalid/rest/v1/','  "https://project.example.invalid/rest/v1"  ']){
  let observed;
  const store=createStore({url,key:'sb_secret_synthetic',fetcher:async(path)=>{observed=String(path);return {ok:true,status:200,json:async()=>true};}});
  await store.limit('hash');assert.equal(observed,'https://project.example.invalid/rest/v1/rpc/mba_rate_limit');
 }
 for(const url of ['http://project.example.invalid','https://project.example.invalid/dashboard','https://user:pass@project.example.invalid','https://project.example.invalid?key=synthetic'])assert.throws(()=>createStore({url,key:'synthetic'}));
});
