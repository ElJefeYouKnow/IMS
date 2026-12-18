# Run IMS in Codex Cloud

These commands target the prepared Linux workspace with IMS in /workspace/IMS.
For other machines see the README. Check the current Cloud environment status and
HTTP portals first. A configured port can exist while the server is stopped.

## Start or reuse the development server

Run from Bash. Check the existing listener before starting anything.

```bash
cd /workspace/IMS
curl -fsS http://127.0.0.1:3001/dashboard.html | grep '<title>'
```

Reuse a running IMS instance. If another service owns the port, leave it alone.
For a stopped instance with the prepared local cluster, run the following in a
long-running terminal. Only start PostgreSQL if its status says it is stopped.

```bash
mkdir -p /workspace/work
pg=/workspace/local/postgres/node_modules/@embedded-postgres/linux-x64/native/bin/pg_ctl
db=/workspace/local/pgdata
"$pg" -D "$db" status
# If stopped, keep PostgreSQL on its private Unix socket
"$pg" -D "$db" -l /workspace/work/db.log -o "-k $db -h ''" start
```

```bash
cd /workspace/IMS
NODE_PATH=/workspace/local/ims/node_modules \
DATABASE_URL='postgresql://postgres@localhost/postgres?host=/workspace/local/pgdata' \
DATABASE_SSL=false PORT=3001 node server.js
```

The prepared modules live outside the checkout. If the cluster or modules are
missing, check environment setup before proceeding. Never point pilot tests at
production. Restart the IMS process after server.js changes. After sleep, check
both processes again. This manual launch may need repeating.

## Render the admin dashboard

Use a separate scratch directory outside the web root. The npm package is
@playwright/cli. The following uses system Chromium in the isolated Cloud
container. Limit this unsandboxed browser session to trusted local IMS pages.

```bash
mkdir -p /workspace/work/ims-browser
cd /workspace/work/ims-browser
export HOME="$PWD" PATH="$PWD/node_modules/.bin:$PATH"
npm install --cache ./cache --no-audit --no-fund @playwright/cli@0.1.27
cat > config.json <<'JSON'
{"browser":{"browserName":"chromium","launchOptions":{"executablePath":"/usr/bin/chromium","args":["--no-sandbox"]}}}
JSON
playwright-cli -s=ims open http://127.0.0.1:3001/login.html --config=config.json
playwright-cli -s=ims resize 1440 960
playwright-cli -s=ims snapshot
```

Wait for dashboard.html and the Executive Snapshot. Repeat snapshot if needed.
Confirm all four requests return 200 in the browser session before capturing.

```bash
playwright-cli -s=ims eval 'async () => Promise.all(["auth/me","dashboard/admin","dashboard/manager?days=7","workflows/overview"].map(async path => [path,(await fetch("/api/"+path)).status]))'
playwright-cli -s=ims screenshot --filename=dashboard.png
playwright-cli -s=ims close
```

For regression coverage, pnpm run smoke:pilot checks the same routes and writes
sample business records. Use a disposable local admin tenant with IMS_BASE_URL,
IMS_EMAIL, IMS_PASSWORD and IMS_TENANT_CODE set privately. See scripts/pilot-smoke.js.

## Open from another device

1. Read the current environment_status HTTP portal URL for port 3001. If absent,
   the owner can add 3001 under Edit Environment → HTTP Previews and choose
   Apply to this chat. Recheck status for the assigned URL.
2. Check the listener from the Cloud machine with
   `curl --noproxy '*' -fsSI "http://$(hostname -I | cut -d' ' -f1):3001/login.html"`.
   Give the owner the assigned HTTPS URL with /login.html or /dashboard.html.
   Localhost in their browser points to their device.
3. Cloud access and IMS login are separate. The hosted page requires an IMS
   test admin email and password. Loopback /login.html can automatically sign
   in as Dev. Its cookies do not transfer to the hosted origin. Use a fresh
   browser session on the hosted origin to test real sign-in. If redirected
   back, check POST /api/auth/login then GET /api/auth/me for a missing session.
   For HTTP 500 responses check server and PostgreSQL logs. The inventory_counts
   timestamp is countedAt.
4. Attach the PNG when supported. Tool output alone may be invisible to the user.
   For a non-sensitive test screenshot you can copy dashboard.png to a unique,
   untracked PNG name in /workspace/IMS and link that path on the private preview.
   Verify the image loads. Remove the copy when no longer needed. Never serve
   session files, credentials or browser logs.
