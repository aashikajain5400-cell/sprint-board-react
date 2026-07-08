import { useEffect, useState } from "react";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { COLUMNS, makeId, todayISO } from "./constants.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import AddTaskForm from "./components/AddTaskForm.jsx";
import Column from "./components/Column.jsx";
import StatsBar, { computeStats } from "./components/StatsBar.jsx";
import PomodoroTimer from "./components/PomodoroTimer.jsx";

/* First-run sample data — only used the very first time (empty localStorage). */
const SEED_TASKS = [
  {
    id: makeId(),
    text: "Wireframe the onboarding flow",
    priority: "Medium",
    column: "todo",
    dueDate: null,
    createdAt: Date.now() - 3000,
  },
  {
    id: makeId(),
    text: "Fix flaky auth test on CI",
    priority: "High",
    column: "inprogress",
    dueDate: todayISO(),
    createdAt: Date.now() - 2000,
  },
  {
    id: makeId(),
    text: "Write sprint retro notes",
    priority: "Low",
    column: "done",
    dueDate: null,
    createdAt: Date.now() - 1000,
  },
];

const SORT_OPTIONS = [
  { id: "newest", label: "Sort: Newest" },
  { id: "oldest", label: "Sort: Oldest" },
  { id: "priority", label: "Sort: Priority" },
  { id: "due", label: "Sort: Due date" },
];
const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

/* -------------------------------------------------------------------------
   App — the single owner of the `tasks` state array (plus the small bits
   of cross-cutting UI state: search query, sort order, and today's
   pomodoro count).

   Every phase of the sprint maps to something in this file:

   Phase 1 (P0):
   - `tasks` state array + addTask / deleteTask / moveTask.
   - Nothing here touches the DOM directly — every mutation goes through
     setTasks, and React re-renders whatever changed. That's the whole
     "you update the State, the DOM reacts" model in one sentence.

   Phase 2 (P1):
   - updateTaskText is the commit step for inline editing (the toggle
     itself lives in TaskCard, since it's per-card UI state).
   - Priority + due date are just fields on the task object, set by
     AddTaskForm; the actual color-coding is conditional CSS driven off
     `data-priority` in TaskCard + index.css.
   - useLocalStorage swaps in for useState with zero other changes —
     tasks (and the pomodoro count) persist across hard refreshes.

   Phase 3 (P2 / stretch):
   - <DndContext> wraps the board; handleDragEnd reads which task was
     dragged (active.id) and which column it was dropped on (over.id),
     then reuses the exact same moveTask function the ‹ › buttons call.
   - The search input filters the array passed down to each Column, so
     no task is ever removed from state — it's just not rendered when it
     doesn't match. Sorting is a second, independent transform on top.

   Phase 4 (dashboard + pomodoro):
   - StatsBar is pure presentation over numbers derived from `tasks` by
     computeStats() — it never touches setTasks.
   - PomodoroTimer owns its own clock/session state locally and only
     reports upward when a focus session finishes, via onFocusComplete —
     the same "children report, App decides" shape as every other
     component on this board.
   ------------------------------------------------------------------------- */
export default function App() {
  const [tasks, setTasks] = useLocalStorage("sprintboard:tasks", SEED_TASKS);
  const [pomodoro, setPomodoro] = useLocalStorage("sprintboard:pomodoro", {
    date: todayISO(),
    count: 0,
  });
  const [query, setQuery] = useState("");
  const [sortId, setSortId] = useState("newest");
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [theme, setTheme] = useLocalStorage("sprintboard:theme", "dark");

  // The actual theming is pure CSS (see index.css's [data-theme="..."]
  // blocks) — this effect's only job is to keep the <html> attribute in
  // sync with state, so every component just reads the CSS variables and
  // never needs to know which theme is active.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Require a small drag distance before a gesture counts as a drag, so a
  // plain click on a card (to edit it) never gets hijacked as a drag start.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function addTask(text, priority, dueDate) {
    setTasks((prev) => [
      ...prev,
      { id: makeId(), text, priority, column: "todo", dueDate, createdAt: Date.now() },
    ]);
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function moveTask(id, toColumn) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, column: toColumn } : t)));
  }

  function updateTaskText(id, newText) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, text: newText } : t)));
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;
    const toColumn = over.id;
    if (COLUMNS.some((c) => c.id === toColumn)) {
      moveTask(active.id, toColumn);
    }
  }

  // A new day resets today's completed-pomodoro count back to zero.
  function handleFocusComplete() {
    setPomodoro((prev) =>
      prev.date === todayISO()
        ? { date: prev.date, count: prev.count + 1 }
        : { date: todayISO(), count: 1 }
    );
  }
  const pomodorosToday = pomodoro.date === todayISO() ? pomodoro.count : 0;

  const visibleTasks = query.trim()
    ? tasks.filter((t) => t.text.toLowerCase().includes(query.trim().toLowerCase()))
    : tasks;

  const sortedTasks = [...visibleTasks].sort((a, b) => {
    switch (sortId) {
      case "oldest":
        return a.createdAt - b.createdAt;
      case "priority":
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      case "due":
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      case "newest":
      default:
        return b.createdAt - a.createdAt;
    }
  });

  const stats = computeStats(tasks, pomodorosToday);

  return (
    <div className="app-shell">
      <header className="topbar">
        <p className="eyebrow">Sprint Board Pro · Kanban</p>
        <h1>Task Management Board</h1>
        <p className="meta">
          {stats.total} {stats.total === 1 ? "task" : "tasks"} tracked · {stats.completed} completed
          · saves automatically
        </p>

        <div className="controls-row">
          <div className="search-wrap">
            <span className="icon">⌕</span>
            <input
              type="text"
              placeholder="Search title, description, tags…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search tasks"
            />
          </div>

          <select
            className="sort-select"
            value={sortId}
            onChange={(e) => setSortId(e.target.value)}
            aria-label="Sort tasks"
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label="Toggle light / dark theme"
            title="Toggle theme"
          >
            <span className="theme-icon">{theme === "dark" ? "🌙" : "☀️"}</span>
            {theme === "dark" ? "Dark" : "Light"}
          </button>

          <div className="shortcuts-wrap">
            <button
              className="icon-btn shortcuts-toggle"
              onClick={() => setShortcutsOpen((o) => !o)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts"
            >
              ⌨
            </button>
            {shortcutsOpen && (
              <div className="shortcuts-popover">
                <p>Click a card's text to edit inline</p>
                <p>
                  <span className="kbd">Enter</span> save · <span className="kbd">Esc</span> cancel
                </p>
                <p>Drag a card or use ‹ › to change columns</p>
              </div>
            )}
          </div>
        </div>
      </header>

      <StatsBar stats={stats} />

      <PomodoroTimer completedToday={pomodorosToday} onFocusComplete={handleFocusComplete} />

      <AddTaskForm onAdd={addTask} />

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="board">
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              column={col}
              tasks={sortedTasks.filter((t) => t.column === col.id)}
              onDelete={deleteTask}
              onMove={moveTask}
              onEdit={updateTaskText}
              query={query.trim()}
            />
          ))}
        </div>
      </DndContext>

      <p className="footnote">
        Click a card's text to edit inline · press <span className="kbd">Enter</span> to save,{" "}
        <span className="kbd">Esc</span> to cancel · drag a card or use ‹ › to change columns
      </p>
    </div>
  );
}
