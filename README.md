# support-ticket-dashboard

An analytics dashboard for helpdesk tickets that runs entirely in the browser. Load a ticket export and see who closed what, how fast work moves, and where requests come from, with no backend and no data leaving your machine.

## Stack

- React 19 + TypeScript
- Vite
- Recharts (charts), date-fns (dates)
- Vitest (unit tests), ESLint

## Features

- **Filters** by developer, status, department, ticket group, free-text search and date range, applied to every chart and table at once.
- **Productivity metrics and trends:** completed vs. open tickets, monthly completions and new tickets, busiest weekdays.
- **Breakdown charts** by status, department and ticket group.
- **Searchable, sortable, paginated ticket table.**
- **Fair ownership rule:** a ticket counts for the person who claimed it; unclaimed tickets fall back to the last person who updated them.

## Run locally

Requirements: Node.js 20+.

```bash
git clone https://github.com/Brayanketchup/support-ticket-dashboard.git
cd support-ticket-dashboard
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm test           # unit tests
```

## Data

The demo uses `public/data/tickets.sample.json`: 320 **fictional** tickets (invented names, `@example.com` emails) created by `npm run generate-data`.

To analyze your own export, save it as `public/data/tickets.json` (an array of tickets with the fields in [`src/types/Ticket.ts`](src/types/Ticket.ts)). The dashboard loads it instead of the sample. That file is in `.gitignore`, so real ticket data is never committed.
