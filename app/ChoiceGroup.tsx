"use client";
import { useId, useState } from "react";
import { matchesRelatedSearch } from "../application-logic/search-terms";
export default function ChoiceGroup({
  label,
  options,
  selected,
  onToggle,
  searchable = false,
  optionLabels = {},
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  searchable?: boolean;
  optionLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(48);
  const id = useId();
  const visible = options.filter((value) => matchesRelatedSearch(value, query));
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
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(48);
            }}
            placeholder={`Search ${label.toLowerCase()}…`}
          />
        </label>
      )}
      {query && selected.length > 0 && (
        <p className="selected-summary">
          Selected: {selected.map((value) => optionLabels[value] || value).join(" · ")}
        </p>
      )}
      <div className="chip-grid">
        {[
          ...new Set([...visible.slice(0, limit), ...(!query ? selected : [])]),
        ].map((value) => (
          <button
            key={value}
            className={`choice-chip ${selected.includes(value) ? "selected" : ""}`}
            type="button"
            aria-pressed={selected.includes(value)}
            onClick={() => onToggle(value)}
          >
            {optionLabels[value] || value}
            <span aria-hidden="true">
              {selected.includes(value) ? "✓" : "+"}
            </span>
          </button>
        ))}
      </div>
      {visible.length > limit && (
        <button
          className="text-link"
          type="button"
          onClick={() => setLimit((old) => old + 48)}
        >
          Show more options ({visible.length - limit} remaining)
        </button>
      )}
      {searchable && options.length > 48 && (
        <p className="selection-count">
          {options.length} options available. Search to find a topic, or show
          more.
        </p>
      )}
      {!visible.length && (
        <p role="status">
          No options match this search. Your selections are kept.
        </p>
      )}
    </fieldset>
  );
}
