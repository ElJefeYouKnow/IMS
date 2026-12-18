# IMS Mobile (Option B - React Native/Expo)

This is a starter Expo app that talks to the existing Express/PostgreSQL API. It includes login and simple dashboard views for admin/employee roles.

## Prereqs
- Node 24 with Corepack
- Use the workspace CLI via `pnpm exec expo`
- Your API reachable at `https://modulr.pro` (or set `EXPO_PUBLIC_API_BASE`)

## Install & Run
```bash
cd mobile
corepack enable pnpm
pnpm install --frozen-lockfile
EXPO_PUBLIC_API_BASE=https://modulr.pro pnpm start
# then press i for iOS simulator or scan the QR with Expo Go
```

This app has an independent pnpm lockfile and uses hoisted dependencies for Expo.
New dependency releases must be at least seven days old.

## Notes
- Role header: the app sends `x-user-role` from the logged-in user to satisfy server RBAC.
- Default admin (if none exist): admin@example.com / ChangeMe123!
- Next steps: add real navigation (React Navigation), secure token storage (SecureStore/Keychain), offline caching, and feature screens (Operations, Catalog, History, Settings).***
