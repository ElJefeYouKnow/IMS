# Next task: Modernize IMS for agent-driven development

IMS is a codebase written by and for agents. Humans set product direction and review outcomes. Design the code so an agent can find the right place to make a change, express the change with strong types, and see whether it worked. Make common mistakes hard to write and easy to diagnose.

## Target architecture

- Move the web app to TanStack Start with React and strict TypeScript. Keep PostgreSQL and introduce versioned schema migrations. Organize code around workflows such as inventory movements, reservations, purchasing, and jobs. Keep business rules in server-side modules that web routes and API handlers can both call.
- Use Better Auth for identity and sessions. Keep tenant membership and workflow permissions explicit on the server. Derive tenant context from the authenticated user, check permissions at the operation boundary, and scope database access to that tenant. Preserve existing data and plan how existing users will sign in before switching authentication.
- Keep a stable, typed HTTP API for the mobile client. Validate request payloads and external inputs at runtime, and derive TypeScript types from those schemas where practical. Use typed database queries and explicit workflow states so invalid transitions and missing tenant context are hard to express. Keep unchecked casts and `any` out of business logic.
- Migrate to pnpm 12. Pin the version for the web and Expo projects, regenerate their lockfiles, and verify frozen installs and the existing checks locally and in CI.
- Upgrade PostgreSQL from 17 to 19, subject to hosting and extension compatibility. Align local development and CI with the target major version. Rehearse the upgrade and rollback on a restored copy, then verify schema migrations, inventory workflows, and tenant isolation before upgrading deployed data.

## Visible validation loops

- Extend `pnpm dev` with a documented way to start the app against a seeded development database. Use deterministic fixtures for at least two tenants, representative roles, and realistic inventory workflows. Document the dev sign-in and how to reset the fixture data.
- Build on `pnpm verify` and the existing disposable PostgreSQL checks. Keep the same verification command in local development and CI. Include strict type checking, focused workflow tests, and a production build. Failures should identify the operation and the expectation that failed.
- Make browser checks repeatable against the seeded app. Verify that users can see inventory changes, receive actionable error messages, and find the corresponding audit history. Make browser traces or screenshots available when a check fails.
- Add regression checks for stock movements, reservation conflicts, permissions, and cross-tenant access. Verify that a rejected or retried operation leaves stock and audit history consistent.

## First implementation slice

Take one inventory movement from sign-in through UI, typed input validation, authorization, database transaction, and visible confirmation. Prove the setup with an allowed action and a cross-tenant denial. Use that slice as the reference for migrating the remaining workflows, then verify existing data and mobile API behavior before retiring the corresponding legacy routes.
