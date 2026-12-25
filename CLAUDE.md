# Flanr

Flanr is a web app for tracking and rating visited cities, similar to Letterboxd and Strava. This repository contains the MVP: a Next.js web client and a standalone Hono API. Mobile apps are not part of the MVP.

## Documents

- `docs/CONCEPT.md` — product concept, the source of intent.
- `docs/SRS.md` — requirements (SRS). The source of truth for behaviour.
- `docs/MVP.md` — implementation plan by phases.
- `test-data/travels.csv` — real travel data of the owner, used for seeding and tests. It is personal data and stays local: the folder is gitignored and the repository is public. Never commit it or copy its rows into fixtures.

Before working on a feature, read the relevant requirements in the spec. Reference requirement IDs (for example `FR-VIS-004`, `BR-002`) in commit messages, PR descriptions and test names.

If the spec is unclear, contradicts itself or is missing something, stop and ask instead of guessing. Do not change the spec or the concept without asking. When a decision is made, update the spec and, if needed, the plan.

## Stack

- Monorepo with pnpm workspaces: `apps/web`, `apps/api`, `packages/shared`, `packages/data-import`.
- TypeScript in strict mode everywhere.
- Web: Next.js (App Router, SSR), Tailwind CSS, Clerk, Mapbox GL JS.
- API: Hono with `@hono/zod-openapi`. The OpenAPI document is generated from the zod schemas and is the API contract.
- Database: PostgreSQL with PostGIS, Drizzle ORM, versioned migrations.
- Tests: Vitest for unit and integration tests, Playwright for end-to-end tests.

## Rules

- The web client never accesses the database directly. All data goes through the API.
- Shared types and schemas live in `packages/shared`.
- Every business rule from section 3 of the spec has automated tests.
- Validate all API input with zod. Return errors in RFC 9457 format.
- Check authorisation on every API request that reads or changes user data.
- No secrets in the repository. Use `.env` files that are gitignored, with `.env.example` committed.
- All user-facing text goes into translation files (English only for now).
- Keep changes focused on one phase at a time. During the MVP a phase can be one PR or a few, with one commit per feature; requirement IDs go in each commit.

## Working with the owner

The owner reviews all code. Write code that is easy to read and review: clear names, small functions, comments only where the reason is not obvious. Explain non-obvious decisions in the PR description.

During the MVP the owner does not review every PR before it is merged. Run format, lint, typecheck and unit tests after every commit. Merge your own PR once its CI is green.

Small changes that touch no feature, such as a fix in the documents, the tooling or the tests, or undoing a mistake, may be committed straight to `main` without a PR during the MVP, after format, lint, typecheck and unit tests pass. Anything visible in the UI or on the map still goes through a PR.

Do not run the full end-to-end suite on the owner's computer: it loads the laptop heavily. GitHub CI runs it on every pull request. To check a change with the end-to-end tests before it is ready, push the branch and open a draft PR, and read the results from its CI. Only when a local run is really needed, run single tests (one spec file or `--grep`), and still prefer the results from GitHub.

For a change the owner should see first (anything visible in the UI or on the map), start the dev server and let the owner try the change before the PR is merged. Keep a "Decisions worth a look" section in the PR description: the owner reads that part.

Start and stop the dev server only with `tools/flanr` (the owner has it as the command `flanr`), never with `pnpm dev`, `next dev` or `docker compose` directly. It starts the database, the API and the web server together. To stop, end the script itself (Ctrl+C, closing its terminal, or the stop button of the app): it then stops all of them, the database container too, so that nothing keeps loading the owner's laptop. When something about starting or stopping changes, such as a new service, a port or a command, change the script in the same commit.

Every time you start the dev server (or report that it is running), remind the owner of the Tailscale link to it and the login to test the map with. Both live in the gitignored `.env` (`DEV_TAILSCALE_URL`, `DEV_TEST_LOGIN_EMAIL`, `DEV_TEST_LOGIN_PASSWORD`), never in the repository. If a value is empty, say so and ask the owner for it.

Every time you start the dev server, remind the owner, besides the usual localhost links:

- the dev server's Tailscale address (`DEV_TAILSCALE_URL` in `.env`), with the same paths as the localhost links;
- the account to sign in with when testing the map (`DEV_TEST_LOGIN_EMAIL` and `DEV_TEST_LOGIN_PASSWORD` in `.env`).

Read the values from `.env` and never write them into committed files: the repository is public. If a value is empty, say so.

Chat with the owner in Russian or English. All code, comments, commit messages and documents are in English.
