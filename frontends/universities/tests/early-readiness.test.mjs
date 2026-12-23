import {test} from 'node:test';
import assert from 'node:assert/strict';
test('early wake-up uses only a health GET and exposes no configuration',async()=>{
 const original=globalThis.fetch,base=process.env.MBA_API_BASE_URL,calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return {ok:true,headers:new Headers({'content-type':'application/json'}),json:async()=>({status:'configured'})};};
 process.env.MBA_API_BASE_URL='https://synthetic.example.invalid';
 const {default:handler}=await import('../pages/api/readiness.js');
 const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.code=code;return this;},json(body){this.body=body;return this;}});
 try {
  const rejected=response();await handler({method:'POST'},rejected);assert.equal(rejected.code,405);assert.equal(calls.length,0);
  const accepted=response();await handler({method:'GET'},accepted);assert.deepEqual(accepted.body,{ready:true});assert.equal(accepted.headers['Cache-Control'],'no-store');assert.equal(calls[0].url,'https://synthetic.example.invalid/ready');assert.equal(calls[0].options.method,'GET');assert.equal(calls[0].options.body,undefined);
 } finally {globalThis.fetch=original;if(base===undefined)delete process.env.MBA_API_BASE_URL;else process.env.MBA_API_BASE_URL=base;}
});
