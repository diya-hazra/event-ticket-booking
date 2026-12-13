import { Router } from "express";
import { requireAdmin } from "../auth/middleware";
import { HttpError, parse } from "../errors";
import { bookingSchema, eventSchema, filterSchema, seatsSchema } from "./schemas";
import type { BookingService } from "../bookings/service";
import type { EventService } from "./service";

export const parseId = (raw: unknown, what: string): number => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, `${what} not found`);
  return id;
};

export function eventRoutes(events: EventService, bookings: BookingService): Router {
  const router = Router();
  router.get("/", (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get("/search", (req, res) => {
    res.json(events.listUpcoming(parse(filterSchema, req.query)));
  });
  router.post("/", requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(eventSchema, req.body)));
  });
  router.put("/:id", requireAdmin, (req, res) => {
    res.json(events.update(parseId(req.params.id, "Event"), parse(eventSchema, req.body)));
  });
  router.delete("/:id", requireAdmin, (req, res) => {
    events.delete(parseId(req.params.id, "Event"));
    res.status(204).end();
  });
  router.post("/:id/book", (req, res) => {
    const id = parseId(req.params.id, "Event");
    const { tickets } = parse(bookingSchema, req.body);
    res.status(201).json(bookings.book(req.user!.id, id, tickets));
  });
  router.post("/:id/add-seats", requireAdmin, (req, res) => {
    const { seats } = parse(seatsSchema, req.body);
    res.json(events.addSeats(parseId(req.params.id, "Event"), seats));
  });
  return router;
}
