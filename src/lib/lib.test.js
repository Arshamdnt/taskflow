import { dueInfo, parseLabels } from "./tasks";
import { parseBackup, serialize } from "./backup";

describe("tasks helpers", () => {
  const today = new Date(2026, 11, 22);
  it("describes due dates", () => {
    expect(dueInfo("", "todo", today)).toBeNull();
    expect(dueInfo("2026-12-21", "todo", today).tone).toBe("late");
    expect(dueInfo("2026-12-22", "todo", today).text).toBe("Due today");
    expect(dueInfo("2026-12-23", "todo", today).text).toBe("Due tomorrow");
    expect(dueInfo("2026-12-21", "done", today).tone).toBe("ok");
  });
  it("parses labels: trims, lowercases, dedupes, caps at 5", () => {
    expect(parseLabels(" Work, work ,Home,, a,b,c,d")).toEqual(["work", "home", "a", "b", "c"]);
  });
});

describe("backup", () => {
  const boards = [{ id: "main", name: "Main" }];
  const tasks = [{ id: "1", title: "A", priority: "low", status: "todo", boardId: "main", due: "2026-12-30", labels: ["x"], createdAt: 1 }];
  it("round-trips", () => {
    expect(parseBackup(serialize(boards, tasks))).toEqual({ boards, tasks });
  });
  it("rejects bad input", () => {
    expect(() => parseBackup("{oops")).toThrow(/valid JSON/);
    expect(() => parseBackup('{"app":"other"}')).toThrow(/not a TaskFlow/);
  });
  it("drops invalid tasks and sanitizes fields", () => {
    const raw = JSON.stringify({ app: "taskflow", boards, tasks: [
      { id: "1", title: "ok", status: "bogus", boardId: "main" },
      { id: "2", title: "fine", status: "done", boardId: "ghost" },
      { id: "3", title: "keep", status: "done", boardId: "main", priority: "x", due: "nope" },
    ] });
    const { tasks: out } = parseBackup(raw);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "3", priority: "medium", due: "" });
  });
});
