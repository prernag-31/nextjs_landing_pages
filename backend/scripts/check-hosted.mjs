// Non-transactional smoke check: no applicant data, SMS or CRM submission.
// An intentionally incomplete form reaches the authenticated API's database
// rate-limit RPC, then fails validation before any lead insert/provider call.
const backend='https://mba-shared-api.onrender.com';
const timeout=()=>AbortSignal.timeout(65000);
async function json(url,options={}) {
  const response=await fetch(url,{...options,redirect:'error',signal:timeout()});
  let data;try{data=await response.json();}catch{data={};}
  return {response,data};
}
for(const path of ['/health','/ready','/v1/campaigns/mba-otp/enquiry-form-submit']) {
  const {response,data}=await json(backend+path);
  console.log(JSON.stringify({check:path,http:response.status,status:data.status,message:data.message}));
}
for(const [mode,base] of [['otp','https://mba-otp-page.onrender.com'],['direct','https://mba-direct-page.onrender.com']]) {
  const page=await fetch(base,{signal:timeout()});await page.arrayBuffer();
  const headers={'Content-Type':'application/json',Origin:base,'X-Requested-With':'XMLHttpRequest'};
  const {response:context,data}=await json(base+'/api/page-context',{method:'POST',headers,body:JSON.stringify({path:'/'})});
  if(context.status!==200 || !data.CSRF) {
    console.log(JSON.stringify({page:mode,landing:page.status,session:context.status,result:'session_unavailable'}));continue;
  }
  const cookie=context.headers.getSetCookie().map(value=>value.split(';')[0]).join('; ');
  const {response:check,data:result}=await json(base+'/process/enquiry-form-submit',{
    method:'POST',headers:{...headers,Cookie:cookie},body:JSON.stringify({csrf_token:data.CSRF}),
  });
  console.log(JSON.stringify({page:mode,landing:page.status,session:context.status,http:check.status,
    authenticatedDatabasePath:check.status===400 && /valid name/i.test(result.message||''),
    message:result.message}));
}
