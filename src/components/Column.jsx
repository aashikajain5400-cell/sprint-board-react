import { useDroppable } from "@dnd-kit/core";
import TaskCard from "./TaskCard.jsx";

/* One board column. Registers itself as a dnd-kit drop target via
   useDroppable — App.jsx's handleDragEnd reads `over.id` (this column's id)
   to work out which column a card was dropped on. */
export default function Column({ column, tasks, onDelete, onMove, onEdit, query }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={`column${isOver ? " drag-over" : ""}`}
      data-col={column.id}
    >
      <div className="column-header">
        <h2>{column.label}</h2>
        <span className="count">{tasks.length}</span>
      </div>

      <div className="column-body">
        {tasks.length === 0 ? (
          <div className="empty-hint">
            <span className="empty-icon">🗂️</span>
            <span>No tasks here{query ? " match your search" : ""}</span>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={onDelete}
              onMove={onMove}
              onEdit={onEdit}
              query={query}
            />
          ))
        )}
      </div>
    </div>
  );
}
