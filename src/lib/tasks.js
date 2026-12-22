export const parseLabels = (text) =>
  [...new Set(text.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean))].slice(0, 5);

/** Describes a due date relative to `today`; returns null when there is no date. */
export function dueInfo(due, status, today = new Date()) {
  if (!due) return null;
  if (status === "done") return { text: due, tone: "ok" };
  const [y, m, d] = due.split("-").map(Number);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((new Date(y, m - 1, d) - start) / 86400000);
  if (diff < 0) return { text: `Overdue · ${due}`, tone: "late" };
  if (diff === 0) return { text: "Due today", tone: "soon" };
  if (diff === 1) return { text: "Due tomorrow", tone: "soon" };
  return { text: `Due ${due}`, tone: "ok" };
}
