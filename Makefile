.PHONY: help install run test lint typecheck build check

help:
	@echo "make install   Install web dependencies"
	@echo "make run       Start the Next.js development server"
	@echo "make test      Run Vitest"
	@echo "make lint      Run ESLint"
	@echo "make typecheck Run TypeScript checks"
	@echo "make build     Build the static export"
	@echo "make check     Run lint, typecheck, tests, and build"

install:
	pnpm --dir web install --frozen-lockfile

run:
	pnpm --dir web dev

test:
	pnpm --dir web test

lint:
	pnpm --dir web lint

typecheck:
	pnpm --dir web typecheck

build:
	pnpm --dir web build

check: lint typecheck test build
