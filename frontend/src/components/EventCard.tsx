import { useState } from "react";
import type { Event } from "../api";
import { money, when } from "../format";
import { bookButtonState } from "../rules";

interface Props {
  event: Event;
  isAdmin: boolean;
  onBook: (tickets: number) => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddSeats: (seats: number) => void;
}

export function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }: Props) {
  const [tickets, setTickets] = useState(1);
  const [extra, setExtra] = useState(10);
  const button = bookButtonState(event);
  const lowStock = event.seatsAvailable > 0 && event.seatsAvailable <= 10;

  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="flex justify-between bg-ink px-5 py-2 text-xs uppercase tracking-widest text-gold">
        <span>{event.category}</span><span>{event.code}</span>
      </div>
      <div className="flex-1 p-5">
        <h3 className="text-xl font-bold">{event.name}</h3>
        <p className="mt-1 text-sm text-ink/70">{event.venue}</p>
        <p className="mt-1 text-sm font-medium">{when(event.startsAt)}</p>
      </div>
      <div className="border-t-2 border-dashed border-ink/15 p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold">{money(event.price)}</span>
          <span className={`text-sm ${lowStock ? "font-semibold text-accent" : "text-ink/60"}`}>
            {event.seatsAvailable} seats left
          </span>
        </div>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); onBook(tickets); }}>
          <input aria-label={`Tickets for ${event.name}`} className="field !w-20" type="number" min={1}
            max={event.seatsAvailable} value={tickets} disabled={button.disabled}
            onChange={(e) => setTickets(Number(e.target.value))} />
          <button className="btn flex-1" disabled={button.disabled}>{button.label}</button>
        </form>
        {isAdmin && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-ink/10 pt-3">
            <button className="btn-ghost" onClick={onEdit}>Edit</button>
            <button className="btn-ghost text-accent" onClick={onDelete}>Delete</button>
            <form className="ml-auto flex gap-2" onSubmit={(e) => { e.preventDefault(); onAddSeats(extra); }}>
              <input aria-label={`Seats to add to ${event.name}`} className="field !w-20" type="number" min={1}
                value={extra} onChange={(e) => setExtra(Number(e.target.value))} />
              <button className="btn-ghost">Add seats</button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
