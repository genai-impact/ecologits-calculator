# EcoLogits Calculator

EcoLogits Calculator estimates the energy and environmental impacts of generative
AI inference. It is an open-source project developed by
[CodeCarbon](https://codecarbon.io/).

The static Next.js app is available at
[calculator.ecologits.ai](https://calculator.ecologits.ai/). Impact estimates
come from the public [EcoLogits API](https://api.ecologits.ai).

## Features

- Basic and company impact estimates
- Expert company scenarios with grouped totals and Excel export
- Model comparison
- About, methodology, and support pages

Video scenarios, expert overrides, and the token estimator are not available in
the current web app.

## Run locally

Requirements: Node.js 24+ and [pnpm](https://pnpm.io/).

```bash
cd web
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Set
`NEXT_PUBLIC_ECOLOGITS_API_URL` to use a different API endpoint; defaults to
`https://api.ecologits.ai`.

## Checks and static build

Run from `web/`:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm build` creates the static site in `web/out/`.

## Deployment

GitHub Actions runs lint, type checks, tests, and the static build. Production
hosting requires a Clever Cloud Static application and a DNS switch; those
infrastructure steps are intentionally manual. Do not point the production
domain at the static app until its deployment and smoke checks are complete.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
