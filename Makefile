SHELL := /bin/sh
NODE ?= node
NPM ?= npm

.PHONY: help install format format-check lint lint-ox lint-biome analyze static test test-unit test-contract test-fast test-e2e test-smoke test-screens test-gameplay test-modes test-profile test-responsive test-a11y test-visual test-perf test-resilience test-webkit test-regression test-all test-affected test-live hooks check clean

help:
	@printf '%s\n' \
		'make install        Install dependencies and Chromium' \
		'make format         Format JS/JSON with oxfmt' \
		'make format-check   Check formatting with oxfmt' \
		'make lint           Run oxlint and Biome' \
		'make analyze        Format check + lint + static checks' \
		'make test-fast      Analyzers, static checks, unit and contract tests' \
		'make test-e2e       Full Playwright suite (excluding perf)' \
		'make test-all       Fast checks + all browser tests + perf' \
		'make test-affected  Run checks for files changed from origin/main' \
		'make test-webkit     Run WebKit-tagged tests' \
		'make test-live      Smoke-test the deployed URL' \
		'make hooks          Install lefthook Git hooks' \
		'make check          Alias for test-fast' \
		'make clean          Remove generated reports and caches'

install:
	$(NPM) ci
	npx playwright install chromium

format:
	$(NPM) run format

format-check:
	$(NPM) run format:check

lint: lint-ox lint-biome

lint-ox:
	$(NPM) run lint:ox

lint-biome:
	$(NPM) run lint:biome

analyze:
	$(NPM) run analyze

static:
	$(NPM) run test:static

test:
	$(NPM) test

test-unit:
	$(NPM) run test:unit

test-contract:
	$(NPM) run test:contract

test-fast:
	$(NPM) run test:fast

test-e2e:
	$(NPM) run test:e2e

test-smoke:
	$(NPM) run test:smoke

test-screens:
	$(NPM) run test:screens

test-gameplay:
	$(NPM) run test:gameplay

test-modes:
	$(NPM) run test:modes

test-profile:
	$(NPM) run test:profile

test-responsive:
	$(NPM) run test:responsive

test-a11y:
	$(NPM) run test:a11y

test-visual:
	$(NPM) run test:visual

test-perf:
	$(NPM) run test:perf

test-resilience:
	$(NPM) run test:resilience

test-webkit:
	$(NPM) run test:webkit

test-regression:
	$(NPM) run test:regression

test-all:
	$(NPM) run test:all

test-affected:
	$(NPM) run test:affected

test-live:
	$(NPM) run test:live

hooks:
	$(NPM) run hooks:install

check: test-fast

clean:
	rm -rf test-results playwright-report blob-report coverage
