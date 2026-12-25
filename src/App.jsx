import { useCallback, useDeferredValue, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { COLUMNS, DEFAULT_BOARD, PRIORITIES, tasksReducer } from "./state/tasksReducer";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { download, parseBackup, serialize } from "./lib/backup";
import { DndContext, KeyboardSensor, PointerSensor, closestCorners, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import TaskForm from "./components/TaskForm";
import BoardBar from "./components/BoardBar";
import Column from "./components/Column";

const KEY = "taskflow:tasks";
const SEED_BOARDS = [{ id: DEFAULT_BOARD, name: "My board" }];
const SEED = [
  { id: "s1", title: "Read the README", priority: "low", status: "done", boardId: DEFAULT_BOARD, due: "", labels: ["docs"], createdAt: 1 },
  { id: "s2", title: "Drag me to In progress", priority: "medium", status: "todo", boardId: DEFAULT_BOARD, due: "", labels: [], createdAt: 2 },
  { id: "s3", title: "Double-click a title to edit it", priority: "high", status: "todo", boardId: DEFAULT_BOARD, due: "", labels: ["tip"], createdAt: 3 },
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
  const [boards, setBoards] = useLocalStorage("taskflow:boards", SEED_BOARDS);
  const [activeId, setActiveId] = useLocalStorage("taskflow:active", DEFAULT_BOARD);
  const [theme, setTheme] = useLocalStorage("taskflow:theme", prefersDark() ? "dark" : "light");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");
  const [toast, setToast] = useState(null);
  const deferredQuery = useDeferredValue(query);
  const fileRef = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const board = boards.find((b) => b.id === activeId) ?? boards[0];

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { /* in-memory only */ }
  }, [tasks]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const onRemove = useCallback((task) => {
    dispatch({ type: "remove", id: task.id });
    setToast({ text: `Deleted \u201c${task.title}\u201d`, task });
  }, []);

  const addBoard = (name) => {
    const id = crypto.randomUUID();
    setBoards([...boards, { id, name }]);
    setActiveId(id);
  };

  const removeBoard = () => {
    if (!window.confirm(`Delete board "${board.name}" and all of its tasks?`)) return;
    dispatch({ type: "removeBoard", boardId: board.id });
    const left = boards.filter((b) => b.id !== board.id);
    setBoards(left);
    setActiveId(left[0].id);
  };

  const exportData = () => {
    download(`taskflow-backup-${new Date().toISOString().slice(0, 10)}.json`, serialize(boards, tasks));
    setToast({ text: "Backup downloaded." });
  };

  const importData = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = parseBackup(await file.text());
      if (!window.confirm(`Replace everything with the backup (${data.boards.length} boards, ${data.tasks.length} tasks)?`)) return;
      dispatch({ type: "replace", tasks: data.tasks });
      setBoards(data.boards);
      setActiveId(data.boards[0].id);
      setToast({ text: "Backup imported." });
    } catch (err) {
      setToast({ text: err.message });
    }
  };

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    if (COLUMNS.some((c) => c.id === over.id)) {
      dispatch({ type: "move", id: active.id, status: over.id, toEnd: true });
    } else {
      dispatch({ type: "dropOn", id: active.id, overId: over.id });
    }
  };

  const name = (id) => tasks.find((t) => t.id === id)?.title ?? COLUMNS.find((c) => c.id === id)?.title ?? "";
  const announcements = {
    onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${name(active.id)} is over ${name(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) => (over ? `Dropped ${name(active.id)} on ${name(over.id)}.` : `${name(active.id)} was dropped.`),
    onDragCancel: ({ active }) => `Cancelled moving ${name(active.id)}.`,
  };

  const mine = useMemo(() => tasks.filter((t) => (t.boardId ?? DEFAULT_BOARD) === board.id), [tasks, board.id]);

  const grouped = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const groups = { todo: [], doing: [], done: [] };
    for (const t of mine) {
      if (priority !== "all" && t.priority !== priority) continue;
      if (q && !`${t.title} ${(t.labels ?? []).join(" ")}`.toLowerCase().includes(q)) continue;
      groups[t.status].push(t);
    }
    return groups;
  }, [mine, deferredQuery, priority]);

  const doneCount = mine.filter((t) => t.status === "done").length;
  const pct = mine.length ? Math.round((doneCount / mine.length) * 100) : 0;

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <h1>TaskFlow</h1>
          <p className="progress">{doneCount} of {mine.length} done</p>
        </div>
        <button className="ghost" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-pressed={theme === "dark"}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </header>
      <div className="bar" role="progressbar" aria-label="Completed tasks" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${pct}%` }} />
      </div>

      <BoardBar boards={boards} activeId={board.id} onSelect={setActiveId} onAdd={addBoard} onRemove={removeBoard} />

      <TaskForm onAdd={(t) => dispatch({ type: "add", ...t, boardId: board.id })} />

      <div className="toolbar">
        <label className="sr-only" htmlFor="search">Search tasks</label>
        <input id="search" type="search" placeholder="Search tasks or labels" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="sr-only" htmlFor="filter">Filter by priority</label>
        <select id="filter" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <button className="push" onClick={exportData}>Export JSON</button>
        <button onClick={() => fileRef.current.click()}>Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden aria-label="Import backup file" onChange={importData} />
        <button onClick={() => dispatch({ type: "clearDone", boardId: board.id })} disabled={doneCount === 0}>Clear done</button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onDragEnd} accessibility={{ announcements }}>
      <div className="board">
        {COLUMNS.map((c) => (
          <Column key={c.id} column={c} tasks={grouped[c.id]} dispatch={dispatch} onRemove={onRemove} />
        ))}
      </div>
      </DndContext>

      {toast && (
        <div className="toast" role="status">
          {toast.text}
          {toast.task && (
            <button onClick={() => { dispatch({ type: "restore", task: toast.task }); setToast(null); }}>Undo</button>
          )}
        </div>
      )}
    </main>
  );
}
