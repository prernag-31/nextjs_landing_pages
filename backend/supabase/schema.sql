-- Run in Supabase SQL Editor. No customer data or credentials belong in this file.
begin;
create table if not exists public.mba_submissions (
  id uuid primary key default gen_random_uuid(),
  session_hash text not null,
  campaign text not null,
  request_id uuid not null,
  payload jsonb not null,
  payload_hash text not null,
  variant text not null check (variant in ('enquiry','popup','festive')),
  otp_required boolean not null,
  otp_verified boolean not null default false,
  otp_hash text,
  otp_expires timestamptz,
  otp_sent_at timestamptz,
  otp_attempts integer not null default 0,
  otp_sends integer not null default 0,
  delivery text not null default 'pending' check(delivery in ('pending','sending','sent','review')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(session_hash,campaign,request_id)
);
create index if not exists mba_submission_delivery on public.mba_submissions(delivery,created_at);
create table if not exists public.mba_request_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 1
);
alter table public.mba_submissions enable row level security;
alter table public.mba_request_limits enable row level security;
revoke all on public.mba_submissions,public.mba_request_limits from public,anon,authenticated;
grant select,insert,update,delete on public.mba_submissions,public.mba_request_limits to service_role;

create or replace function public.mba_rate_limit(p_key text,p_max integer) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
  insert into public.mba_request_limits as limits(key) values(p_key)
  on conflict(key) do update set
    hits=case when limits.window_start<now()-interval '10 minutes' then 1 else limits.hits+1 end,
    window_start=case when limits.window_start<now()-interval '10 minutes' then now() else limits.window_start end
  returning hits into n;
  return n<=least(greatest(p_max,1),10000);
end; $$;

create or replace function public.mba_begin_submission(
  p_session text,p_campaign text,p_request uuid,p_payload jsonb,p_payload_hash text,p_variant text,p_otp_required boolean
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.mba_submissions;
begin
  insert into public.mba_submissions(session_hash,campaign,request_id,payload,payload_hash,variant,otp_required)
  values(p_session,p_campaign,p_request,p_payload,p_payload_hash,p_variant,p_otp_required)
  on conflict(session_hash,campaign,request_id) do nothing;
  select * into r from public.mba_submissions where session_hash=p_session and campaign=p_campaign and request_id=p_request;
  if r.payload_hash<>p_payload_hash or r.otp_required<>p_otp_required or r.variant<>p_variant then return null; end if;
  return to_jsonb(r);
end; $$;

create or replace function public.mba_prepare_otp(p_id uuid,p_hash text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
  update public.mba_submissions set otp_hash=p_hash,otp_expires=now()+interval '5 minutes',
    otp_attempts=0,otp_sends=otp_sends+1,otp_sent_at=now(),updated_at=now()
  where id=p_id and otp_required and not otp_verified and otp_sends<3
    and (otp_sent_at is null or otp_sent_at<now()-interval '60 seconds');
  get diagnostics n=row_count;
  return n=1;
end; $$;

create or replace function public.mba_verify_otp(p_id uuid,p_hash text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare r public.mba_submissions;
begin
  select * into r from public.mba_submissions where id=p_id for update;
  if not found or not r.otp_required then return false; end if;
  -- Repeating the same valid verification can finish a response lost after provider success.
  if r.otp_hash is null or r.otp_expires<=now() or r.otp_attempts>=5 then return false; end if;
  update public.mba_submissions set otp_attempts=otp_attempts+1,
    otp_verified=(r.otp_verified or r.otp_hash=p_hash),updated_at=now() where id=p_id;
  return r.otp_hash=p_hash;
end; $$;

create or replace function public.mba_claim_delivery(p_id uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
  update public.mba_submissions set delivery='sending',updated_at=now()
  where id=p_id and delivery='pending' and (not otp_required or otp_verified);
  get diagnostics n=row_count;
  return n=1;
end; $$;

revoke all on function public.mba_rate_limit(text,integer) from public,anon,authenticated;
revoke all on function public.mba_begin_submission(text,text,uuid,jsonb,text,text,boolean) from public,anon,authenticated;
revoke all on function public.mba_prepare_otp(uuid,text) from public,anon,authenticated;
revoke all on function public.mba_verify_otp(uuid,text) from public,anon,authenticated;
revoke all on function public.mba_claim_delivery(uuid) from public,anon,authenticated;
grant execute on function public.mba_rate_limit(text,integer) to service_role;
grant execute on function public.mba_begin_submission(text,text,uuid,jsonb,text,text,boolean) to service_role;
grant execute on function public.mba_prepare_otp(uuid,text) to service_role;
grant execute on function public.mba_verify_otp(uuid,text) to service_role;
grant execute on function public.mba_claim_delivery(uuid) to service_role;
commit;

-- Retention maintenance: schedule daily in Supabase Cron after agreeing lead retention.
-- delete from public.mba_request_limits where window_start<now()-interval '1 day';
-- OTP hashes can be cleared after expiry; never delete unprocessed leads automatically.
-- update public.mba_submissions set otp_hash=null where otp_expires<now();
