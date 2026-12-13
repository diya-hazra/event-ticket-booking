/** UI mirrors of the server rules. The API remains the authority. */
const hasStarted = (startsAt: string, now: Date) => new Date(startsAt) <= now;

export function bookButtonState(event: { startsAt: string; seatsAvailable: number }, now = new Date()) {
  if (hasStarted(event.startsAt, now)) return { disabled: true, label: "Started" };
  if (event.seatsAvailable === 0) return { disabled: true, label: "Sold out" };
  return { disabled: false, label: "Book" };
}

export function canCancel(booking: { status: string; event: { startsAt: string } }, now = new Date()) {
  return booking.status === "confirmed" && !hasStarted(booking.event.startsAt, now);
}
