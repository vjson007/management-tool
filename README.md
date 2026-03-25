# ChitFund Manager

A Progressive Web App (PWA) for managing chit funds — completely offline, with all data stored locally on your device.

---

## Features

- **Dashboard** — Overview of active groups, total collected, pending amounts, and recent activity
- **Chit Groups** — Create and manage chit fund groups with amounts, duration, and status
- **Members** — Add members to groups with contact details
- **Contributions** — Track monthly payments (paid, pending, overdue)
- **Auctions** — Record auction results and winners each month
- **Reports** — Charts and analytics: monthly collection, payment status, group performance, top contributors
- **Data Management** — Export/import data as CSV (opens in Excel/Google Sheets) and full JSON backup/restore
- **Authentication** — Secure login with SHA-256 hashed password stored locally
- **Offline Support** — Works without internet; installable as an app on mobile and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |
| Routing | Wouter |
| Data Fetching | TanStack Query v5 |
| Storage | Browser localStorage (no database) |
| Backend | Express.js (serves the app shell only) |
| Build | Vite |
| PWA | Service Worker + Web App Manifest |

---

## Data Storage

All data is stored in your **browser's localStorage** — nothing is sent to any server.

| localStorage Key | Contents |
|---|---|
| `chitfund_groups` | Chit group records |
| `chitfund_members` | Member profiles |
| `chitfund_contributions` | Monthly payment records |
| `chitfund_auctions` | Auction results |
| `chitfund_auth` | Login credentials (hashed, never plain text) |

> **Important:** Clearing your browser's site data will erase all records. Use **Data → Full Backup** regularly to save a JSON backup file.

---

## Getting Started

### Prerequisites

- Node.js v18 or higher
- npm

### Installation

```bash
# 1. Extract the zip and enter the folder
cd chitfund-manager

# 2. Install dependencies
npm install

# 3. Start the app
npm run dev
```

The app will be available at **http://localhost:3000**

### First Run

1. You will be prompted to create a username and password
2. Credentials are stored securely on your device only
3. Sample data is loaded automatically so you can explore the app

---

## Export & Import

Go to **Data** in the sidebar:

- **Export CSV** — Download any data type as a `.csv` file (opens in Excel, Google Sheets, LibreOffice)
- **Import CSV** — Upload a `.csv` file to add records (export first to see the correct column format)
- **Full Backup** — Download all data as a single `.json` file
- **Restore** — Upload a backup `.json` file to restore all data

### Import Order (when starting fresh)

1. Chit Groups
2. Members (requires groups to exist)
3. Contributions / Auctions (requires members and groups)

---

## Install as App (PWA)

The app can be installed directly from your browser:

- **Chrome / Edge (Desktop):** Click the install icon in the address bar
- **Chrome (Android):** Tap the browser menu → "Add to Home Screen"
- **Safari (iPhone/iPad):** Tap Share → "Add to Home Screen"

Once installed, it works fully offline.

---

## Project Structure

```
chitfund-manager/
├── client/
│   └── src/
│       ├── pages/
│       │   ├── dashboard.tsx
│       │   ├── chit-groups.tsx
│       │   ├── members.tsx
│       │   ├── contributions.tsx
│       │   ├── auctions.tsx
│       │   ├── reports.tsx
│       │   ├── data-management.tsx
│       │   ├── login.tsx
│       │   └── setup.tsx
│       ├── components/
│       │   └── app-sidebar.tsx
│       └── lib/
│           ├── store.ts        # All localStorage read/write functions
│           ├── auth.ts         # Login, logout, password hashing
│           └── export.ts       # CSV and JSON export/import
├── server/                     # Express backend (serves the app only)
├── shared/
│   └── schema.ts               # TypeScript types and Zod schemas
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker (offline support)
│   └── favicon.png
└── package.json
```

---

## Security

- Passwords are hashed with **SHA-256** via the browser's Web Crypto API before storage
- No data ever leaves your device
- Sessions are stored in `sessionStorage` and cleared when the browser tab is closed

---

## License

MIT — free to use and modify.
# Management-tool-
# Management-tool-
# Management-tool-
# Management-tool-
# Management-tool-
