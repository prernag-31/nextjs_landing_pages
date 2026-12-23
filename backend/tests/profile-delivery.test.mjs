import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';
import {createFollowupProvider,profileCaptureFields} from '../src/providers/followup.mjs';

const id='11111111-1111-4111-8111-111111111111';
const origin='https://page.example.invalid';
const payload={fname:'Parent Example',phone:'9876543210',email:'parent@example.invalid',university:'Bharati Vidyapeeth',program:'MBA',page_url:origin,utm_source:'Website'};
const lead={ProspectID:id,Phone:payload.phone,EmailAddress:payload.email};
const fields={mx_Age:'25-34',mx_Education:'Commerce',mx_Message:'Highest education: Graduate'};

for(const scenario of ['confirmed','mismatch','readback_rate_limit','wrong_lead','wrong_email',
  'capture_new_lead','capture_wrong_id','capture_missing_id','capture_unknown_creation','capture_timeout']) {
  test(`profile ${scenario}: sent requires same-lead readback and retries never repeat writes`,async()=>{
    let record,writes=0,reads=0;const logs=[];
    const provider=createFollowupProvider({
      env:{LSQ_API_BASE_URL:'https://example.invalid/v2/',LSQ_ACCESS_KEY:'synthetic',LSQ_SECRET_KEY:'synthetic'},
      fetcher:async(url,options)=>{
        if(url.pathname.endsWith('/RetrieveLeadByPhoneNumber'))return {ok:true,json:async()=>[lead]};
        if(url.pathname.endsWith('/Lead.Capture')){
          writes++;assert.equal(options.method,'POST');
          assert.deepEqual(JSON.parse(options.body),profileCaptureFields({age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'},payload,id));
          if(scenario==='capture_timeout')throw Error('synthetic uncertain provider write');
          const Message={RelatedId:id,IsCreated:false};
          if(scenario==='capture_new_lead')Message.IsCreated=true;
          if(scenario==='capture_wrong_id')Message.RelatedId='22222222-2222-4222-8222-222222222222';
          if(scenario==='capture_missing_id')delete Message.RelatedId;
          if(scenario==='capture_unknown_creation')delete Message.IsCreated;
          return {ok:true,json:async()=>({Status:'Success',Message})};
        }
        assert(url.pathname.endsWith('/Leads.GetById'));assert.equal(options.method,'GET');reads++;
        if(scenario==='readback_rate_limit')return {ok:false,status:429};
        const current={...lead,...fields};
        if(scenario==='mismatch')current.mx_Age='35+';
        if(scenario==='wrong_lead')current.ProspectID='22222222-2222-4222-8222-222222222222';
        if(scenario==='wrong_email')current.EmailAddress='someone-else@example.invalid';
        return {ok:true,json:async()=>[current]};
      },
    });
    const store={limit:async()=>true,get:async()=>({id,payload,delivery:'sent',otp_required:true,otp_verified:true}),
      beginFollowup:async p=>record||=( {id,payload:p.p_payload,delivery:'pending'} ),
      claimFollowup:async()=>{if(record.delivery!=='pending')return false;record.delivery='sending';return true;},
      finishFollowup:async(_,state,code)=>{record.delivery=state;record.last_error=code;},
      followupContext:async()=>({profile_completed:true,seconds_remaining:0}),profileDelivery:async()=>record.delivery,
    };
    const execute=createService({store,secret:'synthetic-secret',check:()=>{},followup:provider,log:s=>logs.push(s)});
    const request={campaignId:'bvdu-otp',campaign:{origins:[origin],otpRequired:true},origin,token:'a'.repeat(64),ip:'synthetic',reference:id,
      action:'lead-profile-submit',body:{submission_id:id,request_id:id,age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'}};
    const result=await execute(request);
    assert.equal(writes,1);assert.equal(reads,scenario.startsWith('capture_')?0:1);
    assert.equal(record.delivery,scenario==='confirmed'?'sent':'review');
    assert.equal(result.profile_delivery,scenario==='confirmed'?'confirmed':'saved');
    assert.equal(result.profile_saved,true);
    if(scenario!=='confirmed'){
      assert.match(result.message,/taking longer/);
      assert.doesNotMatch(JSON.stringify(result),/CRM_|429|review|reference|example\.invalid/);
      assert.equal(JSON.parse(logs[0]).stage,scenario.startsWith('capture_')?'profile_capture':'profile_verification');
    }
    const again=await execute(request);
    assert.equal(again.profile_delivery,result.profile_delivery);assert.equal(writes,1);
    const context=await execute({...request,action:'followup-context',body:{submission_id:id}});
    assert.equal(context.profile_delivery,result.profile_delivery);assert.equal(writes,1);
  });
}

test('lookup email mismatch blocks all writes before updating an unrelated lead',async()=>{
  let calls=0;
  const send=createFollowupProvider({env:{LSQ_API_BASE_URL:'https://example.invalid/v2/'},fetcher:async()=>{
    calls++;return {ok:true,json:async()=>[{...lead,EmailAddress:'someone-else@example.invalid'}]};
  }});
  await assert.rejects(send('profile',{age:'25-34'},{payload}),/CRM_ORIGINAL_UNCONFIRMED/);
  assert.equal(calls,1);
});

test('missing or ambiguous original lead never reaches the capture endpoint',async()=>{
  for(const rows of [[],[lead,lead]]){
    let calls=0;
    const send=createFollowupProvider({env:{LSQ_API_BASE_URL:'https://example.invalid/v2/'},fetcher:async(url,opts)=>{
      calls++;assert.equal(opts.method,'GET');return {ok:true,json:async()=>rows};
    }});
    await assert.rejects(send('profile',{age:'25-34'},{payload}),/CRM_ORIGINAL_UNCONFIRMED/);
    assert.equal(calls,1);
  }
});

test('capture profile keeps the original PHP field names/values and adds only the verified lead ID',()=>{
  const parent={fname:'Parent Example',email:'parent@example.invalid',phone:'9876543210',page_url:origin,
    utm_source:'google',utm_campaign:'campaign',utm_id:'id',utm_content:'content',utm_medium:'cpc',utm_term:'term',
    university:'Bharati Vidyapeeth',program:'MBA',location:'Mumbai',gclid:'synthetic-click'};
  const result=Object.fromEntries(profileCaptureFields({age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'},parent,id).map(f=>[f.Attribute,f.Value]));
  assert.deepEqual(result,{
    SearchBy:'Phone',FirstName:'Parent Example',EmailAddress:'parent@example.invalid',Phone:'9876543210',Company:'',
    mx_Website_Campaign:origin,mx_Custom_47:'Google',Source:'Google',mx_Secondary_Lead_Source:'Google',
    mx_Source_Campaign:'campaign',mx_UTM_ID:'id',SourceContent:'content',SourceMedium:'cpc',mx_Source_Term:'term',
    mx_SubSource:'',mx_University:'Bharati Vidyapeeth',mx_Product:'MBA',mx_City:'Mumbai',mx_GCL_ID:'synthetic-click',
    mx_Age:'25-34',mx_Education:'Commerce',mx_Message:'Highest education: Graduate',mx_Eligibility_Check_2:'Yes',
    mx_Referee_Name:'',mx_Referee_Contact:'',ProspectID:id,
  });
  assert.equal(result.mx_OTP_Verified,undefined);assert.equal(result.OwnerId,undefined);
});

test('PHP identity checks reject suffix-only phone collisions and malformed lead IDs before any write',async()=>{
  for(const record of [
    {...lead,Phone:'449876543210'},
    {...lead,ProspectID:'-'.repeat(36)},
  ]){
    let writes=0;
    const send=createFollowupProvider({env:{LSQ_API_BASE_URL:'https://example.invalid/v2/'},fetcher:async(_,opts)=>{
      if(opts.method!=='GET')writes++;
      return {ok:true,json:async()=>[record]};
    }});
    await assert.rejects(send('profile',{age:'25-34'},{payload}),/CRM_ORIGINAL_UNCONFIRMED/);
    assert.equal(writes,0);
  }
});

test('payload changes cannot override original applicant identity, university or tracking',()=>{
  const trusted={...payload,university:'Bharati Vidyapeeth',program:'MBA',utm_source:'Website',utm_campaign:'original'};
  const attempted={age:'25-34',academic_stream:'Commerce',fld_education:'Graduate',
    phone:'9123456789',email:'other@example.invalid',ProspectID:'other',SearchBy:'EmailAddress',
    university:'other',program:'other',utm_campaign:'other',OwnerId:'other'};
  const fields=Object.fromEntries(profileCaptureFields(attempted,trusted,id).map(f=>[f.Attribute,f.Value]));
  assert.equal(fields.Phone,trusted.phone);assert.equal(fields.EmailAddress,trusted.email);
  assert.equal(fields.ProspectID,id);assert.equal(fields.SearchBy,'Phone');
  assert.equal(fields.mx_University,trusted.university);assert.equal(fields.mx_Product,'MBA');
  assert.equal(fields.mx_Source_Campaign,'original');assert.equal(fields.OwnerId,undefined);
});

test('Indian country prefix is accepted without changing the PHP-mapped phone value',async()=>{
  const calls=[];
  const send=createFollowupProvider({env:{LSQ_API_BASE_URL:'https://example.invalid/v2/'},fetcher:async(url,opts)=>{
    calls.push({url,opts});
    if(url.pathname.endsWith('/Lead.Capture'))return {ok:true,json:async()=>({Status:'Success',Message:{RelatedId:id,IsCreated:false}})};
    return {ok:true,json:async()=>[{...lead,Phone:'+91 '+payload.phone,...fields}]};
  }});
  assert.deepEqual(await send('profile',{age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'},{payload}),{verified:true});
  const captured=JSON.parse(calls[1].opts.body).find(f=>f.Attribute==='Phone');
  assert.equal(captured.Value,payload.phone);
});
