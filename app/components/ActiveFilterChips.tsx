import { FiX } from "react-icons/fi";

export interface ActiveFilter {
  key: string;
  /** Shown small above the value where the value alone is ambiguous —
   *  "Lent" and "Pending" read alike until they are labelled. */
  label?: string;
  value: string;
  onRemove: () => void;
}

interface ActiveFilterChipsProps {
  filters: ActiveFilter[];
  searchTerm?: string;
  onClearSearch?: () => void;
  onClearAll: () => void;
}

/**
 * An overview of what is narrowing the list, sitting directly above it.
 *
 * Without it a filtered-empty list looks like an empty account, and undoing
 * one choice means hunting back through the control that set it.
 */
export function ActiveFilterChips({ filters, searchTerm, onClearSearch, onClearAll }: ActiveFilterChipsProps) {
  const chips = [
    ...(searchTerm
      ? [{ key: "__search__", label: "Search", value: searchTerm, onRemove: () => onClearSearch?.() }]
      : []),
    ...filters,
  ];

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 -mt-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label ? `${chip.label}: ${chip.value}` : chip.value}`}
          className="group flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors"
        >
          <span className="flex flex-col items-start leading-tight">
            {chip.label && (
              <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                {chip.label}
              </span>
            )}
            <span className="text-sm font-bold text-indigo-500">{chip.value}</span>
          </span>
          <FiX className="w-3.5 h-3.5 text-indigo-500" />
        </button>
      ))}

      <button
        onClick={onClearAll}
        className="px-2 py-1.5 text-sm font-semibold text-[var(--text-muted)] underline hover:text-[var(--text-primary)] transition-colors"
      >
        Clear all
      </button>
    </div>
  );
}
