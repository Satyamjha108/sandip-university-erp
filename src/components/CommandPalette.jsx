import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "./Icon.jsx";
import { Modal } from "./Modal.jsx";

export function CommandPalette({ open, onClose, items, onSelect }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const inputId = useId();

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.group} ${item.keywords || ""}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Jump"
      subtitle="Search modules, courses & actions (⌘K / Ctrl+K)"
    >
      <div className="modal-stack">
        <search>
          <div className="field">
            <Icon name="search" />
            <label htmlFor={inputId} className="sr">
              Search portal commands
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              placeholder="Jump to Fees, Hall Ticket, Bus Routes, CS301, Attendance..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filtered[0]) {
                  e.preventDefault();
                  onSelect(filtered[0]);
                  onClose();
                }
              }}
            />
          </div>
        </search>

        <ul className="cmd-list" role="list">
          {filtered.length === 0 ? (
            <li className="empty-cell">No matching modules or actions found.</li>
          ) : (
            filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="cmd-item"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                >
                  <div className="cmd-left">
                    <Icon name={item.icon} />
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.group}</small>
                    </div>
                  </div>
                  <span className="pill neutral">Go</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </Modal>
  );
}
