# pogs v2 (prototype)

A frontend-only prototype of **pogs**: a couples app for tasks and notes, split into three columns: **partner 1 · both of us · partner 2**.

Built with Angular 22 (standalone, zoneless, signals) and a "liquid glass" look: translucent, blurred surfaces over a colorful backdrop. Light and dark follow the system setting.

## Run

```bash
npm install
npm start          # http://localhost:4200
npm test           # unit tests (Vitest)
npm run build
```

There is no backend. Data is saved in the browser's `localStorage` and seeded with sample pogs on first load. To reset, clear site data or run `localStorage.clear()` in the console.

## Views

- **Board** (`/board`): every pog in three columns. On wide screens all three sit side by side; on phones you swipe left and right (scroll-snap) or tap the pills to jump. It opens on the shared column. You can filter by All, Upcoming or Someday, and hide done items.
- **Calendar** (`/calendar/:date`): a month grid with colored dots for each partner's pogs that day. Picking a day shows that day's three columns. The day is in the URL, so you can link to it, and arrow keys move between days.

You can add a pog from any column's quick-add field (tap the circle to switch between task and note) or from the **+** button, which uses the day you're looking at in Calendar. Tap a pog to edit it, change who it's for, or set its date. Deleting shows an Undo toast. To rename the partners, tap the names in the header.

## State

| File | Holds |
| --- | --- |
| `core/pogs.store.ts` | Pogs (`signal`), derived `byId` / `countsByDay` (`computed`), CRUD + undo |
| `core/partners.store.ts` | Partner names, column labels, initials |
| `core/ui.store.ts` | Editor and settings sheets, and the date new pogs default to |
| `core/persisted-signal.ts` | A `signal` kept in sync with `localStorage` through an `effect` |

Components get data through signal `input()`s and read from or call the stores with `inject()`. Calendar takes its date from the route through `withComponentInputBinding()`, and its visible month is a `linkedSignal` that follows the selected day but can be paged on its own.
