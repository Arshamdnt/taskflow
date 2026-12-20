import { useCallback, useDeferredValue, useEffect, useMemo, useReducer, useState } from "react";
import { COLUMNS, PRIORITIES, tasksReducer } from "./state/tasksReducer";
import { useLocalStorage } from "./hooks/useLocalStorage";
import TaskForm from "./components/TaskForm";
import Column from "./components/Column";

const KEY = "taskflow:tasks";
const SEED = [
  { id: "s1", title: "Read the README", priority: "low", status: "done", createdAt: 1 },
  { id: "s2", title: "Drag me to In progress", priority: "medium", status: "todo", createdAt: 2 },
  { id: "s3", title: "Double-click a title to edit it", priority: "high", status: "todo", createdAt: 3 },
];

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : SEED;
  } catch {
    return SEED;
  }
}

const prefersDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches;

export default function App() {
  const [tasks, dispatch] = useReducer(tasksReducer, null, load);
  const [theme, setTheme] = useLocalStorage("taskflow:theme", prefersDark() ? "dark" : "light");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");
  const [undo, setUndo] = useState(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { /* in-memory only */ }
  }, [tasks]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  const onRemove = useCallback((task) => {
    dispatch({ type: "remove", id: task.id });
    setUndo(task);
  }, []);

  const grouped = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const groups = { todo: [], doing: [], done: [] };
    for (const t of tasks) {
      if (priority !== "all" && t.priority !== priority) continue;
      if (q && !t.title.toLowerCase().includes(q)) continue;
      groups[t.status].push(t);
    }
    return groups;
  }, [tasks, deferredQuery, priority]);

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <h1>TaskFlow</h1>
          <p className="progress">{doneCount} of {tasks.length} done</p>
        </div>
        <button className="ghost" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-pressed={theme === "dark"}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </header>
      <div className="bar" role="progressbar" aria-label="Completed tasks" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${pct}%` }} />
      </div>

      <TaskForm onAdd={(title, p) => dispatch({ type: "add", title, priority: p })} />

      <div className="toolbar">
        <label className="sr-only" htmlFor="search">Search tasks</label>
        <input id="search" type="search" placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="sr-only" htmlFor="filter">Filter by priority</label>
        <select id="filter" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <button onClick={() => dispatch({ type: "clearDone" })} disabled={doneCount === 0}>Clear done</button>
      </div>

      <div className="board">
        {COLUMNS.map((c) => (
          <Column key={c.id} column={c} tasks={grouped[c.id]} dispatch={dispatch} onRemove={onRemove} />
        ))}
      </div>

      {undo && (
        <div className="toast" role="status">
          Deleted &ldquo;{undo.title}&rdquo;
          <button onClick={() => { dispatch({ type: "restore", task: undo }); setUndo(null); }}>Undo</button>
        </div>
      )}
    </main>
  );
}
