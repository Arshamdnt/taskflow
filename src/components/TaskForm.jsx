import { useState } from "react";
import { PRIORITIES } from "../state/tasksReducer";
import { parseLabels } from "../lib/tasks";

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [labels, setLabels] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, priority, due, labels: parseLabels(labels) });
    setTitle(""); setDue(""); setLabels("");
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="new-task">Task title</label>
      <input id="new-task" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" />
      <label className="sr-only" htmlFor="new-priority">Priority</label>
      <select id="new-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
        {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <label className="sr-only" htmlFor="new-due">Due date</label>
      <input id="new-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      <label className="sr-only" htmlFor="new-labels">Labels</label>
      <input id="new-labels" className="labels-input" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="Labels, comma separated" />
      <button type="submit" className="primary">Add task</button>
    </form>
  );
}
