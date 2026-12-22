import { useState } from "react";

export default function BoardBar({ boards, activeId, onSelect, onAdd, onRemove }) {
  const [name, setName] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
  };

  return (
    <nav className="boardbar" aria-label="Boards">
      <ul>
        {boards.map((b) => (
          <li key={b.id}>
            <button className={b.id === activeId ? "tab active" : "tab"} aria-pressed={b.id === activeId} onClick={() => onSelect(b.id)}>
              {b.name}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit}>
        <label className="sr-only" htmlFor="new-board">New board name</label>
        <input id="new-board" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="New board" />
        <button type="submit">Add board</button>
      </form>
      <button className="danger" disabled={boards.length < 2} onClick={onRemove}>Delete board</button>
    </nav>
  );
}
