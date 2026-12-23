-- DBA: replace BOTH identifiers below using the EXISTING application login and DB.
-- Do not use the migration owner or RDS master as the runtime login.
-- Do not run this unchanged. No password or key belongs in this file.
grant connect on database "REPLACE_WITH_APPLICATION_DATABASE" to "REPLACE_WITH_APPLICATION_LOGIN";
grant landingpage_app_role to "REPLACE_WITH_APPLICATION_LOGIN";
revoke create on schema landingpage from "REPLACE_WITH_APPLICATION_LOGIN";
-- Confirm this login INHERITS the group and is neither DB/table owner,
-- superuser, BYPASSRLS, CREATEDB nor CREATEROLE. /ready rejects unsafe ownership.
