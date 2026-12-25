import { memo, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { COLUMNS, PRIORITIES } from "../state/tasksReducer";
import { dueInfo, parseLabels } from "../lib/tasks";

function TaskCard({ task, dispatch, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const labels = task.labels ?? [];
  const due = dueInfo(task.due, task.status);
  const idx = COLUMNS.findIndex((c) => c.id === task.status);

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, disabled: editing });

  const startEdit = () => {
    setDraft({ title: task.title, priority: task.priority, due: task.due ?? "", labels: labels.join(", ") });
    setEditing(true);
  };
  const field = (key) => (e) => setDraft({ ...draft, [key]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    dispatch({ type: "edit", id: task.id, title: draft.title, priority: draft.priority, due: draft.due, labels: parseLabels(draft.labels) });
    setEditing(false);
  };
  const move = (step) => dispatch({ type: "move", id: task.id, status: COLUMNS[idx + step].id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`card priority-${task.priority}${isDragging ? " dragging" : ""}`}
    >
      {editing ? (
        <form className="edit-form" onSubmit={save} onKeyDown={(e) => e.key === "Escape" && setEditing(false)}>
          <input autoFocus aria-label="Edit task title" value={draft.title} onChange={field("title")} />
          <div className="edit-row">
            <select aria-label="Edit priority" value={draft.priority} onChange={field("priority")}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input type="date" aria-label="Edit due date" value={draft.due} onChange={field("due")} />
          </div>
          <input aria-label="Edit labels" placeholder="Labels, comma separated" value={draft.labels} onChange={field("labels")} />
          <div className="edit-row">
            <button type="submit" className="primary">Save</button>
            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <div className="card-head">
            <button
              ref={setActivatorNodeRef}
              className="handle"
              aria-label={`Reorder "${task.title}"`}
              {...attributes}
              {...listeners}
            >
              &#10303;
            </button>
            <p className="card-title" onDoubleClick={startEdit}>{task.title}</p>
          </div>
          {(due || labels.length > 0) && (
            <div className="chips">
              {due && <span className={`chip due-${due.tone}`}>{due.text}</span>}
              {labels.map((l) => <span key={l} className="chip label">#{l}</span>)}
            </div>
          )}
          <div className="card-actions">
            <span className={`badge ${task.priority}`}>{task.priority}</span>
            <button disabled={idx === 0} aria-label={`Move "${task.title}" back`} onClick={() => move(-1)}>&larr;</button>
            <button disabled={idx === COLUMNS.length - 1} aria-label={`Move "${task.title}" forward`} onClick={() => move(1)}>&rarr;</button>
            <button onClick={startEdit} aria-label={`Edit "${task.title}"`}>Edit</button>
            <button className="danger" aria-label={`Delete "${task.title}"`} onClick={() => onRemove(task)}>Delete</button>
          </div>
        </>
      )}
    </li>
  );
}

export default memo(TaskCard);
