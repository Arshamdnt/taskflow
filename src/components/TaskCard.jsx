import { useState } from "react";
import { COLUMNS } from "../state/tasksReducer";

export default function TaskCard({ task, dispatch }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const idx = COLUMNS.findIndex((c) => c.id === task.status);

  const save = () => {
    dispatch({ type: "edit", id: task.id, title: draft });
    setEditing(false);
  };

  return (
    <li
      className={`card priority-${task.priority}`}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
    >
      {editing ? (
        <input
          autoFocus
          aria-label="Edit task title"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") { setDraft(task.title); setEditing(false); }
          }}
        />
      ) : (
        <p className="card-title" onDoubleClick={() => setEditing(true)}>{task.title}</p>
      )}
      <div className="card-actions">
        <span className="badge">{task.priority}</span>
        <button disabled={idx === 0} aria-label={`Move "${task.title}" back`}
          onClick={() => dispatch({ type: "move", id: task.id, status: COLUMNS[idx - 1].id })}>&larr;</button>
        <button disabled={idx === COLUMNS.length - 1} aria-label={`Move "${task.title}" forward`}
          onClick={() => dispatch({ type: "move", id: task.id, status: COLUMNS[idx + 1].id })}>&rarr;</button>
        <button onClick={() => setEditing(true)} aria-label={`Edit "${task.title}"`}>Edit</button>
        <button className="danger" aria-label={`Delete "${task.title}"`}
          onClick={() => dispatch({ type: "remove", id: task.id })}>Delete</button>
      </div>
    </li>
  );
}
