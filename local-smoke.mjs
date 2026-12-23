import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3502'],{stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
try{await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Startup timeout')),20000);child.on('exit',()=>{clearTimeout(timer);reject(Error('Server exited'));});const poll=setInterval(()=>{if(output.includes('Ready')){clearInterval(poll);clearTimeout(timer);resolve();}},100);});
const base='http://127.0.0.1:3502';for(const p of ['/bvdu/mba/otp','/bvdu/img/favicon.png','/api/health'])assert.equal((await fetch(base+p)).status,200,p);
for(const p of ['/amrita/mba/otp','/bvdu/mba/nonotp','/api/campaigns/mba-otp/context'])assert.equal((await fetch(base+p)).status,404,p);
for(const [p,target] of [['/','/bvdu/mba/otp'],['/bvdu/mba/otp/thankyou','/bvdu/mba/otp']]){const r=await fetch(base+p,{redirect:'manual'});assert([307,308].includes(r.status));assert.equal(r.headers.get('location'),target);}
const html=await (await fetch(base+'/bvdu/mba/otp')).text();assert(html.includes('bvdu-apply-heading'));assert(html.includes('/bvdu/img/favicon.png'));console.log('Production smoke passed: landing/icon/health 200; other campaigns 404; root and unauthenticated thank-you redirect correctly. No submission/provider calls.');
}finally{child.kill();}
