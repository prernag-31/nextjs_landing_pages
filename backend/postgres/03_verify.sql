-- Read-only checks. Run in Adminer as the APPLICATION login after import/grants.
show server_version;
select version,installed_at from landingpage.bvdu_schema_versions;
select current_user as application_role,
 pg_has_role(current_user,'landingpage_app_role','member') as inherits_runtime,
 pg_has_role(current_user,'pg_database_owner','member') as is_database_owner;
select tablename,rowsecurity from pg_tables
 where schemaname='landingpage' and tablename in ('form_submissions','form_followups','form_request_limits');
select id from landingpage.form_submissions limit 0;
select id from landingpage.form_followups limit 0;
select * from landingpage.landing_page_data limit 0;
select * from landingpage.referral_details limit 0;
