# Sprint Board Pro — React + Vite

A Trello-style Kanban task board with a stats dashboard and a built-in Pomodoro timer, built as a **state-driven React application**, scaffolded with **Vite**. Same dark "glass pill" visual theme throughout — new features were built to match the existing tokens, not bolted on with a different look.

## What's new in this pass

| Feature | Where it lives |
|---|---|
| **Stats dashboard** (Total, Pending, Completed, High Priority, Overdue, Due Today, Completion %, Pomodoros) | `src/components/StatsBar.jsx` — pure presentation over numbers computed by `computeStats()` in the same file, from `App.jsx`'s `tasks` array. |
| **Due dates on tasks** | `AddTaskForm.jsx` adds a date picker next to priority. `TaskCard.jsx` renders a badge ("Due 10 Jul" / "Due Today" / "Overdue") via `describeDueDate()` in `constants.js`. |
| **Pomodoro focus timer** | `src/components/PomodoroTimer.jsx` — a self-contained countdown ring with Focus 25 / Short 5 / Long 15 presets, Start/Pause, Reset, Skip, and a session counter ("Session 2 of 4 · 1 completed today"). Completed focus sessions are reported up to `App.jsx` and persisted to `localStorage` so the "Pomodoros" stat and the count survive a refresh, resetting automatically on a new day. |
| **Sort dropdown** | `App.jsx` — Newest / Oldest / Priority / Due date, applied after the search filter. |
| **Keyboard-shortcuts popover** | The ⌨ button in the top controls row toggles a small popover with the same shortcut hints that used to live only in the footer. |
| **Light / dark theme toggle** | `index.css` scopes every color token under `[data-theme="dark"]` / `[data-theme="light"]`. `App.jsx` holds `theme` in `useLocalStorage("sprintboard:theme", "dark")` and a one-line `useEffect` sets `data-theme` on `<html>` — every component just reads CSS variables, so nothing else needed to change. |

## Sprint deliverables — what's implemented and where

### Phase 1 — Base MVP (P0)
| Requirement | Implementation |
|---|---|
| 3-column layout (To Do / In Progress / Done) | `src/constants.js` defines the column list; `App.jsx` maps over it and renders one `<Column>` per entry. |
| Add Task | `AddTaskForm.jsx` captures text + priority + due date in local state, then calls `onAdd()` — `App.jsx`'s `addTask()` pushes a new task object into the `tasks` array via `setTasks`. |
| Delete Task | Every `TaskCard` has a ✕ button wired to `onDelete(task.id)` → `App.jsx`'s `deleteTask()`, which filters the task out of state. |
| Move Task | ‹ › buttons on each card call `onMove(id, columnId)` → `moveTask()`, which maps over `tasks` and updates the matching task's `column` field. |

### Phase 2 — Priority 1 Features
| Requirement | Implementation |
|---|---|
| Inline Editing | `TaskCard.jsx` holds local `isEditing` / `draft` state. Clicking the task text swaps it for an `<input>`; `Enter` or blur commits the edit up to `App.jsx` via `onEdit()`, `Esc` cancels without touching shared state. |
| Priority System | Dropdown in `AddTaskForm.jsx` (High / Medium / Low, with icons from `PRIORITIES` in `constants.js`) sets `task.priority`. `TaskCard` renders `data-priority={...}` on the card, and `index.css` conditionally colors the left accent bar and the priority badge based on that attribute — no inline style logic in JS. |
| State Persistence | `src/hooks/useLocalStorage.js` is a drop-in replacement for `useState` that reads from `localStorage` on first render and writes to it on every change. `App.jsx` uses it for the `tasks` array (`sprintboard:tasks`) and for the Pomodoro count (`sprintboard:pomodoro`). |

### Phase 3 — Stretch Goals (P2)
| Requirement | Implementation |
|---|---|
| Drag-and-Drop | Used **`@dnd-kit/core`** (actively maintained; `react-beautiful-dnd` is in maintenance mode and doesn't officially support React 18 strict mode). `App.jsx` wraps the board in `<DndContext>`; `Column.jsx` calls `useDroppable` to register each column as a drop target, `TaskCard.jsx` calls `useDraggable` to make each card draggable. `handleDragEnd` in `App.jsx` reuses the exact same `moveTask()` function the ‹ › buttons call — drag-and-drop and the buttons are just two different inputs to one state update. |
| Data Filtering | The search input in `App.jsx` filters `tasks` by substring match before splitting it into per-column arrays, and `TaskCard` highlights the matching substring with `<mark>`. |

**A deliberate note on the move buttons:** kept them rather than deleting them, as an accessible / touch-friendly fallback for anyone who can't or doesn't want to drag — a call real teams make often when layering DnD onto an existing button-driven interaction.

### Phase 4 — Dashboard & Pomodoro (this pass)
| Requirement | Implementation |
|---|---|
| Stats dashboard | `StatsBar.jsx` + `computeStats()`. All 8 numbers are derived, not stored — there's no separate "stats state" to keep in sync, so they can never drift from the actual `tasks` array. |
| Due dates | `dueDate` field on each task (`yyyy-mm-dd` or `null`). `describeDueDate()` centralizes the "today / overdue / upcoming" logic so the card badge and the dashboard's Overdue/Due Today counts can never disagree. |
| Pomodoro timer | `PomodoroTimer.jsx`. Ticks with a single `setInterval` guarded by `isRunning`, cleaned up on every effect re-run so there's never more than one interval alive. Cycles Focus → Short break three times, then Focus → Long break, matching the classic Pomodoro technique. |

## Architecture

```
sprint-board-react/
├── index.html                 Vite entry HTML
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                Mounts <App /> into #root
    ├── App.jsx                 Owns `tasks`, search, sort, and pomodoro count; all mutations happen here
    ├── constants.js             COLUMNS, PRIORITIES, POMODORO_MODES, makeId(), due-date helpers
    ├── index.css                All styling (dark theme, priority colors, stats grid, pomodoro ring)
    ├── hooks/
    │   └── useLocalStorage.js   useState + localStorage sync, reused wherever persistence is needed
    └── components/
        ├── AddTaskForm.jsx      Local input state (text + priority + due date) → reports up via onAdd()
        ├── Column.jsx           One board column; a dnd-kit droppable zone
        ├── TaskCard.jsx         One task; inline edit, priority + due-date badges, move buttons, dnd-kit draggable
        ├── StatsBar.jsx         8-card stats dashboard + computeStats() helper
        └── PomodoroTimer.jsx    Countdown ring, session presets, Start/Reset/Skip, sticker button
```

**State flows one direction, down through props ("prop drilling"):** `App.jsx` is the only place that knows about the `tasks` array. Every mutation request bubbles back up through `onDelete` / `onMove` / `onEdit` / `onAdd` / `onFocusComplete` to the functions that actually call `setTasks` or `setPomodoro`. Not one line of this app calls `document.getElementById` or manually updates an element — React re-renders whatever changed whenever state changes.

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (typically `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview   # serve the production build locally to sanity-check it
```

## Data & persistence

- Tasks live under the `sprintboard:tasks` key in `localStorage`.
- The Pomodoro count lives under `sprintboard:pomodoro` as `{ date, count }`, and resets automatically the first time the app is opened on a new day.

Nothing is sent to a server. Clearing your browser's site data for `localhost` resets the board back to the three sample tasks and a zero pomodoro count.

## Why `@dnd-kit` over `react-beautiful-dnd`

`react-beautiful-dnd` is in maintenance mode and has known friction under React 18 Strict Mode. `@dnd-kit` is actively maintained, has first-class support for modern React, and its hook-based API (`useDraggable` / `useDroppable`) fits this app's existing "components own their own concerns" structure better than `react-beautiful-dnd`'s render-prop API would have.
