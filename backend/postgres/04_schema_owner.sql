-- FIRST, DBA only: select the assigned application database in Adminer.
-- Replace the identifier with the existing user who will run 01_schema.sql.
-- This does not create a login, role, password or database.
begin;
create schema landingpage authorization "REPLACE_WITH_EXISTING_SCHEMA_USER";
revoke all on schema landingpage from public;
commit;
-- Next: that existing user runs complete 01_schema.sql in the landingpage schema.
-- Runtime activation remains deferred: DBA 00, DBA 02, restricted login 03.
