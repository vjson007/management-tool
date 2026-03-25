# ChitFund Manager

A Progressive Web App (PWA) for managing chitfund groups, built with React + TypeScript + Tailwind CSS. All data is stored locally on the device using localStorage — works completely offline.

## Architecture

**Full-stack with local-first storage:**
- Frontend: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- Backend: Express (serves the app)
- Data persistence: localStorage (no backend DB needed)
- PWA: Service worker + Web App Manifest for offline/installable support

## Features

- **Dashboard**: Overview of all chit groups, payment status, recent auctions
- **Chit Groups**: Create/edit/delete chitfund groups with status tracking
- **Members**: Add/manage members across groups with contact info
- **Contributions**: Track monthly payments — paid, pending, overdue
- **Auctions**: Record auction results — winner, winning bid, amount received
- **Reports**: Charts showing monthly collection, payment distribution, group performance

## Key Files

- `client/src/lib/store.ts` - All localStorage CRUD operations + seed data
- `shared/schema.ts` - TypeScript types and Zod schemas for all entities
- `client/src/pages/` - All pages (dashboard, chit-groups, members, contributions, auctions, reports)
- `client/src/components/app-sidebar.tsx` - Navigation sidebar
- `client/public/manifest.json` - PWA manifest
- `client/public/sw.js` - Service worker for offline support

## Data Model

- **ChitGroup**: id, name, totalAmount, monthlyContribution, duration, startDate, status
- **Member**: id, chitGroupId, name, phone, email, address, status, joinDate
- **Contribution**: id, chitGroupId, memberId, month, year, amount, paidDate, status
- **Auction**: id, chitGroupId, winnerId, month, year, auctionDate, totalPot, winningBid, amountReceived

## PWA

The app registers a service worker on load that caches all static assets, enabling full offline functionality. The Web App Manifest allows installation on mobile and desktop devices.

## Seed Data

On first load, the app seeds 3 sample chitfund groups, 7 members, 8 contributions, and 3 auctions to demonstrate functionality.
