# Wastree — One Sale, One Tree (clickable prototype)

Front-end-only demo of the full Wastree business model on one platform. All data is mock, stored in the
browser (localStorage) so actions survive a refresh. Reset any time: Admin → Settings → Reset demo data.

## Run
Already running in this workspace (Vite on port 3000). Manually: `cd frontend && yarn && yarn dev`.

## Demo accounts (password for all: `demo123`)
customer@wastree.com • dealer@wastree.com • pickup@wastree.com • warehouse@wastree.com •
treepartner@wastree.com • admin@wastree.com — or use the one-click "Explore as…" cards on /login.

## Guided Demo
The orange **Guided Demo** button (bottom-right, every page) lists the 8 walkthrough steps and jumps to the
right role and screen for each.

Stack: React 19 + Vite + TypeScript, Tailwind v4 + shadcn/ui, React Router, Recharts, Leaflet + OpenStreetMap,
qrcode.react. See `memory/SPEC.md` for the data model and code map.
