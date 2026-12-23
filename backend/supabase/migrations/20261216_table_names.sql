-- Run only after 20261216_reporting_columns.sql in an approved maintenance window.
-- Physical renames retain rows, IDs, constraints, indexes, sequences, RLS and grants.
begin;
do $$
declare old_name text; new_name text; kind "char";
begin
 for old_name,new_name in select * from (values
  ('mba_submissions','form_submissions'),
  ('mba_followups','form_followups'),
  ('mba_request_limits','form_request_limits')
 ) names(old_name,new_name) loop
  select c.relkind into kind from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relname=old_name;
  if kind='r' then
   if pg_catalog.to_regclass('public.'||new_name) is not null then
    raise exception 'Both old and new relations exist; reconcile before migration';
   end if;
   execute format('alter table public.%I rename to %I',old_name,new_name);
  elsif pg_catalog.to_regclass('public.'||new_name) is null then
   raise exception 'Required relation is missing: %',new_name;
  end if;
 end loop;
end; $$;

-- PostgreSQL updates bound views/FKs, but PL/pgSQL function bodies need explicit rewriting.
-- Restrict the rewrite to the project's installed procedures and fully qualified table names.
do $$
declare definition text; procedure_oid oid;
begin
 for procedure_oid in
  select p.oid from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname in (
   'mba_rate_limit','mba_begin_submission','mba_prepare_otp','mba_verify_otp','mba_claim_delivery',
   'mba_sync_legacy_columns','mba_followup_context','mba_begin_followup','mba_claim_followup',
   'mba_claim_referral','mba_referral_status','mba_project_profile_columns','mba_sync_selected_profile')
 loop
  definition:=pg_catalog.pg_get_functiondef(procedure_oid);
  definition:=replace(definition,'public.mba_submissions','public.form_submissions');
  definition:=replace(definition,'public.mba_followups','public.form_followups');
  definition:=replace(definition,'public.mba_request_limits','public.form_request_limits');
  execute definition;
 end loop;
end; $$;

-- Existing deployed REST clients keep working until a separately approved adapter cutover.
-- These are updatable security-invoker views, not extra copies/tables or public access.
create or replace view public.mba_submissions with (security_invoker=true) as select * from public.form_submissions;
create or replace view public.mba_followups with (security_invoker=true) as select * from public.form_followups;
create or replace view public.mba_request_limits with (security_invoker=true) as select * from public.form_request_limits;
revoke all on public.mba_submissions,public.mba_followups,public.mba_request_limits from public,anon,authenticated;
grant select,insert,update,delete on public.mba_submissions,public.mba_request_limits to service_role;
grant select,insert,update on public.mba_followups to service_role;
notify pgrst, 'reload schema';
commit;
