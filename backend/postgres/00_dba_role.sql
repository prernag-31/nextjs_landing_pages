begin;
-- DBA ONLY: execute AFTER 01_schema.sql; activates restricted backend access.
-- No RDS master credentials are stored or used by the application.
do $$ begin
 if not exists(select 1 from pg_roles where rolname='landingpage_app_role') then
  create role landingpage_app_role nologin nosuperuser nocreatedb nocreaterole nobypassrls;
 end if;
end; $$;

-- Explicit server-only access; no browser/anonymous DB grants and no RLS bypass.
revoke create on schema landingpage from public;
grant usage on schema landingpage to landingpage_app_role;
revoke all on landingpage.form_submissions,landingpage.form_followups,landingpage.form_request_limits,
 landingpage.landing_page_data,landingpage.referral_details from public;
grant select,insert,update on landingpage.form_submissions,landingpage.form_followups to landingpage_app_role;
grant select,insert,update,delete on landingpage.form_request_limits to landingpage_app_role;
grant select on landingpage.landing_page_data,landingpage.referral_details to landingpage_app_role;
do $$ declare s record; begin
 for s in select distinct seq.oid::regclass as name from pg_class seq
 join pg_depend d on d.objid=seq.oid join pg_class t on t.oid=d.refobjid
 join pg_namespace n on n.oid=t.relnamespace
 where seq.relkind='S' and n.nspname='landingpage'
 and t.relname in ('form_submissions','form_followups','form_request_limits') loop
  execute format('grant usage,select on sequence %s to landingpage_app_role',s.name);
 end loop;
end; $$;
create policy bvdu_submission_access on landingpage.form_submissions to landingpage_app_role
 using (campaign='bvdu-otp') with check (campaign='bvdu-otp');
create policy bvdu_followup_access on landingpage.form_followups to landingpage_app_role
 using (exists(select 1 from landingpage.form_submissions p where p.id=submission_id and p.campaign='bvdu-otp'))
 with check (exists(select 1 from landingpage.form_submissions p where p.id=submission_id and p.campaign='bvdu-otp'));
create policy bvdu_limit_access on landingpage.form_request_limits to landingpage_app_role using(true) with check(true);
do $$ declare f record; begin
 for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='landingpage' and left(p.proname,12)='landingpage_' loop
  execute format('revoke all on function %s from public',f.signature);
  execute format('grant execute on function %s to landingpage_app_role',f.signature);
 end loop;
end; $$;
grant select on landingpage.bvdu_schema_versions to landingpage_app_role;
commit;
