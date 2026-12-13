import type { Db } from "../db";

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
  id: number;
  userId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  event: { id: number; code: string; name: string; venue: string; startsAt: string };
}

interface BookingRow {
  id: number; user_id: number; event_id: number; tickets: number; total_paise: number;
  booked_at: string; status: BookingStatus; code: string; name: string; venue: string; starts_at: string;
}

const SELECT = `SELECT b.*, e.code, e.name, e.venue, e.starts_at
                FROM bookings b JOIN events e ON e.id = b.event_id`;

const toBooking = (r: BookingRow): Booking => ({
  id: r.id,
  userId: r.user_id,
  tickets: r.tickets,
  totalPrice: r.total_paise / 100,
  bookedAt: r.booked_at,
  status: r.status,
  event: { id: r.event_id, code: r.code, name: r.name, venue: r.venue, startsAt: r.starts_at },
});

export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Booking | undefined {
    const row = this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id);
    return row ? toBooking(row as BookingRow) : undefined;
  }

  findByUser(userId: number): Booking[] {
    const rows = this.db.prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.id DESC`).all(userId);
    return (rows as BookingRow[]).map(toBooking);
  }

  insert(userId: number, eventId: number, tickets: number, totalPaise: number, bookedAt: string): number {
    const result = this.db
      .prepare("INSERT INTO bookings (user_id, event_id, tickets, total_paise, booked_at) VALUES (?, ?, ?, ?, ?)")
      .run(userId, eventId, tickets, totalPaise, bookedAt);
    return Number(result.lastInsertRowid);
  }

  markCancelled(id: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

  cancelAllForEvent(eventId: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE event_id = ?").run(eventId);
  }
}
