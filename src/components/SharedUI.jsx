import { useId, useMemo } from "react";
import { days, times } from "../data.js";

export function Stat({ label, value, hint, tone = "neutral" }) {
  return (
    <article className={`stat ${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  );
}

export function Pill({ tone = "neutral", children }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function SandipCrest({ dark = false }) {
  return (
    <div className={dark ? "crest dark" : "crest"} aria-hidden="true">
      <span className="crest-emblem">SU</span>
      <strong>
        SANDIP UNIVERSITY
        <small>NASHIK · SIJOUL</small>
      </strong>
    </div>
  );
}

export function WeekTable({ entries, caption, activeDay = "" }) {
  const captionId = useId();
  const lookup = useMemo(() => {
    const map = new Map();
    entries.forEach((entry) => map.set(`${entry.day}-${entry.time}`, entry));
    return map;
  }, [entries]);

  return (
    <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrap">
      <table className="week">
        <caption id={captionId} className="sr">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">Time</th>
            {days.map((day) => (
              <th key={day} scope="col" className={activeDay === day ? "today-col" : undefined}>
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((time) => (
            <tr key={time}>
              <th scope="row">{time}</th>
              {days.map((day) => {
                const entry = lookup.get(`${day}-${time}`);
                return (
                  <td key={day} className={activeDay === day ? "today-col" : undefined}>
                    {entry ? (
                      <span className="slot">
                        <strong>{entry.code}</strong>
                        <span>{entry.name}</span>
                        <small>{entry.room}</small>
                      </span>
                    ) : (
                      <span className="empty-slot">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TabBar({ tabs, active, onChange, label }) {
  function handleKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      onChange(targetTab.id);
      const buttons = event.currentTarget.parentElement?.querySelectorAll('[role="tab"]');
      buttons?.[nextIndex]?.focus();
    }
  }

  return (
    <div className="tabbar" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            className={selected ? "tab-btn active" : "tab-btn"}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function initials(name) {
  return name
    .replace(/^Dr\.\s+/i, "")
    .replace(/^Prof\.\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
