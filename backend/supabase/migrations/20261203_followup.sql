-- Additive migration. Existing enquiry/OTP/delivery records are not rewritten.
begin;
alter table public.mba_submissions add column if not exists followup_started_at timestamptz;
create table if not exists public.mba_followups (
 id uuid primary key default gen_random_uuid(),
 submission_id uuid not null references public.mba_submissions(id),
 kind text not null check(kind in ('profile','referral')),
 request_id uuid not null,
 payload jsonb not null,
 payload_hash text not null,
 delivery text not null default 'pending' check(delivery in ('pending','sending','sent','review')),
 created_at timestamptz not null default now(),
 unique(submission_id,kind,request_id)
);
create unique index if not exists mba_one_profile on public.mba_followups(submission_id) where kind='profile';
alter table public.mba_followups enable row level security;
revoke all on public.mba_followups from public,anon,authenticated;
grant select,insert,update on public.mba_followups to service_role;
create or replace function public.mba_followup_context(p_id uuid,p_session text,p_campaign text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r public.mba_submissions; done boolean;
begin
 select * into r from public.mba_submissions where id=p_id and session_hash=p_session and campaign=p_campaign for update;
 if not found or r.delivery<>'sent' or (r.otp_required and not r.otp_verified) then return null; end if;
 if r.followup_started_at is null then
  update public.mba_submissions set followup_started_at=now() where id=r.id returning * into r;
 end if;
 select exists(select 1 from public.mba_followups where submission_id=r.id and kind='profile') into done;
 return jsonb_build_object('seconds_remaining',greatest(0,floor(extract(epoch from r.followup_started_at+interval '60 seconds'-now()))),'profile_completed',done);
end; $$;
create or replace function public.mba_begin_followup(p_id uuid,p_session text,p_campaign text,p_kind text,p_request uuid,p_payload jsonb,p_hash text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare parent public.mba_submissions; r public.mba_followups;
begin
 select * into parent from public.mba_submissions where id=p_id and session_hash=p_session and campaign=p_campaign for update;
 if not found or parent.delivery<>'sent' or (parent.otp_required and not parent.otp_verified) or parent.followup_started_at is null then return null; end if;
 select * into r from public.mba_followups where submission_id=p_id and kind=p_kind and request_id=p_request;
 if found then
  if r.payload_hash<>p_hash then return null; end if;
  return to_jsonb(r);
 end if;
 if p_kind='profile' and (now()>=parent.followup_started_at+interval '60 seconds' or exists(select 1 from public.mba_followups where submission_id=p_id and kind='profile')) then return null; end if;
 if p_kind='referral' and (select count(*) from public.mba_followups where submission_id=p_id and kind='referral')>=5 then return null; end if;
 insert into public.mba_followups(submission_id,kind,request_id,payload,payload_hash) values(p_id,p_kind,p_request,p_payload,p_hash) returning * into r;
 return to_jsonb(r);
end; $$;
create or replace function public.mba_claim_followup(p_id uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 update public.mba_followups set delivery='sending' where id=p_id and delivery='pending';
 get diagnostics n=row_count; return n=1;
end; $$;
revoke all on function public.mba_followup_context(uuid,text,text),public.mba_begin_followup(uuid,text,text,text,uuid,jsonb,text),public.mba_claim_followup(uuid) from public,anon,authenticated;
grant execute on function public.mba_followup_context(uuid,text,text),public.mba_begin_followup(uuid,text,text,text,uuid,jsonb,text),public.mba_claim_followup(uuid) to service_role;
commit;
