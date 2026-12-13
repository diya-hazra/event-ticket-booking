import type { Db } from "../db";

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}
export type Event = EventInput & { id: number };

export interface EventFilter {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

interface EventRow {
  id: number; code: string; name: string; venue: string; category: string;
  starts_at: string; price_paise: number; seats_available: number;
}

/** Money is stored as whole paise to avoid floating point drift. */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: row.price_paise / 100,
  seatsAvailable: row.seats_available,
});

const toParams = (e: EventInput) => [
  e.code, e.name, e.venue, e.category, e.startsAt, toPaise(e.price), e.seatsAvailable,
];

/** All SQL for events lives here. */
export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    const row = this.db.prepare("SELECT * FROM events WHERE id = ? AND deleted_at IS NULL").get(id);
    return row ? toEvent(row as EventRow) : undefined;
  }

  codeTaken(code: string, exceptId = 0): boolean {
    return !!this.db
      .prepare("SELECT 1 FROM events WHERE code = ? AND id <> ? AND deleted_at IS NULL")
      .get(code, exceptId);
  }

  /** Events starting after `after` that match every supplied filter, soonest first. */
  findUpcoming(after: string, filter: EventFilter = {}): Event[] {
    const clauses = ["deleted_at IS NULL", "starts_at > ?"];
    const params: unknown[] = [after];
    const where = (clause: string, value: unknown) => {
      if (value === undefined) return;
      clauses.push(clause);
      params.push(value);
    };
    // instr() matches text literally, so "%" and "_" have no special meaning.
    where("instr(lower(name), lower(?)) > 0", filter.name);
    where("instr(lower(venue), lower(?)) > 0", filter.venue);
    where("lower(category) = lower(?)", filter.category);
    where("starts_at >= ?", filter.from);
    where("starts_at <= ?", filter.to);
    where("price_paise >= ?", filter.minPrice === undefined ? undefined : toPaise(filter.minPrice));
    where("price_paise <= ?", filter.maxPrice === undefined ? undefined : toPaise(filter.maxPrice));

    const sql = `SELECT * FROM events WHERE ${clauses.join(" AND ")} ORDER BY starts_at`;
    return (this.db.prepare(sql).all(...params) as EventRow[]).map(toEvent);
  }

  insert(event: EventInput): number {
    const result = this.db
      .prepare(`INSERT INTO events (code, name, venue, category, starts_at, price_paise, seats_available)
                VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(...toParams(event));
    return Number(result.lastInsertRowid);
  }

  update(id: number, event: EventInput): void {
    this.db
      .prepare(`UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
                price_paise = ?, seats_available = ? WHERE id = ?`)
      .run(...toParams(event), id);
  }

  /** Changes availability by `delta`; negative values take seats. */
  adjustSeats(id: number, delta: number): void {
    this.db.prepare("UPDATE events SET seats_available = seats_available + ? WHERE id = ?").run(delta, id);
  }

  softDelete(id: number, at: string): void {
    this.db.prepare("UPDATE events SET deleted_at = ? WHERE id = ?").run(at, id);
  }
}
