// Shared column definitions — the single source of truth for column order,
// used by App.jsx (to render each column) and TaskCard.jsx (to work out
// which column is "previous" / "next" for the move buttons).
export const COLUMNS = [
  { id: "todo", label: "To Do" },
  { id: "inprogress", label: "In Progress" },
  { id: "done", label: "Done" },
];

export function makeId() {
  return window.crypto && crypto.randomUUID
    ? crypto.randomUUID()
    : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2);
}

// Priority metadata — one place that maps a priority string to the icon
// and label used everywhere it's displayed (card tag, add-task form).
export const PRIORITIES = [
  { id: "High", label: "High priority", icon: "🔥" },
  { id: "Medium", label: "Medium priority", icon: "⚡" },
  { id: "Low", label: "Low priority", icon: "🌱" },
];

// Pomodoro timer presets, in whole minutes.
export const POMODORO_MODES = [
  { id: "focus", label: "Focus 25", minutes: 25 },
  { id: "short", label: "Short 5", minutes: 5 },
  { id: "long", label: "Long 15", minutes: 15 },
];

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

// Formats an ISO "yyyy-mm-dd" due date into the card badge label, and
// reports whether it's today / overdue so the caller can style it.
export function describeDueDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const due = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((due - today) / 86400000);

  if (diffDays === 0) return { label: "Due Today", state: "today" };
  if (diffDays < 0) return { label: "Overdue", state: "overdue" };

  const label = `Due ${due.toLocaleDateString("en-US", { day: "numeric", month: "short" })}`;
  return { label, state: "upcoming" };
}
