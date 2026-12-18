# IMS

Node 24, pnpm 10, Express and PostgreSQL. See [Cloud setup](docs/cloud-preview.md).
Use `pnpm dev` and `pnpm verify`. Keep secrets and generated files out of Git.

Check visibility before pushing. **If private or moving to private, alert the user,
pause frequent main pushes and disable or review CI for billing first.**
When public, fetch main, verify and commit each coherent change, push to origin/main
and confirm the remote commit. Never force-push.
