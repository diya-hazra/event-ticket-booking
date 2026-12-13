import { useCallback, useEffect, useState } from "react";
import { api, type Booking } from "../api";
import { Alert } from "../components/Alert";
import { money, when } from "../format";
import { canCancel } from "../rules";
import { useAction } from "../useAction";

export function BookingsPage({ onExpired }: { onExpired: () => void }) {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const { run, error, busy } = useAction(onExpired);

  const refresh = useCallback(async () => setBookings(await api.myBookings()), []);
  useEffect(() => void run(refresh), [run, refresh]);

  const cancel = (id: number) => run(async () => {
    await api.cancel(id);
    await refresh();
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">My Bookings</h1>
      <Alert message={error} />
      {bookings?.length === 0 && <p className="text-ink/60">No bookings yet. <a className="underline" href="#/">Browse events</a></p>}
      <ul className="space-y-3">
        {bookings?.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-52 flex-1">
              <h3 className="text-lg font-bold">{b.event.name}</h3>
              <p className="text-sm text-ink/70">{b.event.venue} · {when(b.event.startsAt)}</p>
              <p className="text-xs text-ink/50">Booked {when(b.bookedAt)}</p>
            </div>
            <p className="text-sm">{b.tickets} ticket(s) · <strong>{money(b.totalPrice)}</strong></p>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${b.status === "confirmed" ? "bg-emerald-100 text-emerald-800" : "bg-ink/10 text-ink/60"}`}>
              {b.status}
            </span>
            {canCancel(b) && <button className="btn-ghost" disabled={busy} onClick={() => cancel(b.id)}>Cancel</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
