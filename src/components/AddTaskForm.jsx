import { useState } from "react";
import { PRIORITIES } from "../constants.js";

/* Local input state only — reports a finished task up via onAdd() once the
   person submits. App.jsx owns what happens to that data. */
export default function AddTaskForm({ onAdd }) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed, priority, dueDate || null);
    setText("");
    setDueDate("");
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a task to To Do…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="New task text"
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        aria-label="Priority"
      >
        {PRIORITIES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
      <div className="date-wrap">
        <span className="icon">📅</span>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
        />
      </div>
      <button type="submit" className="btn-primary" disabled={!text.trim()}>
        + Add Task
      </button>
    </form>
  );
}
