import { validateComparison } from "./comparison.mjs";
import {createHmac,randomInt} from 'node:crypto';
import {validateLead} from './lead-validation.mjs';
import {checkConfiguration} from './providers/configuration.mjs';
import {sendOtp} from './providers/sms.mjs';
import {captureLead} from './providers/leadsquared.mjs';
import {followupActions,validateProfile,validateReferral} from './followup.mjs';
import {deliverFollowup} from './providers/followup.mjs';
import {normalizeVisitorContext} from '../frontend-adapter/visitor-metadata.mjs';
import {profileFailure} from './profile-diagnostics.mjs';
export const actions=['enquiry-form-submit','popup-data-submit','festive-form-submit','otp-send','otp-send-pop','otp-check','otp-check-pop',...followupActions];
export class ApiError extends Error {
  constructor(message,code=400){super(message);this.status=code;}
}
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const lsqId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const profileReceipt=delivery=>({
  status:true, profile_saved:true,
  profile_delivery:delivery==='sent'?'confirmed':delivery==='sending'?'processing':'saved',
  message:delivery==='sent'?'Thank you. Your details have been saved and shared with our counselling team.':
    delivery==='sending'?'Your details are saved. We are confirming they have reached our counselling team.':
    'Your details are saved. Sharing them with our counselling team is taking longer than expected.',
});
export function createService({store,secret,sms=sendOtp,crm=captureLead,followup=deliverFollowup,check=checkConfiguration,code=()=>String(randomInt(10000,100000)),log=console.info}) {
  const digest=(...parts)=>createHmac('sha256',secret).update(JSON.stringify(parts)).digest('hex');
  return async function execute({campaignId,campaign,origin,action,body,token,ip,visitor,reference}) {
    if(!actions.includes(action))throw new ApiError('Unknown form action.',404);
    if(!/^[a-f0-9]{64}$/.test(token||''))throw new ApiError('Invalid form session.',403);
    if(!campaign.origins.includes(origin))throw new ApiError('Forbidden.',403);
    const session=digest('session',campaignId,token);
    const metadata=normalizeVisitorContext(visitor);
    // Distributed limits survive Render restarts; IP bucket also bounds rotated tokens.
    if(!await store.limit(digest('ip',(metadata.visitor_ip_trusted&&metadata.ip)||ip),10000) || !await store.limit(digest('session',session),30))
      throw new ApiError('Too many requests. Please wait before retrying.',429);
    let row;
    if(followupActions.includes(action)) {
      if(!uuid.test(body.submission_id||''))throw new ApiError('Submit the enquiry first.',403);
      const parent=await store.get(body.submission_id,session,campaignId);
      if(!parent || parent.delivery!=='sent' || (parent.otp_required&&!parent.otp_verified))throw new ApiError('Completed enquiry required.',403);
      if(action==='followup-context') {
        const context=await store.followupContext(parent.id,session,campaignId);
        if(!context)throw new ApiError('Follow-up unavailable.',403);
        const delivery=context.profile_completed&&store.profileDelivery?await store.profileDelivery(parent.id):undefined;
        return {status:true,...context,...(context.profile_completed?{profile_delivery:profileReceipt(delivery).profile_delivery}:{}),referral_jobs:store.referralStatus?await store.referralStatus(parent.id,session,campaignId):[]};
      }
      if(!uuid.test(body.request_id||''))throw new ApiError('Invalid follow-up reference.');
      const kind=action==='lead-profile-submit'?'profile':'referral';
      let payload;
      try{payload=kind==='profile'?validateProfile(body,campaign.profilePreset):validateReferral(body,parent.payload,origin,campaign);}catch(e){throw new ApiError(e.message,422);}
      check('capture');
      const event=await store.beginFollowup({p_id:parent.id,p_session:session,p_campaign:campaignId,p_kind:kind,p_request:body.request_id,p_payload:payload,p_hash:digest('followup',JSON.stringify(payload))});
      if(!event)throw new ApiError('Follow-up expired, already saved, or reference reused. Refresh the thank-you page.',409);
      if(kind==='profile'&&['sent','review','sending'].includes(event.delivery))return profileReceipt(event.delivery);
      if(event.delivery==='sent')return {status:true,message:'Your details have already been saved.'};
      if(kind==='referral')return {status:true,message:event.delivery==='review'?'Referral saved; delivery requires administrator review.':'Referral saved and queued. You can check delivery status below.'};
      if(!await store.claimFollowup(event.id))return profileReceipt('sending');
      try {
        const delivery=await followup(kind,event.payload,parent);
        if(delivery?.verified!==true)throw Object.assign(Error('CRM_PROFILE_NOT_VERIFIED'),{profileStage:'profile_verification'});
        await store.finishFollowup(event.id,'sent');
      }
      catch(error) {
        const failure=profileFailure(error);
        await store.finishFollowup(event.id,'review',failure.code).catch(()=>{});
        log(JSON.stringify({event:'profile_delivery_review',reference,campaign:campaignId,...failure}));
        return profileReceipt('review');
      }
      log(JSON.stringify({event:'form_stage',stage:kind+'_delivered',reference,campaign:campaignId}));
      return profileReceipt('sent');
    }
    if(action.startsWith('otp-')) {
      if(!campaign.otpRequired)throw new ApiError('OTP is not enabled for this page.',404);
      if(!uuid.test(body.submission_id||''))throw new ApiError('Submit the form first.',400);
      row=await store.get(body.submission_id,session,campaignId);
      if(!row)throw new ApiError('Form session expired. Please submit again.',403);
      if(action.startsWith('otp-send'))return issue(row);
      if(!/^\d{5}$/.test(body.otp||''))throw new ApiError('Enter a valid 5-digit OTP.');
      const state=await store.verify(row.id,digest('otp',row.id,body.otp));
      if(!state)throw new ApiError('OTP expired or invalid. Please request a new code.');
      row={...row,otp_verified:true};
    } else {
      if(!uuid.test(body.request_id||''))throw new ApiError('Invalid submission reference.');
      const variant=action==='popup-data-submit'?'popup':action==='festive-form-submit'?'festive':'enquiry';
      const data={...body};
      delete data.comparison_message;
      for(const field of ['request_id','submission_id','csrf_token','otp','otpRequired','verified'])delete data[field];
      data.university=campaign.university;
      data.program=campaign.program;
      let page;
      try{page=new URL(data.page_url||origin);}catch{throw new ApiError('Invalid page address.');}
      if(page.origin!==origin || page.username || page.password)throw new ApiError('Invalid page address.');
      data.page_url=page.href;
      let lead;
      try{
        // BVDU collects a full name initially; education belongs to its follow-up.
        if(campaign.formSchema==='comparison') {
          lead=validateComparison(data);
        } else if(campaign.formSchema==='bvdu') {
          data.name=data.name||data.fname;
          lead=validateLead(data,'popup');
          lead.fname=data.name;lead.lname=''; // PHP BVDU keeps the full name in FirstName.
        } else lead=validateLead(data,variant);
      }catch(e){throw new ApiError(e.message);}
      if(data.website)return {status:true,message:'Thank you.'};
      check('capture');
      if(campaign.otpRequired)check('sms');
      // Network/device changes must not invalidate the original idempotency reference.
      const payloadHash=digest('payload',JSON.stringify(Object.entries(lead).sort()));
      Object.assign(lead,metadata);
      // Hash binds retries to the same normalized payload, not arbitrary client flags.
      row=await stage('database_save',()=>store.begin({p_session:session,p_campaign:campaignId,p_request:body.request_id,
        p_payload:lead,p_payload_hash:payloadHash,
        p_variant:variant,p_otp_required:campaign.otpRequired}));
      if(!row)throw new ApiError('Submission reference already used for different details.',409);
      log(JSON.stringify({event:'form_stage',stage:'database_saved',reference,campaign:campaignId}));
      if(campaign.otpRequired && !row.otp_verified) {
        if(row.otp_sends>0)return {status:true,message:'An OTP has been requested. Enter it below, or use Resend after 60 seconds.',submission_id:row.id};
        return issue(row);
      }
    }
    return deliver(row);

    async function issue(row) {
      if(row.otp_verified)throw new ApiError('This submission is already verified.',409);
      check('sms');
      if(!await store.limit(digest('phone',row.payload.phone),5))throw new ApiError('Too many code requests for this number. Please wait.',429);
      const value=code();
      if(!await store.prepareOtp(row.id,digest('otp',row.id,value)))throw new ApiError('Wait 60 seconds before resending. Maximum three codes per submission.',429);
      await stage('sms_send',()=>sms(row.payload.phone,value));
      log(JSON.stringify({event:'form_stage',stage:'sms_sent',reference,campaign:campaignId}));
      return {status:true,message:'An OTP has been sent. Please enter it below.',submission_id:row.id};
    }
    async function deliver(row) {
      if(row.otp_required && !row.otp_verified)throw new ApiError('Phone verification required.',403);
      if(row.delivery==='sent')return {status:true,message:'Thank you for your enquiry.',submission_id:row.id,completed:true};
      if(!await store.claim(row.id))throw new ApiError('Delivery is processing or needs review. Do not resubmit; contact support with the reference.',409);
      let receipt;
      try {
        receipt=await stage('crm_capture',()=>crm(row.payload,row.otp_required && row.otp_verified,row.variant==='popup'));
        if(!lsqId.test(receipt?.prospectId||'') || (row.payload._lsq_prospect_id && row.payload._lsq_prospect_id!==receipt.prospectId))
          throw new Error('CRM_PROVIDER_FAILED');
      }
      catch(error){await store.finish(row.id,'review').catch(()=>{});throw error;}
      // An uncertain provider response is never automatically repeated: avoids duplicate leads.
      await stage('database_delivery_status',()=>store.finish(row.id,'sent',receipt.prospectId));
      log(JSON.stringify({event:'form_stage',stage:'crm_delivered',reference,campaign:campaignId}));
      return {status:true,message:'Thank you for your enquiry.',submission_id:row.id,completed:true};
    }
    async function stage(name,operation) {
      try{return await operation();}catch(error){error.stage=name;throw error;}
    }
  };
}
