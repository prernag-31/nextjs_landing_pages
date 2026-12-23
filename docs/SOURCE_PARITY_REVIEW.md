# BVDU source comparison — 17 December 2026

Compared 455 copied manifest files with shared local main `6ab67ea` (PR #30), and reviewed the recent `php to nextjs` chat covering 16 December schema, metadata, popup, FAQ, OTP and mobile-validation changes. No copied manifest files were missing.

| Area | Finding |
| --- | --- |
| Components, CSS, BVDU assets, FAQ and popup design | Match shared source |
| Ten-digit mobile validation, return-home validation, inline errors and OTP layout | Latest shared implementation retained |
| Thank-you guard, timer, profiles, referrals and GTM | Shared source retained |
| Service rules, provider mappings, validation and visitor metadata | Source unchanged; verified proxy configuration still required |
| Deliberate AWS differences | BVDU-only routes/contracts, local backend forwarding, PostgreSQL adapter and hosting controls |
| Database | Current renamed columns and canonical tables retained; fresh AWS directly creates final objects without old REST aliases, without changing the shared Supabase installation |

65 backend tests and 22 frontend tests passed. Final-column and absent-REST-alias assertions passed alongside OTP/profile/referral checks. Existing production build and HTTP smoke passed previously. Source equality and automated tests do not replace browser screenshot/device verification or live provider acceptance; those remain pending. Exact PostgreSQL 18.3/Linux CI and real RDS acceptance have not run. No keys were read or changed, no forms submitted and no deployment performed.
