import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { requireAuth } from "./auth/middleware";
import { authRoutes } from "./auth/routes";
import { AuthService } from "./auth/service";
import { BookingRepository } from "./bookings/repository";
import { bookingRoutes } from "./bookings/routes";
import { BookingService } from "./bookings/service";
import { transactionFor, type Db } from "./db";
import { HttpError } from "./errors";
import { EventRepository } from "./events/repository";
import { eventRoutes } from "./events/routes";
import { EventService } from "./events/service";

export interface AppOptions {
  db: Db;
  jwtSecret: string;
  /** Injected so time-based rules can be tested. */
  now?: () => Date;
}

const handleErrors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) return void res.status(error.status).json({ error: error.message });
  if (error?.type === "entity.parse.failed") return void res.status(400).json({ error: "Malformed JSON" });
  console.error(error);
  res.status(500).json({ error: "Something went wrong" });
};

export function createApp({ db, jwtSecret, now = () => new Date() }: AppOptions) {
  const auth = new AuthService(db, jwtSecret);
  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const transaction = transactionFor(db);
  const events = new EventService(eventRepository, bookingRepository, transaction, now);
  const bookings = new BookingService(bookingRepository, eventRepository, transaction, now);
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/auth", authRoutes(auth));
  app.use("/api/events", requireAuth(auth), eventRoutes(events, bookings));
  app.use("/api/bookings", requireAuth(auth), bookingRoutes(bookings));
  app.use(handleErrors);
  return app;
}
