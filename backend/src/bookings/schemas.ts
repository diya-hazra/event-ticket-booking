import { z } from "zod";

export const bookingSchema = z.object({
  tickets: z.number("must be a whole number").int("must be a whole number").min(1, "must be at least 1"),
});
