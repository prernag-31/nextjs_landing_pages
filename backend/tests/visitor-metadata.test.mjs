import {test} from 'node:test';
import assert from 'node:assert/strict';
import {visitorIp,visitorMetadata,visitorFromHeaders,visitorHeaders,normalizeVisitorContext} from '../frontend-adapter/visitor-metadata.mjs';
import {createForwarder} from '../frontend-adapter/shared-forwarder.mjs';
import {validateLead} from '../src/lead-validation.mjs';
import {lsqPayload} from '../src/providers/lead-mapping.mjs';

const request=(ip,forwarded)=>({socket:{remoteAddress:ip},headers:{'x-forwarded-for':forwarded}});
test('visitor IP fails closed without verified proxy trust and ignores attacker-controlled hops',()=>{
 assert.equal(visitorIp(request('10.0.0.2','8.8.8.8')),null);
 assert.equal(visitorIp(request('8.8.8.8','1.1.1.1')),null);
 assert.equal(visitorIp(request('8.8.8.8','1.1.1.1'),'',true),'8.8.8.8');
 assert.equal(visitorIp(request('10.0.0.2','9.9.9.9, 8.8.8.8'),'10.0.0.0/8'),'8.8.8.8');
 assert.equal(visitorIp(request('10.0.0.2','8.8.8.8, 10.0.0.3'),'10.0.0.0/8'),'8.8.8.8');
 assert.equal(visitorIp(request('::ffff:10.0.0.2','2001:4860:4860::8888'),'10.0.0.0/8'),'2001:4860:4860::8888');
 for(const cidr of ['0.0.0.0/0','bad','10.0.0.0/-1','10.0.0.0/33'])assert.equal(visitorIp(request('10.0.0.2','8.8.8.8'),cidr),null);
 for(const forwarded of ['127.0.0.1','bad','8.8.8.8:123','fe80::1%eth0','::ffff:7f00:1','8.8.8.8\r\nFake: value',Array(18).fill('8.8.8.8').join(',')])assert.equal(visitorIp(request('10.0.0.2',forwarded),'10.0.0.0/8'),null);
 assert.equal(visitorIp(request('1.1.1.1','8.8.8.8'),'10.0.0.0/8'),null);
});
test('device and OS are coarse bounded request hints, never a stored raw User-Agent',()=>{
 for(const [ua,device,os] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile','mobile','iOS'],['Mozilla/5.0 (Linux; Android 13) AppleWebKit','tablet','Android'],['Mozilla/5.0 (Windows NT 10.0) Chrome','desktop','Windows'],['Mozilla/5.0 (iPad; CPU OS 17_0)','tablet','iOS']])assert.deepEqual(visitorMetadata({headers:{'user-agent':ua}}),{ip:null,device,os});
 for(const ua of [undefined,'x'.repeat(1025),'Windows\r\n'])assert.deepEqual(visitorMetadata({headers:{'user-agent':ua}}),{ip:null,device:null,os:null});
 assert.deepEqual(visitorFromHeaders({'x-mba-visitor-ip':'bad','x-mba-visitor-device':'injected','x-mba-visitor-os':'injected'}),{ip:null,device:null,os:null,visitor_ip_source:'unknown',visitor_ip_trusted:false});
});
test('PHP-style public fallback is labelled reporting-only; verified chain overrides forged candidates',()=>{
 const req={...request('10.0.0.2','8.8.8.8'),headers:{'cf-connecting-ip':'1.1.1.1','x-forwarded-for':'8.8.8.8','x-real-ip':'9.9.9.9'}};
 const read=cidrs=>{const h=visitorHeaders(req,cidrs);return visitorFromHeaders(Object.fromEntries(Object.entries(h).map(([k,v])=>[k.toLowerCase(),v])));};
 assert.deepEqual(read(),{ip:'1.1.1.1',device:null,os:null,visitor_ip_source:'unverified_cf_header',visitor_ip_trusted:false});
 assert.deepEqual(read('10.0.0.0/8'),{ip:'8.8.8.8',device:null,os:null,visitor_ip_source:'trusted_proxy',visitor_ip_trusted:true});
 delete req.headers['cf-connecting-ip'];assert.equal(read().visitor_ip_source,'unverified_forwarded');
 req.headers['x-forwarded-for']='127.0.0.1, bad';assert.equal(read().ip,'9.9.9.9');assert.equal(read().visitor_ip_trusted,false);
 req.headers['x-real-ip']='private';assert.equal(read().ip,null);
 req.socket.remoteAddress='8.8.4.4';assert.equal(read().visitor_ip_source,'unverified_peer');
 assert.equal(normalizeVisitorContext({ip:'8.8.8.8',visitor_ip_source:'unverified_forwarded',visitor_ip_trusted:true}).visitor_ip_trusted,false);
 assert.equal(normalizeVisitorContext({ip:'8.8.8.8',visitor_ip_source:'injected',visitor_ip_trusted:true}).visitor_ip_trusted,false);
});
test('frontend strips browser metadata before hashing and forwards only request-derived hints',async()=>{
 const session={csrf:'synthetic-csrf'},calls=[];
 const handler=createForwarder({getSession:()=>session,sameToken:(a,b)=>a===b,rateLimit:()=>true,trustedProxyCidrs:'10.0.0.0/8',settings:{apiBaseUrl:'http://127.0.0.1:4100',campaignId:'bvdu-direct'},getServiceToken:()=> 'synthetic-service-token-with-more-than-32-characters',fetcher:async(url,options)=>{calls.push(options);return{status:200,json:async()=>({status:true})};}});
 const req={...request('10.0.0.2','8.8.8.8'),method:'POST',query:{action:'enquiry-form-submit'},body:{csrf_token:'synthetic-csrf',name:'Example',ip:'1.1.1.1',device:'fake',os:'fake',user_agent:'fake'},headers:{origin:'https://page.invalid',host:'page.invalid','x-requested-with':'XMLHttpRequest','x-forwarded-for':'8.8.8.8','user-agent':'Windows NT 10.0'}};
 const res=()=>({setHeader(){},status(){return this},json(){}});
 await handler(req,res());const first=JSON.parse(calls[0].body);
 assert.equal(first.ip,undefined);assert.equal(first.device,undefined);assert.equal(first.os,undefined);assert.equal(first.user_agent,undefined);
 assert.equal(calls[0].headers['X-MBA-Visitor-ip'],'8.8.8.8');assert.equal(calls[0].headers['X-MBA-Visitor-device'],'desktop');
 req.body.ip='9.9.9.9';await handler(req,res());assert.equal(JSON.parse(calls[1].body).request_id,first.request_id);
});
test('bounded client hints fall back safely and mobile/tablet signals precede generic desktop hints',()=>{
 const read=(platform,mobile,ua='')=>visitorMetadata({headers:{'sec-ch-ua-platform':platform,'sec-ch-ua-mobile':mobile,'user-agent':ua}});
 assert.deepEqual(read('"Android"','?1'),{ip:null,device:'mobile',os:'Android'});
 assert.deepEqual(read('"Android"','?0'),{ip:null,device:'tablet',os:'Android'});
 assert.deepEqual(read('"Chrome OS"','?0'),{ip:null,device:'desktop',os:'ChromeOS'});
 assert.deepEqual(read('"Windows"','?1','Mozilla Android Mobile'),{ip:null,device:'mobile',os:'Android'});
 assert.deepEqual(read('"Linux"','?0','Mozilla iPad'),{ip:null,device:'tablet',os:'iOS'});
 assert.deepEqual(read('"Windows"','?1','Mozilla iPhone Mobile'),{ip:null,device:'mobile',os:'iOS'});
 for(const platform of ['"Unknown"','"Injected"','x'.repeat(1000),['"Windows"'],'"Windows"\r\n'])assert.deepEqual(read(platform,'invalid'),{ip:null,device:null,os:null});
 assert.deepEqual(read(undefined,undefined,'Mozilla Macintosh Mac OS X'),{ip:null,device:'desktop',os:'macOS'});
});
test('input allowlist removes metadata and unexpected fields without changing valid LSQ fields',()=>{
 const lead={name:'Example Learner',phone:'9876543210',email:'example@invalid.test',terms:'yes',university:'BVDU',program:'MBA',page_url:'https://example.invalid/'};
 const clean=validateLead(lead,'popup'),extra=validateLead({...lead,ip:'1.1.1.1',device:'fake',os:'fake',unexpected:'ignored'},'popup');assert.deepEqual(extra,clean);assert.deepEqual(lsqPayload(extra),lsqPayload(clean));
 assert.deepEqual(lsqPayload({...clean,ip:'8.8.8.8',device:'mobile',os:'Android'}),lsqPayload(clean));
 assert.throws(()=>validateLead(JSON.parse('{"constructor":"bad"}'),'popup'),/field name/);
 assert.throws(()=>validateLead({...lead,terms:'no'},'popup'),/Terms/);
});
