# Contributing

Issues, feature requests, and pull requests are welcome. For larger changes,
please open a discussion before implementation.

## Development setup

Requirements: Node.js 24+ and pnpm.

```bash
cd web
pnpm install --frozen-lockfile
pnpm dev
```

The app runs at [http://localhost:3000](http://localhost:3000). Set
`NEXT_PUBLIC_ECOLOGITS_API_URL` to point at a non-production API when needed.

## Before opening a pull request

Run all checks from `web/`:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Keep impact calculations delegated to the EcoLogits API. Changes to formatting,
units, or aggregation should include tests to prevent silent numeric drift.

## Pull requests

Describe the user-visible change, note any API or deployment requirements, and
link related issues. Never include API credentials or local environment files.
