# IMS

IMS is a multi-tenant inventory and operations app for stock movements,
reservations, purchasing, jobs, and reporting. The web app uses Node 24, pnpm 10,
Vite, Express, and PostgreSQL 17. `server.js` serves the API, `js/` contains browser
code, and `mobile/` is a separate Expo app. [TASK.md](TASK.md) records the next
architecture migration.

## Development and validation

This codebase is written by and for agents. Use strong types and runtime
validation at boundaries so invalid states are hard to express. Make validation
visible through reproducible fixtures, actionable failures, and browser checks for
user-facing changes. Use `pnpm dev` for local development and `pnpm verify` for the
full check. See [Cloud setup](docs/cloud-preview.md) and [Testing](TESTING.md).
Keep secrets, local database contents, user uploads, and generated files out of Git.

## Commit and push as you work

Check visibility before pushing. **If private or moving to private, alert the user,
pause frequent main pushes and disable or review CI for billing first.**
When public, fetch `main` and work from its current tip. Verify each coherent
change, commit only task-related files, push the commit directly to `origin/main`,
and confirm it reached the remote. Do this throughout the task as each verified
change is ready. If `main` advances, integrate the new commits and verify again
before pushing. Never force-push.
