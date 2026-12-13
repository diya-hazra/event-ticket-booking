import type { Transaction } from "../db";
import { HttpError } from "../errors";
import { toPaise, type EventRepository } from "../events/repository";
import type { Booking, BookingRepository } from "./repository";

/** Business rules for booking and cancelling tickets. */
export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly transaction: Transaction,
    private readonly now: () => Date,
  ) {}

  /** The seat check and both writes share one transaction, so seats cannot be oversold. */
  book(userId: number, eventId: number, tickets: number): Booking {
    return this.transaction(() => {
      const event = this.events.findById(eventId);
      if (!event) throw new HttpError(404, "Event not found");
      if (this.hasStarted(event.startsAt)) throw new HttpError(409, "This event has already started");
      if (tickets > event.seatsAvailable) {
        throw new HttpError(409, `Only ${event.seatsAvailable} seat(s) available`);
      }
      this.events.adjustSeats(eventId, -tickets);
      const id = this.bookings.insert(
        userId, eventId, tickets, toPaise(event.price) * tickets, this.now().toISOString(),
      );
      return this.bookings.findById(id)!;
    });
  }

  listFor(userId: number): Booking[] {
    return this.bookings.findByUser(userId);
  }

  cancel(userId: number, bookingId: number): Booking {
    return this.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new HttpError(404, "Booking not found");
      if (booking.userId !== userId) throw new HttpError(403, "You can only cancel your own bookings");
      if (booking.status === "cancelled") throw new HttpError(409, "Booking is already cancelled");
      if (this.hasStarted(booking.event.startsAt)) {
        throw new HttpError(409, "The event has started, so this booking can no longer be cancelled");
      }
      this.bookings.markCancelled(bookingId);
      this.events.adjustSeats(booking.event.id, booking.tickets);
      return this.bookings.findById(bookingId)!;
    });
  }

  private hasStarted(startsAt: string): boolean {
    return new Date(startsAt) <= this.now();
  }
}
