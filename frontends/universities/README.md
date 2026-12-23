# Combined university frontend

See [architecture and operating guide](../../docs/UNIVERSITY_ARCHITECTURE.md) for routes, component reuse, cache boundaries, security, configuration and rollout gates.

```cmd
cd C:\Users\HP\Downloads\html_santized\html_sanitized\mba-shared-platform\frontends\universities
npm ci --ignore-scripts
npm run build
npm start
```

Open `http://127.0.0.1:3500/amrita/mba/otp`, `/amrita/mba/nonotp`, `/bvdu/mba/otp` or `/bvdu/mba/nonotp`. Each route has a dynamic `/thankyou` page. For development, use `npm run dev` instead of build/start.

No provider credentials belong in this folder. New BVDU submissions and profile/referral delivery require the prepared backend migration and private server-auth configuration; a successful page preview does not prove live delivery.
