"use client";
import { useId, useState } from "react";
export default function ChoiceGroup({
  label,
  options,
  selected,
  onToggle,
  searchable = false,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  searchable?: boolean;
}) {
  const [query, setQuery] = useState("");
  const id = useId();
  const visible = options.filter((value) =>
    value.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <fieldset className="choice-fieldset">
      <legend>
        {label} <small>{selected.length} selected · choose multiple</small>
      </legend>
      {searchable && (
        <label className="choice-search" htmlFor={id}>
          <span>Find an option</span>
          <input
            id={id}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}…`}
          />
        </label>
      )}
      {query && selected.length > 0 && (
        <p className="selected-summary">Selected: {selected.join(" · ")}</p>
      )}
      <div className="chip-grid">
        {visible.map((value) => (
          <button
            key={value}
            className={`choice-chip ${selected.includes(value) ? "selected" : ""}`}
            type="button"
            aria-pressed={selected.includes(value)}
            onClick={() => onToggle(value)}
          >
            {value}
            <span aria-hidden="true">
              {selected.includes(value) ? "✓" : "+"}
            </span>
          </button>
        ))}
      </div>
      {!visible.length && (
        <p role="status">
          No options match this search. Your selections are kept.
        </p>
      )}
    </fieldset>
  );
}
