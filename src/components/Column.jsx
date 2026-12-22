import { memo, useState } from "react";
import TaskCard from "./TaskCard";

function Column({ column, tasks, dispatch, onRemove }) {
  const [over, setOver] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    const id = e.dataTransfer.getData("text/plain");
    if (id) dispatch({ type: "move", id, status: column.id, toEnd: true });
  };

  return (
    <section
      className={`column col-${column.id}${over ? " over" : ""}`}
      aria-labelledby={`col-${column.id}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <h2 id={`col-${column.id}`}>
        {column.title} <span className="count">{tasks.length}</span>
      </h2>
      {tasks.length === 0 ? (
        <p className="empty">Nothing here. Drag a task in or add one above.</p>
      ) : (
        <ul>{tasks.map((t) => <TaskCard key={t.id} task={t} dispatch={dispatch} onRemove={onRemove} />)}</ul>
      )}
    </section>
  );
}

export default memo(Column);
