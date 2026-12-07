import { useId, useMemo, useState } from "react";
import { Icon } from "./Icon.jsx";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function SortableTable({
  caption,
  columns,
  rows,
  rowKey,
  emptyMessage = "No matching records found.",
  defaultSortKey = null,
  defaultDirection = "ascending",
  onRowClick = null,
}) {
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [direction, setDirection] = useState(defaultDirection);
  const [statusMessage, setStatusMessage] = useState("");
  const captionId = useId();

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((item) => item.key === sortKey);
    if (!col) return rows;

    const factor = direction === "ascending" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const valA = col.sortValue ? col.sortValue(a) : a[col.key];
      const valB = col.sortValue ? col.sortValue(b) : b[col.key];
      if (col.type === "number") {
        return factor * (Number(valA ?? 0) - Number(valB ?? 0));
      }
      return factor * collator.compare(String(valA ?? ""), String(valB ?? ""));
    });
  }, [rows, columns, sortKey, direction]);

  function handleSort(col) {
    const nextDirection =
      sortKey === col.key && direction === "ascending" ? "descending" : "ascending";
    setSortKey(col.key);
    setDirection(nextDirection);
    setStatusMessage(`Sorted by ${col.label}, ${nextDirection}, ${rows.length} rows`);
  }

  return (
    <div className="table-block">
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="table-wrap"
      >
        <table>
          <caption id={captionId} className="sr">
            {caption}
          </caption>
          <thead>
            <tr>
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                if (!col.sortable) {
                  return (
                    <th key={col.key} scope="col">
                      {col.label}
                    </th>
                  );
                }
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={isSorted ? direction : undefined}
                  >
                    <button
                      type="button"
                      className="sort-btn"
                      aria-description="Sortable"
                      onClick={() => handleSort(col)}
                    >
                      <span>{col.label}</span>
                      <Icon name="sort" className="sort-icon" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="empty-cell">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <tr
                  key={row[rowKey]}
                  className={onRowClick ? "clickable-row" : undefined}
                >
                  {columns.map((col, idx) => {
                    const content = col.render ? col.render(row) : row[col.key];
                    if (idx === 0) {
                      return (
                        <th key={col.key} scope="row">
                          {onRowClick ? (
                            <button
                              type="button"
                              className="row-trigger"
                              onClick={() => onRowClick(row)}
                            >
                              {content}
                            </button>
                          ) : (
                            content
                          )}
                        </th>
                      );
                    }
                    return <td key={col.key}>{content}</td>;
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div role="status" className="visually-hidden">
        {statusMessage}
      </div>
    </div>
  );
}
