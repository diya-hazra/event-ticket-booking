import type { BookingRepository } from "../bookings/repository";
import type { Transaction } from "../db";
import { HttpError } from "../errors";
import type { Event, EventFilter, EventInput, EventRepository } from "./repository";

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly transaction: Transaction,
    private readonly now: () => Date,
  ) {}

  listUpcoming(filter?: EventFilter): Event[] {
    return this.events.findUpcoming(this.now().toISOString(), filter);
  }

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new HttpError(404, "Event not found");
    return event;
  }

  create(input: EventInput): Event {
    this.assertCodeFree(input.code);
    return this.get(this.events.insert(input));
  }

  update(id: number, input: EventInput): Event {
    this.get(id);
    this.assertCodeFree(input.code, id);
    this.events.update(id, input);
    return this.get(id);
  }

  addSeats(id: number, seats: number): Event {
    this.get(id);
    this.events.adjustSeats(id, seats);
    return this.get(id);
  }

  /** Soft delete keeps booking history; upcoming bookings are cancelled. */
  delete(id: number): void {
    const event = this.get(id);
    const now = this.now().toISOString();
    this.transaction(() => {
      if (event.startsAt > now) this.bookings.cancelAllForEvent(id);
      this.events.softDelete(id, now);
    });
  }

  private assertCodeFree(code: string, exceptId?: number) {
    if (this.events.codeTaken(code, exceptId)) {
      throw new HttpError(409, `Event code "${code}" is already in use`);
    }
  }
}
