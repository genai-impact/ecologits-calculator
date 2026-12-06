# EcoLogits Calculator — web app

Static Next.js (App Router) frontend replacing the Streamlit app. All impact
computations come from the public EcoLogits API.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm test         # vitest, golden fixtures from the Python implementation
pnpm build        # static export to out/
```

The API base URL is read from `NEXT_PUBLIC_ECOLOGITS_API_URL`
(default `https://api.ecologits.ai`).

## Deployment

Clever Cloud does not build Node for static applications, so the export is built
in CI and uploaded as an artifact.

1. Create a Clever Cloud application of type **Static** and deploy the contents
   of `out/`.
2. Verify calculator, company, expert-company, comparison, and content routes
   on the static app's temporary domain.
3. Switch the production domain only after the static deployment is verified.

The existing production DNS and Clever Cloud configuration are not changed by
this repository.
