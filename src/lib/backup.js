import { COLUMNS, PRIORITIES } from "../state/tasksReducer";

const STATUSES = COLUMNS.map((c) => c.id);
const isStr = (v) => typeof v === "string" && v.length > 0;

export function serialize(boards, tasks) {
  return JSON.stringify({ app: "taskflow", version: 1, exportedAt: new Date().toISOString(), boards, tasks }, null, 2);
}

export function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/** Validates and sanitizes a backup file; throws an Error with a readable message. */
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("That file is not valid JSON."); }
  if (data?.app !== "taskflow" || !Array.isArray(data.boards) || !Array.isArray(data.tasks)) {
    throw new Error("That file is not a TaskFlow backup.");
  }
  const boards = data.boards
    .filter((b) => b && isStr(b.id) && isStr(b.name))
    .map((b) => ({ id: b.id, name: b.name.slice(0, 40) }));
  if (boards.length === 0) throw new Error("The backup contains no boards.");
  const ids = new Set(boards.map((b) => b.id));
  const tasks = data.tasks
    .filter((t) => t && isStr(t.id) && isStr(t.title) && STATUSES.includes(t.status) && ids.has(t.boardId))
    .map((t) => ({
      id: t.id,
      title: t.title.slice(0, 200),
      priority: PRIORITIES.includes(t.priority) ? t.priority : "medium",
      status: t.status,
      boardId: t.boardId,
      due: /^\d{4}-\d{2}-\d{2}$/.test(t.due) ? t.due : "",
      labels: Array.isArray(t.labels) ? t.labels.filter(isStr).map((l) => l.slice(0, 20)).slice(0, 5) : [],
      createdAt: Number(t.createdAt) || Date.now(),
    }));
  return { boards, tasks };
}
