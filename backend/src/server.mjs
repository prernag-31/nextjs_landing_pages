import {createServer} from 'node:http';
import {randomUUID,createHash,timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {campaigns} from './campaigns.mjs';
import {createPostgresStore} from './postgres.mjs';
import {createPostgresPool} from './postgres-pool.mjs';
import {createService,ApiError,actions} from './service.mjs';
import {createReferralWorker} from './referral-worker.mjs';
import {visitorFromHeaders} from '../frontend-adapter/visitor-metadata.mjs';

export function createAuthenticator(tokens) {
  return (req,campaignId)=>{
    const expected=tokens[campaignId],actual=req.headers['x-mba-service-token'];
    if(typeof expected!=='string' || expected.length<32 || typeof actual!=='string' || actual.length>512)return false;
    const hash=value=>createHash('sha256').update(value).digest();
    return timingSafeEqual(hash(expected),hash(actual));
  };
}
export function createHandler({execute,registry=campaigns,logger=console.error,configured=true,authenticate=()=>false,ready=async()=>configured}) {
  return async function handle(req,res) {
    const reference=randomUUID();
    for(const [k,v] of Object.entries({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'X-Frame-Options':'DENY','Strict-Transport-Security':'max-age=31536000','Vary':'Origin'}))res.setHeader(k,v);
    const reply=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
    if(req.url==='/health' && req.method==='GET')return reply(200,{status:configured?'ok':'setup_required'});
    if(req.url==='/ready' && req.method==='GET') {
      let available=false;
      try {available=configured && await ready();}catch{}
      return reply(available?200:503,{status:available?'configured':'setup_required'});
    }
    try {
      const path=new URL(req.url,'http://local').pathname;
      const match=/^\/v1\/campaigns\/([a-z0-9-]+)\/([a-z-]+)$/.exec(path);
      const campaign=match && Object.hasOwn(registry,match[1]) && registry[match[1]];
      if(!campaign || !actions.includes(match[2]))throw new ApiError('Not found.',404);
      if(!authenticate(req,match[1]))throw new ApiError('Unauthorized.',401);
      const origin=req.headers.origin;
      if(typeof origin!=='string' || !campaign.origins.includes(origin))throw new ApiError('Forbidden.',403);
      res.setHeader('Access-Control-Allow-Origin',origin);
      if(req.method==='OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods','POST');
        res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
        res.writeHead(204);return res.end();
      }
      if(req.method!=='POST')throw new ApiError('POST required.',405);
      if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new ApiError('JSON required.',415);
      if(Number(req.headers['content-length']||0)>32768)throw new ApiError('Request too large.',413);
      let bytes=0,chunks=[];
      for await (const chunk of req) {bytes+=chunk.length;if(bytes>32768)throw new ApiError('Request too large.',413);chunks.push(chunk);}
      let body;
      try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new ApiError('Invalid JSON.');}
      if(!body || typeof body!=='object' || Array.isArray(body))throw new ApiError('Invalid request.');
      const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];
      const result=await execute({campaignId:match[1],campaign,origin,action:match[2],body,token,
        ip:req.socket.remoteAddress||'unknown',visitor:visitorFromHeaders(req.headers),reference});
      reply(200,{...result,message_type:'success',reference});
    }catch(error) {
      const known=error instanceof ApiError;
      // Never log request bodies, OTPs, provider URLs, keys or raw upstream errors.
      const stage=['database_save','sms_send','crm_capture','database_delivery_status'].includes(error.stage)?error.stage:'request';
      const storageCode=/^POSTGRES_(UNAVAILABLE|SCHEMA_REQUIRED|CHECKPOINT_FAILED)$/.test(error.code||'')?error.code:null;
      logger(JSON.stringify({event:'form_request_failed',reference,stage,code:known?'REQUEST_REJECTED':storageCode|| (error.message==='CONFIGURATION_REQUIRED'?'CONFIGURATION_REQUIRED':'SERVICE_FAILURE'),status:known?error.status:503}));
      reply(known?error.status:503,{status:false,message:(known?error.message:'Unable to complete this request. Contact support before retrying.')+(known && [400,422].includes(error.status)?'':' Reference: '+reference),message_type:'error',reference});
    }
  };
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {OTP_HASH_SECRET}=process.env;
  const tokens={'bvdu-otp':process.env.BVDU_OTP_API_TOKEN};
  let configured=false;
  let store;
  let runReferrals;
  let execute=async()=>{throw new ApiError('Submission service setup is pending. Please contact the site administrator.',503);};
  // Dedicated package requires only the BVDU OTP campaign token.
  if((process.env.STORAGE_DRIVER||'postgres')==='postgres' && (OTP_HASH_SECRET||'').length>=32 && (tokens['bvdu-otp']||'').length>=32) {
    try {
      store=createPostgresStore({pool:await createPostgresPool()});
      execute=createService({store,secret:OTP_HASH_SECRET});configured=true;
      if(process.env.REFERRAL_WORKER_ENABLED==='true')runReferrals=createReferralWorker({store});
    }catch{console.error(JSON.stringify({event:'backend_configuration_invalid'}));}
  }
  const server=createServer(createHandler({execute,configured,authenticate:createAuthenticator(tokens),ready:()=>store?.ready()}));
  server.requestTimeout=15000;server.headersTimeout=10000;
  server.listen(Number(process.env.PORT||4100),'127.0.0.1',()=>console.info(JSON.stringify({event:configured?'backend_initialized':'backend_setup_required'})));
  let running=false;
  let draining=false,activeTick=Promise.resolve();
  const tick=()=>{if(!runReferrals||running||draining)return;running=true;activeTick=(async()=>{try{await runReferrals();}catch{console.error(JSON.stringify({event:'referral_worker_unavailable'}));}finally{running=false;}})();};
  const timer=setInterval(tick,30000);timer.unref();void tick();
  const shutdown=()=>{
    if(draining)return;draining=true;clearInterval(timer);
    const deadline=setTimeout(()=>process.exit(1),30000);deadline.unref();
    server.close(async()=>{try{await activeTick;await store?.close();}finally{clearTimeout(deadline);}});
    server.closeIdleConnections();
  };
  process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
}
