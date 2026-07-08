import { describeDueDate } from "../constants.js";

/* Pure presentation — App.jsx derives the numbers from `tasks` and the
   pomodoro count and hands them down as a flat stats object so this
   component doesn't need to know anything about how they were computed. */
export default function StatsBar({ stats }) {
  const cards = [
    { key: "total", icon: "📄", label: "Total Tasks", value: stats.total },
    { key: "pending", icon: "⏳", label: "Pending", value: stats.pending },
    { key: "completed", icon: "✅", label: "Completed", value: stats.completed },
    { key: "high", icon: "🔥", label: "High Priority", value: stats.high },
    { key: "overdue", icon: "⚠️", label: "Overdue", value: stats.overdue, warn: stats.overdue > 0 },
    { key: "dueToday", icon: "📅", label: "Due Today", value: stats.dueToday, spotlight: true },
    { key: "completion", icon: "📈", label: "Completion", value: `${stats.completion}%` },
    { key: "pomodoros", icon: "🍅", label: "Pomodoros", value: stats.pomodoros },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div
          key={c.key}
          className={`stat-card${c.spotlight ? " spotlight" : ""}${c.warn ? " warn" : ""}`}
        >
          <div className="stat-icon">{c.icon}</div>
          <p className="stat-label">{c.label}</p>
          <p className="stat-value">{c.value}</p>
        </div>
      ))}
    </div>
  );
}

/* Shared so App.jsx and StatsBar agree on exactly what counts as
   "overdue" / "due today" — same describeDueDate() the card badges use. */
export function computeStats(tasks, pomodorosCompletedToday) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.column === "done").length;
  const pending = total - completed;
  const high = tasks.filter((t) => t.priority === "High").length;

  let overdue = 0;
  let dueToday = 0;
  for (const t of tasks) {
    if (t.column === "done" || !t.dueDate) continue;
    const due = describeDueDate(t.dueDate);
    if (due?.state === "overdue") overdue += 1;
    if (due?.state === "today") dueToday += 1;
  }

  const completion = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, pending, completed, high, overdue, dueToday, completion, pomodoros: pomodorosCompletedToday };
}
