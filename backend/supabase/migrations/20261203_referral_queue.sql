begin;
alter table public.mba_followups add column if not exists workflow jsonb not null default '{}';
alter table public.mba_followups add column if not exists attempts integer not null default 0;
alter table public.mba_followups add column if not exists next_retry_at timestamptz not null default now();
alter table public.mba_followups add column if not exists locked_at timestamptz;
alter table public.mba_followups add column if not exists last_error text;
create index if not exists mba_referral_due on public.mba_followups(next_retry_at) where kind='referral' and delivery in ('pending','sending');
create or replace function public.mba_claim_referral() returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r public.mba_followups; parent public.mba_submissions;
begin
 -- Serialize claims briefly, including phone-level exclusion, not the network work.
 perform pg_advisory_xact_lock(736209031);
 update public.mba_followups set delivery='review',last_error='REFERRAL_RETRY_EXHAUSTED',locked_at=null where kind='referral' and delivery='sending' and attempts>=5 and locked_at<now()-interval '15 minutes';
 select f.* into r from public.mba_followups f
 where f.kind='referral' and f.attempts<5 and
 ((f.delivery='pending' and f.next_retry_at<=now()) or (f.delivery='sending' and f.locked_at<now()-interval '15 minutes'))
 and not exists(select 1 from public.mba_followups busy where busy.id<>f.id and busy.kind='referral' and busy.delivery='sending' and busy.locked_at>now()-interval '15 minutes' and busy.payload->>'phone'=f.payload->>'phone')
 order by f.next_retry_at,f.id for update skip locked limit 1;
 if not found then return null; end if;
 update public.mba_followups set delivery='sending',attempts=attempts+1,locked_at=now() where id=r.id returning * into r;
 select * into parent from public.mba_submissions where id=r.submission_id;
 return to_jsonb(r)||jsonb_build_object('parent',to_jsonb(parent));
end; $$;
create or replace function public.mba_referral_status(p_id uuid,p_session text,p_campaign text) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.mba_submissions where id=p_id and session_hash=p_session and campaign=p_campaign and delivery='sent' and (not otp_required or otp_verified)) then return null;end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('status',delivery,'next_retry_at',case when delivery='pending' then next_retry_at end,'attempts',attempts) order by created_at),'[]'::jsonb) from public.mba_followups where submission_id=p_id and kind='referral');
end; $$;
revoke all on function public.mba_claim_referral(),public.mba_referral_status(uuid,text,text) from public,anon,authenticated;
grant execute on function public.mba_claim_referral(),public.mba_referral_status(uuid,text,text) to service_role;
commit;
