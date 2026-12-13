import { HttpError } from "../errors";

/** Reads a positive integer route id; anything else cannot match a record. */
export function parseId(raw: unknown, what: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, `${what} not found`);
  return id;
}
