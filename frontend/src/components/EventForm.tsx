import type { FormEvent } from "react";
import type { Event, EventInput } from "../api";
import { toLocalInput } from "../format";
import { Alert } from "./Alert";

interface Props {
  event: Event | null;
  error: string;
  onSave: (input: EventInput) => void;
  onClose: () => void;
}

export function EventForm({ event, error, onSave, onClose }: Props) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    onSave({
      code: data.code,
      name: data.name,
      venue: data.venue,
      category: data.category,
      startsAt: new Date(data.startsAt).toISOString(),
      price: Number(data.price),
      seatsAvailable: Number(data.seatsAvailable),
    });
  };

  const field = (label: string, name: string, type: string, value: string | number | undefined, step?: string) => (
    <label className="block text-sm font-medium">{label}
      <input className="field mt-1" name={name} type={type} step={step} min={type === "number" ? 0 : undefined}
        defaultValue={value} required />
    </label>
  );

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-ink/60 p-4">
      <form onSubmit={submit} className="card mx-auto my-8 grid max-w-lg gap-3 p-6 sm:grid-cols-2">
        <h2 className="text-2xl font-bold sm:col-span-2">{event ? "Edit event" : "New event"}</h2>
        {field("Event code", "code", "text", event?.code)}
        {field("Name", "name", "text", event?.name)}
        {field("Venue", "venue", "text", event?.venue)}
        {field("Category", "category", "text", event?.category)}
        {field("Date and time", "startsAt", "datetime-local", event && toLocalInput(event.startsAt) || undefined)}
        {field("Ticket price (₹)", "price", "number", event?.price, "0.01")}
        {field("Seats available", "seatsAvailable", "number", event?.seatsAvailable)}
        <div className="sm:col-span-2"><Alert message={error} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
          <button className="btn">Save</button>
        </div>
      </form>
    </div>
  );
}
