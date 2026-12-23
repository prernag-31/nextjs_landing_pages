-- Dedicated reporting columns; original payload, message and CRM mapping remain intact.
begin;
alter table public.mba_followups
 add column if not exists fld_age varchar(50) generated always as (payload->>'age') stored,
 add column if not exists fld_academic_stream varchar(100) generated always as (payload->>'academic_stream') stored,
 add column if not exists fld_education varchar(300) generated always as (payload->>'fld_education') stored;
alter table public.mba_submissions
 add column if not exists fld_age varchar(50),
 add column if not exists fld_academic_stream varchar(100);
create or replace function public.mba_project_profile_columns() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.kind='profile' then
  update public.mba_submissions set fld_age=coalesce(new.fld_age,fld_age),
   fld_academic_stream=coalesce(new.fld_academic_stream,fld_academic_stream),
   fld_education=coalesce(new.fld_education,fld_education) where id=new.submission_id;
 end if;
 return new;
end; $$;
create or replace trigger mba_project_profile_columns after insert or update of payload on public.mba_followups
 for each row execute function public.mba_project_profile_columns();
-- Run after the existing legacy projection when an original payload is updated.
create or replace function public.mba_sync_selected_profile() returns trigger
language plpgsql security invoker set search_path='' as $$
declare p public.mba_followups;
begin
 select * into p from public.mba_followups where submission_id=new.id and kind='profile';
 if found then
  new.fld_age:=coalesce(p.fld_age,new.fld_age);
  new.fld_academic_stream:=coalesce(p.fld_academic_stream,new.fld_academic_stream);
  new.fld_education:=coalesce(p.fld_education,new.fld_education);
 end if;
 return new;
end; $$;
create or replace trigger mba_sync_selected_profile before update of payload on public.mba_submissions
 for each row execute function public.mba_sync_selected_profile();
update public.mba_submissions s set fld_age=coalesce(p.fld_age,s.fld_age),
 fld_academic_stream=coalesce(p.fld_academic_stream,s.fld_academic_stream),
 fld_education=coalesce(p.fld_education,s.fld_education)
 from public.mba_followups p where p.submission_id=s.id and p.kind='profile';
create or replace view public.landing_page_data with (security_invoker=true) as
 select fld_id, fld_fname, fld_lname, fld_mobile, fld_email, job_title, fld_experiance, state, city, fld_location, fld_message, fld_alternate_number, fld_graduate_marks, fld_education, fld_terms, graduated_status, is_core_engineering, fld_graduation, fld_language, mode, university, program, otp_verify, utm_source, utm_id, utm_medium, utm_content, utm_campaign, utm_keyword, utm_adgroup, utm_subsource, gclid, fbclid, utm_term, page_url, ip, device, os, created_at, fld_learning_mode, fld_name, is_lsq_passed, fld_age, fld_academic_stream from public.mba_submissions;
revoke all on function public.mba_project_profile_columns(),public.mba_sync_selected_profile() from public,anon,authenticated;
grant execute on function public.mba_project_profile_columns(),public.mba_sync_selected_profile() to service_role;
revoke all on public.landing_page_data from public,anon,authenticated;
grant select on public.landing_page_data to service_role;
commit;
