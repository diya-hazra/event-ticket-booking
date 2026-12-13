import { useCallback, useEffect, useState } from "react";
import { api, type Event, type EventInput } from "../api";
import { Alert } from "../components/Alert";
import { EventCard } from "../components/EventCard";
import { EventForm } from "../components/EventForm";
import { Filters } from "../components/Filters";
import { money } from "../format";
import { useAction } from "../useAction";

export function EventsPage({ isAdmin, onExpired }: { isAdmin: boolean; onExpired: () => void }) {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Event | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const load = useAction(onExpired);
  const act = useAction(onExpired);

  const refresh = useCallback(
    () => load.run(async () => setEvents(await api.events(filters))),
    [filters, load.run],
  );
  useEffect(() => void refresh(), [refresh]);

  /** Performs a change, then reloads so seat counts are always current. */
  const change = async (action: () => Promise<unknown>, success: () => string) => {
    setNotice("");
    const ok = await act.run(action);
    if (ok) setNotice(success());
    await refresh();
    return ok;
  };

  const save = async (input: EventInput) => {
    const ok = await change(
      () => (editing === "new" || !editing ? api.createEvent(input) : api.updateEvent(editing.id, input)),
      () => `Saved ${input.name}`,
    );
    if (ok) setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Upcoming events</h1>
        {isAdmin && <button className="btn" onClick={() => setEditing("new")}>+ New event</button>}
      </div>
      <Filters onApply={setFilters} />
      <Alert message={notice} tone="success" />
      <Alert message={load.error || (editing ? "" : act.error)} />
      {events?.length === 0 && <p className="py-10 text-center text-ink/60">No upcoming events match.</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <EventCard key={event.id} event={event} isAdmin={isAdmin}
            onBook={(tickets) => {
              let total = 0;
              change(
                async () => (total = (await api.book(event.id, tickets)).totalPrice),
                () => `Booked ${tickets} ticket(s) for ${event.name}: ${money(total)}`,
              );
            }}
            onEdit={() => setEditing(event)}
            onDelete={() => {
              if (confirm(`Delete "${event.name}"? Its upcoming bookings will be cancelled.`)) {
                change(() => api.deleteEvent(event.id), () => `Deleted ${event.name}`);
              }
            }}
            onAddSeats={(seats) => change(() => api.addSeats(event.id, seats), () => `Added ${seats} seats to ${event.name}`)}
          />
        ))}
      </div>
      {editing && (
        <EventForm event={editing === "new" ? null : editing} error={act.error} onSave={save} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
