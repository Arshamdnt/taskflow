export const COLUMNS = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "done", title: "Done" },
];

export const PRIORITIES = ["low", "medium", "high"];

export function tasksReducer(state, action) {
  switch (action.type) {
    case "add": {
      const title = action.title.trim();
      if (!title) return state;
      const task = {
        id: action.id ?? crypto.randomUUID(),
        title,
        priority: action.priority ?? "medium",
        status: "todo",
        createdAt: action.createdAt ?? Date.now(),
      };
      return [task, ...state];
    }
    case "edit":
      return state.map((t) =>
        t.id === action.id && action.title.trim()
          ? { ...t, title: action.title.trim(), priority: action.priority ?? t.priority }
          : t
      );
    case "move":
      return state.map((t) => (t.id === action.id ? { ...t, status: action.status } : t));
    case "remove":
      return state.filter((t) => t.id !== action.id);
    case "restore":
      return state.some((t) => t.id === action.task.id) ? state : [action.task, ...state];
    case "clearDone":
      return state.filter((t) => t.status !== "done");
    default:
      return state;
  }
}
