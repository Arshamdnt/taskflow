import { memo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";

function Column({ column, tasks, dispatch, onRemove }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      className={`column col-${column.id}${isOver ? " over" : ""}`}
      aria-labelledby={`col-${column.id}`}
    >
      <h2 id={`col-${column.id}`}>
        {column.title} <span className="count">{tasks.length}</span>
      </h2>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        {tasks.length === 0 ? (
          <p className="empty">Nothing here. Drag a task in or add one above.</p>
        ) : (
          <ul>{tasks.map((t) => <TaskCard key={t.id} task={t} dispatch={dispatch} onRemove={onRemove} />)}</ul>
        )}
      </SortableContext>
    </section>
  );
}

export default memo(Column);
