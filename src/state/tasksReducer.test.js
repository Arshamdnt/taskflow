import { tasksReducer } from "./tasksReducer";

const base = [{ id: "1", title: "Write tests", priority: "high", status: "todo", createdAt: 1 }];

describe("tasksReducer", () => {
  it("adds a trimmed task to the top of the list", () => {
    const next = tasksReducer(base, { type: "add", id: "2", title: "  Ship it  " });
    expect(next).toHaveLength(2);
    expect(next[0]).toMatchObject({ id: "2", title: "Ship it", status: "todo" });
  });

  it("ignores empty titles", () => {
    expect(tasksReducer(base, { type: "add", title: "   " })).toBe(base);
  });

  it("moves a task between columns", () => {
    const next = tasksReducer(base, { type: "move", id: "1", status: "doing" });
    expect(next[0].status).toBe("doing");
  });

  it("edits title and priority, rejecting blank titles", () => {
    const edited = tasksReducer(base, { type: "edit", id: "1", title: "New", priority: "low" });
    expect(edited[0]).toMatchObject({ title: "New", priority: "low" });
    expect(tasksReducer(base, { type: "edit", id: "1", title: " " })[0].title).toBe("Write tests");
  });

  it("removes a task and clears finished ones", () => {
    expect(tasksReducer(base, { type: "remove", id: "1" })).toEqual([]);
    const mixed = [...base, { ...base[0], id: "2", status: "done" }];
    expect(tasksReducer(mixed, { type: "clearDone" })).toHaveLength(1);
  });

  it("restores a removed task once", () => {
    const task = base[0];
    const without = tasksReducer(base, { type: "remove", id: "1" });
    const back = tasksReducer(without, { type: "restore", task });
    expect(back).toEqual(base);
    expect(tasksReducer(back, { type: "restore", task })).toBe(back);
  });
});
