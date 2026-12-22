import { memo, useState } from "react";
import { COLUMNS } from "../state/tasksReducer";
import { dueInfo } from "../lib/tasks";

function TaskCard({ task, dispatch, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const due = dueInfo(task.due, task.status);
  const idx = COLUMNS.findIndex((c) => c.id === task.status);

  const save = () => {
    dispatch({ type: "edit", id: task.id, title: draft });
    setEditing(false);
  };
  const move = (step) => dispatch({ type: "move", id: task.id, status: COLUMNS[idx + step].id });

  return (
    <li
      className={`card priority-${task.priority}`}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.currentTarget.classList.add("dragging");
      }}
      onDragEnd={(e) => e.currentTarget.classList.remove("dragging")}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = e.dataTransfer.getData("text/plain");
        if (id) dispatch({ type: "move", id, status: task.status, beforeId: task.id });
      }}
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
      {(due || task.labels?.length > 0) && (
        <div className="chips">
          {due && <span className={`chip due-${due.tone}`}>{due.text}</span>}
          {task.labels?.map((l) => <span key={l} className="chip label">#{l}</span>)}
        </div>
      )}
      <div className="card-actions">
        <span className={`badge ${task.priority}`}>{task.priority}</span>
        <button disabled={idx === 0} aria-label={`Move "${task.title}" back`} onClick={() => move(-1)}>&larr;</button>
        <button disabled={idx === COLUMNS.length - 1} aria-label={`Move "${task.title}" forward`} onClick={() => move(1)}>&rarr;</button>
        <button onClick={() => setEditing(true)} aria-label={`Edit "${task.title}"`}>Edit</button>
        <button className="danger" aria-label={`Delete "${task.title}"`} onClick={() => onRemove(task)}>Delete</button>
      </div>
    </li>
  );
}

export default memo(TaskCard);
