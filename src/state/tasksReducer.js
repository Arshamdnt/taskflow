export const COLUMNS = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "done", title: "Done" },
];

export const PRIORITIES = ["low", "medium", "high"];
export const DEFAULT_BOARD = "main";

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
        boardId: action.boardId ?? DEFAULT_BOARD,
        due: action.due ?? "",
        labels: action.labels ?? [],
        createdAt: action.createdAt ?? Date.now(),
      };
      return [task, ...state];
    }
    case "edit":
      return state.map((t) =>
        t.id === action.id && action.title.trim()
          ? {
            ...t,
            title: action.title.trim(),
            priority: action.priority ?? t.priority,
            due: action.due ?? t.due,
            labels: action.labels ?? t.labels,
          }
          : t
      );
    case "move": {
      const task = state.find((t) => t.id === action.id);
      if (!task || action.beforeId === action.id) return state;
      const moved = { ...task, status: action.status };
      const rest = state.filter((t) => t.id !== action.id);
      if (action.toEnd) return [...rest, moved];
      const i = action.beforeId ? rest.findIndex((t) => t.id === action.beforeId) : -1;
      if (i === -1) return state.map((t) => (t.id === action.id ? moved : t));
      return [...rest.slice(0, i), moved, ...rest.slice(i)];
    }
    case "dropOn": {
      const from = state.findIndex((t) => t.id === action.id);
      const over = state.findIndex((t) => t.id === action.overId);
      if (from === -1 || over === -1 || from === over) return state;
      const moved = { ...state[from], status: state[over].status };
      const rest = state.filter((t) => t.id !== action.id);
      const at = rest.findIndex((t) => t.id === action.overId);
      const sameColumn = state[from].status === state[over].status;
      const i = sameColumn && from < over ? at + 1 : at;
      return [...rest.slice(0, i), moved, ...rest.slice(i)];
    }
    case "remove":
      return state.filter((t) => t.id !== action.id);
    case "restore":
      return state.some((t) => t.id === action.task.id) ? state : [action.task, ...state];
    case "clearDone":
      return state.filter((t) => t.status !== "done" || t.boardId !== (action.boardId ?? t.boardId));
    case "removeBoard":
      return state.filter((t) => (t.boardId ?? DEFAULT_BOARD) !== action.boardId);
    case "replace":
      return Array.isArray(action.tasks) ? action.tasks : state;
    default:
      return state;
  }
}
