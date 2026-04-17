# najez-app

A web app + backend that integrates with the **Najiz Developers Platform**
(منصة ناجز للمطورين, Saudi Ministry of Justice) to query judicial **cases
(القضايا)** — case status, parties, hearings, and rulings.

The Najiz integration is server-side only: credentials and (when issued) the
mTLS keypair are held by the NestJS backend; the browser never sees them.

```
najez-app/
├── apps/
│   ├── api/      # NestJS backend (Najiz client + REST API)
│   └── web/      # Next.js 15 web app (Arabic / RTL)
└── packages/
    └── types/    # Shared TypeScript DTOs
```

## Local development

Requires Node 20+ and pnpm 10+.

```bash
pnpm install
cp .env.example .env             # NAJIZ_USE_MOCK=true is the default

# Terminal 1 - API
pnpm dev:api                     # http://localhost:3000

# Terminal 2 - Web
pnpm dev:web                     # http://localhost:3001
```

Open http://localhost:3001/cases and search by national ID `1234567890` to
see the seeded mock fixtures.

## Tests

```bash
pnpm --filter @najez/api test
```

Covers:
- OAuth2 client_credentials flow + token caching/refresh (`nock`)
- Mock cases client (filters, pagination, not-found)
- Cases controller end-to-end (`supertest` against the mock client)

## Najiz onboarding (manual, parallel to coding)

1. Register the legal entity at <https://developers.najiz.sa/> and confirm
   eligibility for the Cases (القضايا) catalog (CR / license may be required).
2. Create an application in the developer portal and request the Cases API
   product.
3. Receive sandbox credentials: `client_id`, `client_secret`, token URL, and
   (if applicable) mTLS certificate + private key.
4. Whitelist the backend's egress IP if requested by Najiz.
5. Drop the values into `.env` (or your secret manager) and set
   `NAJIZ_USE_MOCK=false`. mTLS: set `NAJIZ_MTLS_ENABLED=true` and the cert
   paths.

## Switching between mock and real Najiz

The `CASES_CLIENT` provider in `apps/api/src/najiz/najiz.module.ts` returns
either `NajizCasesClient` (real HTTP) or `MockCasesClient` based on
`NAJIZ_USE_MOCK`. Same interface, no controller changes needed.

## Endpoint paths

The real client targets `/cases/v1/cases` and `/cases/v1/cases/:id`. These
match the documented shape but should be confirmed against the OpenAPI spec
delivered with sandbox onboarding — adjust paths in
`apps/api/src/najiz/cases/cases.client.ts` if Najiz finalizes different ones
for your tenant.

## What is not built yet

- Operator authentication / RBAC on the backend (stub only)
- Other Najiz catalogs (Enforcement, Notarization, POAs)
- Production deployment / IaC
- Audit log persistence (logs to stdout for now)
