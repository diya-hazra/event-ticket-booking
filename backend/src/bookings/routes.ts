import { Router } from "express";
import { parseId } from "../events/routes";
import type { BookingService } from "./service";

export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();
  router.get("/me", (req, res) => {
    res.json(bookings.listFor(req.user!.id));
  });
  router.post("/:id/cancel", (req, res) => {
    res.json(bookings.cancel(req.user!.id, parseId(req.params.id, "Booking")));
  });
  return router;
}
