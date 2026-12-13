import { describe, expect, it } from "vitest";
import { bookButtonState, canCancel } from "./rules";

const now = new Date("2027-01-01T12:00:00Z");
const later = "2027-02-01T12:00:00Z";
const earlier = "2026-12-01T12:00:00Z";

describe("bookButtonState", () => {
  it("is enabled for a future event with seats", () => {
    expect(bookButtonState({ startsAt: later, seatsAvailable: 1 }, now)).toEqual({ disabled: false, label: "Book" });
  });
  it("is disabled when sold out", () => {
    expect(bookButtonState({ startsAt: later, seatsAvailable: 0 }, now)).toEqual({ disabled: true, label: "Sold out" });
  });
  it("is disabled once started", () => {
    expect(bookButtonState({ startsAt: earlier, seatsAvailable: 5 }, now)).toEqual({ disabled: true, label: "Started" });
  });
});

describe("canCancel", () => {
  it("allows only confirmed bookings for events not yet started", () => {
    expect(canCancel({ status: "confirmed", event: { startsAt: later } }, now)).toBe(true);
    expect(canCancel({ status: "cancelled", event: { startsAt: later } }, now)).toBe(false);
    expect(canCancel({ status: "confirmed", event: { startsAt: earlier } }, now)).toBe(false);
  });
});
