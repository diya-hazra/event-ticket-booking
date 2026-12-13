export interface User { id: number; name: string; email: string; role: "user" | "admin" }
export interface Session { token: string; user: User }
export interface EventInput {
  code: string; name: string; venue: string; category: string;
  startsAt: string; price: number; seatsAvailable: number;
}
export type Event = EventInput & { id: number };
export interface Booking {
  id: number; tickets: number; totalPrice: number; bookedAt: string;
  status: "confirmed" | "cancelled";
  event: { id: number; code: string; name: string; venue: string; startsAt: string };
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

let token: string | null = null;
export const setToken = (value: string | null) => (token = value);

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? undefined : await res.json().catch(() => undefined);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "Could not reach the server");
  return data as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) => call<Session>("POST", "/auth/register", body),
  login: (body: { email: string; password: string }) => call<Session>("POST", "/auth/login", body),
  events: (filters: Record<string, string>) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    return call<Event[]>("GET", query ? `/events/search?${query}` : "/events");
  },
  createEvent: (body: EventInput) => call<Event>("POST", "/events", body),
  updateEvent: (id: number, body: EventInput) => call<Event>("PUT", `/events/${id}`, body),
  deleteEvent: (id: number) => call<void>("DELETE", `/events/${id}`),
  book: (id: number, tickets: number) => call<Booking>("POST", `/events/${id}/book`, { tickets }),
  addSeats: (id: number, seats: number) => call<Event>("POST", `/events/${id}/add-seats`, { seats }),
  myBookings: () => call<Booking[]>("GET", "/bookings/me"),
  cancel: (id: number) => call<Booking>("POST", `/bookings/${id}/cancel`),
};
