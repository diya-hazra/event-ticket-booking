import { z } from "zod";

const text = z.string().trim().min(1).max(120);
/** Normalised to UTC so that string comparison in SQL matches time order. */
const instant = z.iso.datetime({ offset: true }).transform((v) => new Date(v).toISOString());

export const eventSchema = z.object({
  code: text,
  name: text,
  venue: text,
  category: text.transform((v) => v.toLowerCase()),
  startsAt: instant,
  price: z.number().min(0).max(10_000_000).multipleOf(0.01),
  seatsAvailable: z.number().int().min(0).max(1_000_000),
});

/** A date-only bound covers the whole day (UTC). */
const bound = (time: string) =>
  z.union([z.iso.date().transform((d) => `${d}T${time}Z`), instant]).optional();
const price = z.coerce.number().min(0).optional();
const term = z.string().trim().optional().transform((v) => v || undefined);

export const filterSchema = z.object({
  name: term,
  venue: term,
  category: term,
  from: bound("00:00:00.000"),
  to: bound("23:59:59.999"),
  minPrice: price,
  maxPrice: price,
});

export const bookingSchema = z.object({
  tickets: z.number("must be a whole number").int("must be a whole number").min(1, "must be at least 1"),
});

export const seatsSchema = z.object({
  seats: z.number().int().min(1).max(1_000_000),
});
