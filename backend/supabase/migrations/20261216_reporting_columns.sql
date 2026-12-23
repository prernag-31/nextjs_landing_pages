-- Reporting column names only. Table names, payload contracts and LSQ mappings stay intact.
-- Apply after all 20261204 migrations. Pause writes for the reviewed maintenance window.
-- Existing columns are renamed, never merged/dropped; only selected_universities is added.
begin;
do $$ begin
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_id') then
  alter table public.mba_submissions rename column "fld_id" to "submission_no";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_fname') then
  alter table public.mba_submissions rename column "fld_fname" to "first_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_lname') then
  alter table public.mba_submissions rename column "fld_lname" to "last_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_mobile') then
  alter table public.mba_submissions rename column "fld_mobile" to "phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_email') then
  alter table public.mba_submissions rename column "fld_email" to "email";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_experiance') then
  alter table public.mba_submissions rename column "fld_experiance" to "experience";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_location') then
  alter table public.mba_submissions rename column "fld_location" to "location";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_message') then
  alter table public.mba_submissions rename column "fld_message" to "message";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_alternate_number') then
  alter table public.mba_submissions rename column "fld_alternate_number" to "alt_phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_graduate_marks') then
  alter table public.mba_submissions rename column "fld_graduate_marks" to "grad_marks";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_education') then
  alter table public.mba_submissions rename column "fld_education" to "education";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_terms') then
  alter table public.mba_submissions rename column "fld_terms" to "consent";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='graduated_status') then
  alter table public.mba_submissions rename column "graduated_status" to "grad_status";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_graduation') then
  alter table public.mba_submissions rename column "fld_graduation" to "graduation";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_language') then
  alter table public.mba_submissions rename column "fld_language" to "language";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_learning_mode') then
  alter table public.mba_submissions rename column "fld_learning_mode" to "study_mode";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_name') then
  alter table public.mba_submissions rename column "fld_name" to "full_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_age') then
  alter table public.mba_submissions rename column "fld_age" to "age_group";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='fld_academic_stream') then
  alter table public.mba_submissions rename column "fld_academic_stream" to "stream";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_submissions' and column_name='otp_verify') then
  alter table public.mba_submissions rename column "otp_verify" to "otp_status";
 end if;
end; $$;
do $$ begin
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_followups' and column_name='fld_age') then
  alter table public.mba_followups rename column "fld_age" to "age_group";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_followups' and column_name='fld_academic_stream') then
  alter table public.mba_followups rename column "fld_academic_stream" to "stream";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='mba_followups' and column_name='fld_education') then
  alter table public.mba_followups rename column "fld_education" to "education";
 end if;
end; $$;
do $$ begin
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_id') then
  alter view public.landing_page_data rename column "fld_id" to "submission_no";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_fname') then
  alter view public.landing_page_data rename column "fld_fname" to "first_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_lname') then
  alter view public.landing_page_data rename column "fld_lname" to "last_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_mobile') then
  alter view public.landing_page_data rename column "fld_mobile" to "phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_email') then
  alter view public.landing_page_data rename column "fld_email" to "email";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_experiance') then
  alter view public.landing_page_data rename column "fld_experiance" to "experience";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_location') then
  alter view public.landing_page_data rename column "fld_location" to "location";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_message') then
  alter view public.landing_page_data rename column "fld_message" to "message";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_alternate_number') then
  alter view public.landing_page_data rename column "fld_alternate_number" to "alt_phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_graduate_marks') then
  alter view public.landing_page_data rename column "fld_graduate_marks" to "grad_marks";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_education') then
  alter view public.landing_page_data rename column "fld_education" to "education";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_terms') then
  alter view public.landing_page_data rename column "fld_terms" to "consent";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='graduated_status') then
  alter view public.landing_page_data rename column "graduated_status" to "grad_status";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_graduation') then
  alter view public.landing_page_data rename column "fld_graduation" to "graduation";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_language') then
  alter view public.landing_page_data rename column "fld_language" to "language";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_learning_mode') then
  alter view public.landing_page_data rename column "fld_learning_mode" to "study_mode";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_name') then
  alter view public.landing_page_data rename column "fld_name" to "full_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_age') then
  alter view public.landing_page_data rename column "fld_age" to "age_group";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='fld_academic_stream') then
  alter view public.landing_page_data rename column "fld_academic_stream" to "stream";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='landing_page_data' and column_name='otp_verify') then
  alter view public.landing_page_data rename column "otp_verify" to "otp_status";
 end if;
end; $$;
do $$ begin
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='fld_id') then
  alter view public.referral_details rename column "fld_id" to "referral_id";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='parent_fld_id') then
  alter view public.referral_details rename column "parent_fld_id" to "submission_no";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='fld_fname') then
  alter view public.referral_details rename column "fld_fname" to "first_name";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='fld_mobile') then
  alter view public.referral_details rename column "fld_mobile" to "phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='fld_email') then
  alter view public.referral_details rename column "fld_email" to "email";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='fld_terms') then
  alter view public.referral_details rename column "fld_terms" to "consent";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='referred_by') then
  alter view public.referral_details rename column "referred_by" to "referrer_phone";
 end if;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='referral_details' and column_name='Program_interested') then
  alter view public.referral_details rename column "Program_interested" to "program_interested";
 end if;
end; $$;
create or replace function public.mba_sync_legacy_columns() returns trigger
language plpgsql security invoker set search_path='' as $$
declare
  field text;spec jsonb;alias_name text;value text;patch jsonb:='{}'::jsonb;
  mapping constant jsonb:='{
  "first_name": {
    "aliases": [
      "fld_fname",
      "fname",
      "first_name"
    ],
    "max": 765
  },
  "last_name": {
    "aliases": [
      "fld_lname",
      "lname",
      "last_name"
    ],
    "max": 765
  },
  "phone": {
    "aliases": [
      "fld_mobile",
      "phone"
    ],
    "max": 300
  },
  "email": {
    "aliases": [
      "fld_email",
      "email"
    ],
    "max": 765
  },
  "job_title": {
    "aliases": [
      "job_title"
    ],
    "max": 765
  },
  "experience": {
    "aliases": [
      "fld_experiance",
      "work_experience",
      "experience"
    ],
    "max": 765
  },
  "state": {
    "aliases": [
      "state"
    ],
    "max": 765
  },
  "city": {
    "aliases": [
      "city"
    ],
    "max": 765
  },
  "location": {
    "aliases": [
      "fld_location",
      "location"
    ],
    "max": 765
  },
  "message": {
    "aliases": [
      "fld_message",
      "message"
    ],
    "max": 765
  },
  "alt_phone": {
    "aliases": [
      "fld_alternate_number",
      "alternate_number",
      "alt_phone"
    ],
    "max": 300
  },
  "grad_marks": {
    "aliases": [
      "fld_graduate_marks",
      "graduate_marks",
      "graduate",
      "grad_marks"
    ],
    "max": 300
  },
  "education": {
    "aliases": [
      "fld_education",
      "education_level",
      "education"
    ],
    "max": 300
  },
  "consent": {
    "aliases": [
      "fld_terms",
      "terms",
      "consent"
    ],
    "max": 300
  },
  "grad_status": {
    "aliases": [
      "graduated_status",
      "grad_status"
    ],
    "max": 300
  },
  "is_core_engineering": {
    "aliases": [
      "is_core_engineering"
    ],
    "max": 5
  },
  "graduation": {
    "aliases": [
      "fld_graduation",
      "graduation"
    ],
    "max": 300
  },
  "language": {
    "aliases": [
      "fld_language",
      "language"
    ],
    "max": 50
  },
  "mode": {
    "aliases": [
      "mode"
    ],
    "max": 300
  },
  "university": {
    "aliases": [
      "university"
    ],
    "max": 765
  },
  "program": {
    "aliases": [
      "program"
    ]
  },
  "utm_source": {
    "aliases": [
      "utm_source"
    ],
    "max": 765
  },
  "utm_id": {
    "aliases": [
      "utm_id"
    ],
    "max": 100
  },
  "utm_medium": {
    "aliases": [
      "utm_medium"
    ],
    "max": 765
  },
  "utm_content": {
    "aliases": [
      "utm_content"
    ],
    "max": 765
  },
  "utm_campaign": {
    "aliases": [
      "utm_campaign"
    ],
    "max": 765
  },
  "utm_keyword": {
    "aliases": [
      "utm_keyword"
    ],
    "max": 765
  },
  "utm_adgroup": {
    "aliases": [
      "utm_adgroup"
    ],
    "max": 765
  },
  "utm_subsource": {
    "aliases": [
      "utm_subsource"
    ]
  },
  "gclid": {
    "aliases": [
      "gclid"
    ],
    "max": 765
  },
  "fbclid": {
    "aliases": [
      "fbclid"
    ],
    "max": 765
  },
  "utm_term": {
    "aliases": [
      "utm_term"
    ]
  },
  "page_url": {
    "aliases": [
      "page_url"
    ]
  },
  "ip": {
    "aliases": [
      "ip"
    ]
  },
  "device": {
    "aliases": [
      "device"
    ]
  },
  "os": {
    "aliases": [
      "os"
    ]
  },
  "study_mode": {
    "aliases": [
      "fld_learning_mode",
      "learning_mode",
      "study_mode"
    ]
  }
}';
begin
  -- Status-only updates do not repeatedly parse the full form payload.
  if tg_op='INSERT' or new.payload is distinct from old.payload or new.phone is null then
    for field,spec in select key,val from pg_catalog.jsonb_each(mapping) as m(key,val) loop
      value:=null;
      for alias_name in select pg_catalog.jsonb_array_elements_text(spec->'aliases') loop
        value:=nullif(new.payload->>alias_name,'');
        exit when value is not null;
      end loop;
      if value is not null then
        -- Bounded legacy projection only; retain the full canonical payload.
        if spec?'max' then value:=left(value,(spec->>'max')::integer);end if;
        patch:=patch||pg_catalog.jsonb_build_object(field,value);
      end if;
    end loop;
    new:=pg_catalog.jsonb_populate_record(new,patch);
    new.full_name:=coalesce(nullif(new.payload->>'fld_name',''),nullif(new.payload->>'name',''),
      nullif(pg_catalog.concat_ws(' ',new.first_name,new.last_name),''),new.full_name);
    if lower(coalesce(new.consent,'')) in ('yes','true','1') then new.consent:='1';
    elsif lower(coalesce(new.consent,'')) in ('no','false','0') then new.consent:='0';end if;
  end if;
  new.otp_status:=case when new.otp_verified then 'Yes' else 'No' end;
  new.is_lsq_passed:=case when new.delivery='sent' then 'Yes' else 'No' end;
  return new;
end; $$;
create or replace function public.mba_project_profile_columns() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.kind='profile' then
  update public.mba_submissions set age_group=coalesce(new.age_group,age_group),
   stream=coalesce(new.stream,stream),
   education=coalesce(new.education,education) where id=new.submission_id;
 end if;
 return new;
end; $$;
create or replace function public.mba_sync_selected_profile() returns trigger
language plpgsql security invoker set search_path='' as $$
declare p public.mba_followups;
begin
 select * into p from public.mba_followups where submission_id=new.id and kind='profile';
 if found then
  new.age_group:=coalesce(p.age_group,new.age_group);
  new.stream:=coalesce(p.stream,new.stream);
  new.education:=coalesce(p.education,new.education);
 end if;
 return new;
end; $$;
-- Accept only structured string arrays; never parse university names from message text.
create or replace function public.mba_selected_universities(data jsonb) returns jsonb
language plpgsql immutable security invoker set search_path='' as $$
declare selection jsonb;
begin
 selection:=data->'selected_universities';
 if jsonb_typeof(selection)='string' then
  begin selection:=(data->>'selected_universities')::jsonb;
  exception when invalid_text_representation then return null; end;
 end if;
 if jsonb_typeof(selection) is distinct from 'array' then return null; end if;
 if exists(select 1 from jsonb_array_elements(selection) x where jsonb_typeof(x)<>'string') then return null; end if;
 return selection;
end; $$;
revoke all on function public.mba_selected_universities(jsonb) from public,anon,authenticated;
grant execute on function public.mba_selected_universities(jsonb) to service_role;
alter table public.mba_submissions add column if not exists selected_universities jsonb
 generated always as (public.mba_selected_universities(payload)) stored;
create or replace view public.landing_page_data with (security_invoker=true) as
 select submission_no, first_name, last_name, phone, email, job_title, experience, state, city, location, message, alt_phone, grad_marks, education, consent, grad_status, is_core_engineering, graduation, language, mode, university, program, otp_status, utm_source, utm_id, utm_medium, utm_content, utm_campaign, utm_keyword, utm_adgroup, utm_subsource, gclid, fbclid, utm_term, page_url, ip, device, os, created_at, study_mode, full_name, is_lsq_passed, age_group, stream, selected_universities from public.mba_submissions;
-- Renamed views retain their original security_invoker setting, grants and column order.
-- No UPDATE/backfill of payloads, timestamps, delivery state or existing CRM records.
commit;
