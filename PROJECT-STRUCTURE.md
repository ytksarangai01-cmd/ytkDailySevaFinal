# YTK Daily Seva - Project Structure (Pro Layout Guide)

This project is served from:

- `C:\xampp\htdocs\ytkdailyseva-CC`

Use this structure so any developer can understand the system quickly.

## Root

- `api/` - PHP backend endpoints, auth, DB bootstrap
- `src/` - React TypeScript app source
- `public/` - static public assets copied to build
- `dist/` - production frontend build output (generated)
- `database/` - SQL schemas/seeds/migrations
- `scripts/` - deployment, LAN, backup, diagnostics, utility scripts
- `.env` - active local environment
- `.env.example` - environment template
- `README.md` - main onboarding
- `SETUP-XAMPP.md` - XAMPP setup reference
- `LAN-SETUP.md` - LAN setup guide
- `OPERATIONS.md` - operational runbook

## scripts/ (Operational Command Center)

- `deploy-to-xampp.ps1` - copies API + `dist` to XAMPP target folder
- `setup-lan.ps1` - configures LAN/firewall (requires Administrator for firewall)
- `run-setup-lan-as-admin.cmd` - launches `setup-lan.ps1` with UAC elevation
- `offline-ready-check.ps1` - complete offline diagnostics (IP, DHCP, API, firewall, risks)
- `offline-ready-check.cmd` - one-click wrapper for offline diagnostics
- `project-tree.cmd` - prints full folder tree for quick audits
- `backup-database.ps1` - DB backup utility
- `setup-backup-task.ps1` - backup task scheduling helper

## Build and Deployment Rules

- Build output must stay in `dist/` inside project root.
- Do not keep a sibling `C:\xampp\htdocs\dist` folder (stale duplicate risk).
- Frontend API base must match deployment folder:
  - `VITE_API_BASE=/ytkdailyseva-CC/api`
- App LAN URL format:
  - `http://<server-ip>/ytkdailyseva-CC/`
- API health URL format:
  - `http://<server-ip>/ytkdailyseva-CC/api/health.php`

## Daily Ops (Recommended)

1. Start XAMPP: Apache + MySQL.
2. Run `scripts\offline-ready-check.cmd`.
3. If firewall warning appears, run `scripts\run-setup-lan-as-admin.cmd`.
4. Share LAN URL shown by diagnostics with client PCs.
5. If app code changed, run `npm run build` and redeploy if required.

