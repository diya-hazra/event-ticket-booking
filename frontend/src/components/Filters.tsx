import type { FormEvent } from "react";

const FIELDS = [
  ["name", "Event name", "text"],
  ["venue", "Venue", "text"],
  ["category", "Category", "text"],
  ["from", "From date", "date"],
  ["to", "To date", "date"],
  ["minPrice", "Min price", "number"],
  ["maxPrice", "Max price", "number"],
] as const;

/** Turns picked calendar days into instants covering the viewer's local day. */
const localDay = (day: string, time: string) => (day ? new Date(`${day}T${time}`).toISOString() : "");

export function Filters({ onApply }: { onApply: (filters: Record<string, string>) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    onApply({ ...data, from: localDay(data.from, "00:00:00"), to: localDay(data.to, "23:59:59") });
  };

  return (
    <form onSubmit={submit} onReset={() => onApply({})} className="card grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
      {FIELDS.map(([name, label, type]) => (
        <label key={name} className="text-xs font-semibold uppercase tracking-wide text-ink/60">{label}
          <input className="field mt-1 font-normal normal-case" name={name} type={type} min={type === "number" ? 0 : undefined} />
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button className="btn flex-1">Search</button>
        <button type="reset" className="btn-ghost">Clear</button>
      </div>
    </form>
  );
}
