import TaskCard from "./TaskCard";

export default function Column({ column, tasks, dispatch }) {
  const onDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) dispatch({ type: "move", id, status: column.id });
  };

  return (
    <section className="column" aria-labelledby={`col-${column.id}`} onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <h2 id={`col-${column.id}`}>
        {column.title} <span className="count">{tasks.length}</span>
      </h2>
      {tasks.length === 0 ? (
        <p className="empty">Nothing here. Drag a task in or add one above.</p>
      ) : (
        <ul>{tasks.map((t) => <TaskCard key={t.id} task={t} dispatch={dispatch} />)}</ul>
      )}
    </section>
  );
}
