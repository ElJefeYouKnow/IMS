# Inventory Management System

Full-stack inventory management with dashboard, check-in/check-out, reservations, job tracking, and catalog management.

## Web development

Use Node 24, PostgreSQL 17 and the pnpm version pinned in package.json.
See [Cloud setup](docs/cloud-preview.md) for the prepared database and Playwright CLI.

```sh
corepack enable pnpm
pnpm install --frozen-lockfile
# Configure a local PostgreSQL database in .env.local using .env.local.example
pnpm dev
```

Open http://127.0.0.1:3001/login.html. Vite watches the browser assets and
proxies /api to Express on loopback port 3002. Use IMS_WEB_PORT and IMS_API_PORT
to change these. Set CODEX_PREVIEW_HOST to the exact private preview hostname
only when exposing the development server in Cloud.

- `pnpm check` runs TypeScript, ESLint and Prettier. Type checking and formatting
  focus on new modules, tooling and tests. Existing JS also gets basic lint checks.
- `pnpm test` runs Vitest. Use `pnpm test:watch` while editing calculations.
- `pnpm test:api` and `pnpm test:e2e` use disposable databases. See [Testing](TESTING.md).
- `pnpm verify` runs all checks, the multipage build and integration tests.
- `pnpm build` produces frontend assets in dist. Existing deployments still use
  `pnpm start` to serve the original frontend and API from Express.

Dependency updates must use pnpm. The workspace waits 10,080 minutes (seven days)
before resolving new versions. Commit pnpm-lock.yaml. CI uses frozen installs.
The separate Expo app in mobile has its own dependency setup.

## Express-only quick start (Windows)

1. **Install dependencies** (first time only):
```powershell
cd D:\IMS
pnpm install --frozen-lockfile
```

2. **Start the server**:
```powershell
# set your DB connection
set DATABASE_URL=postgres://user:pass@host:5432/ims
set DATABASE_SSL=true   # use false only for local non-TLS
pnpm start
# or use the setup script:
.\start.ps1
```

3. **Open in browser**:
- Admin Dashboard: http://localhost:8000/dashboard.html
- Employee Dashboard: http://localhost:8000/employee-dashboard.html
- Operations (all modes: check-in/out/reserve/return): http://localhost:8000/inventory-operations.html
- Inventory List: http://localhost:8000/inventory-list.html
- Project Report: http://localhost:8000/job-creator.html#report
- Catalog (Admin): http://localhost:8000/item-master.html
- Job Creator (Admin): http://localhost:8000/job-creator.html
- Register Order (Admin): http://localhost:8000/order-register.html
- Settings: http://localhost:8000/settings.html (admin) or http://localhost:8000/settings-employee.html
- Auth: http://localhost:8000/login.html and http://localhost:8000/register.html

> The first registered user becomes an admin by default.

## Production (Modulr.pro)

Set these environment variables for the single-domain deployment:

```powershell
set NODE_ENV=production
set BASE_DOMAIN=modulr.pro
set PUBLIC_BASE_URL=https://modulr.pro
set COOKIE_SECURE=true
set SESSION_STORE=db
set SESSION_SECRET=<strong-random-secret>
```

## Features

### Catalog (Admin)
- Add, edit, delete items in catalog
- Define SKU, name, category, unit price
- Employees use SKU to quickly access item info

### Check-In
- Receive inventory with optional job assignment
- Auto-lookup item details by SKU
- Track location and notes

### Check-Out
- Remove inventory for jobs
- Specify reason (sale, damage, return, etc.)
- Track which job used what inventory

### Reservations
- Reserve items for specific jobs with expected return dates

### Inventory List
- View all items with current stock levels
- Columns: In, Out, Reserved, Available
- Search by code or name

### Job Report
- See inventory usage by job
- Track what was checked in/out/reserved per job
- Export to CSV

## API Endpoints

### Items (Catalog)
- `GET /api/items` - List all items
- `POST /api/items` - Add/update item
- `DELETE /api/items/:code` - Delete item by code

### Inventory Transactions
- `GET /api/inventory` - Get all transactions
- `POST /api/inventory` - Check in (type: 'in')
- `POST /api/inventory-checkout` - Check out (type: 'out')
- `POST /api/inventory-reserve` - Reserve (type: 'reserve')
- `POST /api/inventory-return` - Return checked-out items

### Data Storage
- PostgreSQL (configured via `DATABASE_URL`); tables auto-create on startup
