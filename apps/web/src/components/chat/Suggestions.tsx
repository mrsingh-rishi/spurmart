interface SuggestionsProps {
  items: string[];
  onPick: (q: string) => void;
  label?: string;
}

export function Suggestions({ items, onPick, label }: SuggestionsProps) {
  if (!items.length) return null;
  return (
    <div className="suggestions">
      {label && <div className="suggestions-label">{label}</div>}
      <div className="suggestions-grid">
        {items.map((q, i) => (
          <button key={i} className="suggestion-chip" onClick={() => onPick(q)}>
            <span className="chip-q">{q}</span>
            <svg
              className="chip-arrow"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
