import { useState } from "react";
import { PRIORITIES } from "../state/tasksReducer";

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title, priority);
    setTitle("");
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="new-task">Task title</label>
      <input id="new-task" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" />
      <label className="sr-only" htmlFor="new-priority">Priority</label>
      <select id="new-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
        {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <button type="submit" className="primary">Add task</button>
    </form>
  );
}
