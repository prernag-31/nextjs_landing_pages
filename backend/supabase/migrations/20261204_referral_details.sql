-- PHP-compatible reporting over canonical referrals; no duplicate writes or CRM changes.
begin;
create or replace view public.referral_details with (security_invoker=true) as
select f.id as fld_id, f.submission_id, s.fld_id as parent_fld_id,
 s.campaign, f.request_id,
 f.payload->>'name' as fld_fname,
 f.payload->>'referred_by' as referred_by,
 f.payload->>'phone' as fld_mobile,
 f.payload->>'email' as fld_email,
 case when f.payload->>'terms' in ('yes','1','true') then 'Yes' else null end as fld_terms,
 f.payload->>'program' as "Program_interested",
 f.payload->>'ref_relation' as ref_relation,
 f.payload->>'university' as university,
 f.payload->>'program' as program,
 s.payload->>'utm_source' as utm_source,
 f.payload->>'page_url' as page_url,
 s.payload->>'utm_id' as utm_id,
 s.payload->>'utm_medium' as utm_medium,
 s.payload->>'utm_content' as utm_content,
 s.payload->>'utm_campaign' as utm_campaign,
 s.payload->>'utm_keyword' as utm_keyword,
 s.payload->>'utm_adgroup' as utm_adgroup,
 s.payload->>'gclid' as gclid,
 s.payload->>'fbclid' as fbclid,
 s.payload->>'utm_term' as utm_term,
 f.created_at, f.delivery, f.attempts as retry_count,
 f.next_retry_at, f.locked_at, f.last_error,
 (f.delivery='sent') as is_lsq_passed
from public.mba_followups f join public.mba_submissions s on s.id=f.submission_id
where f.kind='referral';
revoke all on public.referral_details from public,anon,authenticated;
grant select on public.referral_details to service_role;
commit;
