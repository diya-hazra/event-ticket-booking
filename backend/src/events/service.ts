import { HttpError } from "../errors";
import type { Event, EventFilter, EventInput, EventRepository } from "./repository";

export class EventService {
  constructor(private readonly events: EventRepository, private readonly now: () => Date) {}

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

  delete(id: number): void {
    this.get(id);
    this.events.softDelete(id, this.now().toISOString());
  }

  private assertCodeFree(code: string, exceptId?: number) {
    if (this.events.codeTaken(code, exceptId)) {
      throw new HttpError(409, `Event code "${code}" is already in use`);
    }
  }
}
