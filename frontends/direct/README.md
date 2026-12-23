# MBA direct frontend

Original appearance and browser form controllers retained. Forms call the same-origin Next.js forwarding route; all provider logic and secrets reside in mba-shared-api.

Run `npm ci --ignore-scripts`, `npm run prepare`, then `npm run dev`. Local port: 3400.

For Render use `npm ci --ignore-scripts && npm run build` and `npm run start:render`.
Before deployment set the PUBLIC API address in `config/backend.mjs` and register the frontend origin in backend `src/campaigns.mjs`. No frontend environment variables, provider keys or database settings are required. Render supplies PORT automatically.

Keep Supabase, LeadSquared and SMS secrets only on the backend. Provider configuration is not exposed by any endpoint. Real delivery remains pending private backend setup.
