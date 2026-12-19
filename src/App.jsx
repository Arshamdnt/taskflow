import { useEffect, useMemo, useReducer, useState } from "react";
import { COLUMNS, tasksReducer } from "./state/tasksReducer";
import { useLocalStorage } from "./hooks/useLocalStorage";
import TaskForm from "./components/TaskForm";
import Column from "./components/Column";

const SEED = [
  { id: "s1", title: "Read the README", priority: "low", status: "done", createdAt: 1 },
  { id: "s2", title: "Drag me to In progress", priority: "medium", status: "todo", createdAt: 2 },
  { id: "s3", title: "Double-click a title to edit it", priority: "high", status: "todo", createdAt: 3 },
];

export default function App() {
  const [stored, setStored] = useLocalStorage("taskflow:tasks", SEED);
  const [tasks, dispatch] = useReducer(tasksReducer, stored);
  const [theme, setTheme] = useLocalStorage("taskflow:theme", "light");
  const [query, setQuery] = useState("");

  useEffect(() => setStored(tasks), [tasks, setStored]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? tasks.filter((t) => t.title.toLowerCase().includes(q)) : tasks;
  }, [tasks, query]);

  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <main className="app">
      <header className="topbar">
        <h1>TaskFlow</h1>
        <p className="progress">{doneCount} of {tasks.length} done</p>
        <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-pressed={theme === "dark"}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </header>

      <TaskForm onAdd={(title, priority) => dispatch({ type: "add", title, priority })} />

      <div className="toolbar">
        <label className="sr-only" htmlFor="search">Search tasks</label>
        <input id="search" type="search" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button onClick={() => dispatch({ type: "clearDone" })} disabled={doneCount === 0}>Clear done</button>
      </div>

      <div className="board">
        {COLUMNS.map((c) => (
          <Column key={c.id} column={c} tasks={visible.filter((t) => t.status === c.id)} dispatch={dispatch} />
        ))}
      </div>
    </main>
  );
}
