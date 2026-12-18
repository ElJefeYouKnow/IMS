# IMS in Codex Cloud

For local startup, authenticated dashboard checks, screenshots and private preview links,
read [docs/cloud-preview.md](docs/cloud-preview.md). This workspace uses PostgreSQL,
port 3001 and Playwright CLI. Check the current environment before reusing any URL.
Loopback auto-login can mask hosted sign-in issues. Verify API responses as well as the page.
Keep credentials, browser state, screenshots and generated receipt photos out of commits.

## Save progress across chats

As you work, verify each coherent change, commit it, and push it to origin/main
so the next chat can pick it up. Stage only files relevant to the task. Fetch
origin/main first and integrate upstream changes safely. Never force-push.
Verify the remote commit and report any push failure or branch protection.
