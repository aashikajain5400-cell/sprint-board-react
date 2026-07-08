import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { COLUMNS, PRIORITIES, describeDueDate } from "../constants.js";

function highlightMatch(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark>{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function TaskCard({ task, onDelete, onMove, onEdit, query }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const colIndex = COLUMNS.findIndex((c) => c.id === task.column);
  const prevCol = COLUMNS[colIndex - 1];
  const nextCol = COLUMNS[colIndex + 1];
  const priorityMeta = PRIORITIES.find((p) => p.id === task.priority);
  const due = describeDueDate(task.dueDate);

  function commitEdit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== task.text) onEdit(task.id, trimmed);
    else setDraft(task.text);
    setIsEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") commitEdit();
    if (e.key === "Escape") {
      setDraft(task.text);
      setIsEditing(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card${isDragging ? " dragging" : ""}`}
      data-priority={task.priority.toLowerCase()}
      {...listeners}
      {...attributes}
    >
      <div className="card-top">
        <span className={`priority-tag ${task.priority.toLowerCase()}`}>
          {priorityMeta?.icon} {task.priority.toUpperCase()}
        </span>
        {due && <span className={`due-badge due-${due.state}`}>{due.label}</span>}
      </div>

      {isEditing ? (
        <input
          className="card-edit-input"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => e.stopPropagation()}
        />
      ) : (
        <p
          className="card-text"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setIsEditing(true)}
        >
          {highlightMatch(task.text, query)}
        </p>
      )}

      <div className="card-actions" onPointerDown={(e) => e.stopPropagation()}>
        <span className="drag-hint">⠿ drag</span>
        <div className="move-buttons">
          <button
            className="icon-btn"
            disabled={!prevCol}
            onClick={() => prevCol && onMove(task.id, prevCol.id)}
            aria-label="Move to previous column"
          >
            ‹
          </button>
          <button
            className="icon-btn"
            disabled={!nextCol}
            onClick={() => nextCol && onMove(task.id, nextCol.id)}
            aria-label="Move to next column"
          >
            ›
          </button>
          <button
            className="icon-btn delete"
            onClick={() => onDelete(task.id)}
            aria-label="Delete task"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
