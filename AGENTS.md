# Repository guide

## Commands

```bash
pnpm --dir web install --frozen-lockfile
pnpm --dir web dev
pnpm --dir web lint
pnpm --dir web typecheck
pnpm --dir web test
pnpm --dir web build
```

## Architecture

EcoLogits Calculator is a static Next.js application in `web/`. Impact
estimations and model data come from the EcoLogits API. Client-side TypeScript
contains presentation formatting, conversions, and equivalence calculations;
do not duplicate the upstream impact methodology.

## CI and deployment

GitHub Actions runs lint, typecheck, tests, and a static export build.
Production Clever Cloud provisioning and DNS changes are manual.
