# Automated verification

Use Node 24 and `pnpm install --frozen-lockfile`. Install Chromium once with
`pnpm exec playwright install chromium` or set IMS_CHROMIUM to a local executable.
Cloud uses /usr/bin/chromium automatically outside CI.

Run `pnpm verify` from the root. The API and browser tests start their own
servers. Stop any other Vite instance on 5173 first. PostgreSQL must be running
with permission to create a database. The default is the prepared Cloud socket
or postgres://postgres:postgres@127.0.0.1:5432/postgres. Set IMS_TEST_ADMIN_URL
to override with a loopback connection. Each run creates a random ims_test_
database, seeds isolated tenants and removes the database and test uploads on exit.
It ignores the application's DATABASE_URL and .env.local.

| Command | Scope |
| --- | --- |
| `pnpm test` | Material quantities and fulfillment states, no database |
| `pnpm test:api` | Auth, tenant isolation, validation, pilot workflow |
| `pnpm test:e2e` | Vite, real sign-in, reload, logout, catalog and checkbox |
| `pnpm test:integration` | Both suites with shared temporary fixtures |

Use `pnpm smoke:pilot` directly only for a disposable running tenant. It writes
records and receipt photos. See [pilot runbook](docs/pilot-runbook.md).

GitHub Actions runs verify for public main pushes and PRs to main on standard
Ubuntu runners with a 15-minute limit. Superseded runs are cancelled. Failure
screenshots expire after three days. Review billing before changing visibility.

## Manual Test Procedure (10 Steps)

1) Start the server and log in as admin.
- Do: Run `node server.js`, open the app, log in with an admin account.
- Expect: You land on the admin dashboard with no auth errors.

2) Create a new project.
- Do: Go to Work Hub and create a project with a unique code.
- Expect: The project appears in the projects list and the report card view.

3) Edit the project.
- Do: Open the edit modal, change status/dates/notes, and save.
- Expect: Updates persist and show on the project list/report card.

4) Add a procurement order.
- Do: Procurement & Allocation -> add an order line, submit, confirm in the review modal.
- Expect: The order appears in the "Recently Registered Orders" table with open quantity.

5) Check in the order.
- Do: Operations -> check in the order line you just created.
- Expect: Available inventory increases and the order open qty decreases.

6) Reserve stock to the project.
- Do: Allocation -> reserve the item for your project.
- Expect: The reservation appears in the reservation table for that project.

7) Check out items to the project.
- Do: Operations -> check out some quantity for that project.
- Expect: Project Report shows checked out quantity and status updates.

8) Reassign reserved stock.
- Do: Allocation -> reassign reserved stock from your project to another project or General.
- Expect: The original project reserved count goes down; the destination reflects the change.

9) Submit and view support tickets.
- Do: Open Support page and submit a ticket with subject + details.
- Expect: Ticket appears in "My Tickets"; admin/dev sees it in Seller Admin -> Support Tools.

10) Verify Seller Admin tenant management.
- Do: Seller Admin -> create a new tenant, then refresh the client table.
- Expect: New tenant shows with code, status, plan, and user count.
