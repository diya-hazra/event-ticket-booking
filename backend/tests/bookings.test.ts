import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { adminToken, bearer, sampleEvent, setup, userToken } from "./helpers";

let ctx: ReturnType<typeof setup>;
let admin: string;
let user: string;
let eventId: number;

beforeEach(async () => {
  ctx = setup();
  admin = await adminToken(ctx);
  user = await userToken(ctx);
  const res = await request(ctx.app).post("/api/events").set(bearer(admin)).send(sampleEvent({ seatsAvailable: 5 }));
  eventId = res.body.id;
});

const book = (tickets: unknown, token = user, id: number = eventId) =>
  request(ctx.app).post(`/api/events/${id}/book`).set(bearer(token)).send({ tickets });
const cancel = (id: number, token = user) =>
  request(ctx.app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
const mine = async (token = user) =>
  (await request(ctx.app).get("/api/bookings/me").set(bearer(token))).body;
const seats = async () =>
  (await request(ctx.app).get("/api/events").set(bearer(user))).body[0].seatsAvailable;
const eventStarts = () => (ctx.clock.now = new Date(sampleEvent().startsAt));

describe("booking", () => {
  it("stores a record and reduces seats", async () => {
    const res = await book(2);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      tickets: 2, totalPrice: 999, status: "confirmed", bookedAt: ctx.clock.now.toISOString(),
      event: { id: eventId, name: "Rock Night" },
    });
    expect(await seats()).toBe(3);
  });

  it("keeps the price paid when the event price later changes", async () => {
    await book(2);
    await request(ctx.app).put(`/api/events/${eventId}`).set(bearer(admin)).send(sampleEvent({ price: 1000 }));
    expect((await mine())[0].totalPrice).toBe(999);
  });

  it("allows booking every remaining seat", async () => {
    expect((await book(5)).status).toBe(201);
    expect(await seats()).toBe(0);
  });

  it.each([0, -1, 1.5, "2", null, undefined, 6])("rejects %o tickets and leaves seats alone", async (tickets) => {
    const res = await book(tickets);
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(res.body.error).toEqual(expect.any(String));
    expect(await seats()).toBe(5);
  });

  it("refuses an event that has started", async () => {
    eventStarts();
    const res = await book(1);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/started/i);
  });

  it("returns 404 for an unknown event and 401 without a token", async () => {
    expect((await book(1, user, 999)).status).toBe(404);
    expect((await request(ctx.app).post(`/api/events/${eventId}/book`).send({ tickets: 1 })).status).toBe(401);
  });

  it("shows users only their own bookings", async () => {
    await book(1);
    const other = await userToken(ctx, "other@example.com");
    expect(await mine(other)).toEqual([]);
  });
});

describe("cancelling", () => {
  it("marks the booking cancelled and returns the seats", async () => {
    const { body } = await book(3);
    const res = await cancel(body.id);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("cancelled");
    expect(await seats()).toBe(5);
  });

  it("cannot happen twice", async () => {
    const { body } = await book(3);
    await cancel(body.id);
    expect((await cancel(body.id)).status).toBe(409);
    expect(await seats()).toBe(5);
  });

  it("is limited to the owner, even for admins", async () => {
    const { body } = await book(1);
    expect((await cancel(body.id, admin)).status).toBe(403);
    expect((await mine())[0].status).toBe("confirmed");
  });

  it("is refused once the event has started", async () => {
    const { body } = await book(1);
    eventStarts();
    expect((await cancel(body.id)).status).toBe(409);
  });

  it("returns 404 for an unknown booking", async () => {
    expect((await cancel(999)).status).toBe(404);
  });
});

describe("adding seats", () => {
  const add = (count: unknown, token = admin, id = eventId) =>
    request(ctx.app).post(`/api/events/${id}/add-seats`).set(bearer(token)).send({ seats: count });

  it("increases availability", async () => {
    const res = await add(50);
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(55);
  });

  it("is admin only", async () => {
    expect((await add(50, user)).status).toBe(403);
  });

  it.each([0, -5, 2.5, "10"])("rejects %o", async (count) => {
    expect((await add(count)).status).toBe(400);
  });

  it("returns 404 for an unknown event", async () => {
    expect((await add(1, admin, 999)).status).toBe(404);
  });
});

describe("deleting a booked event", () => {
  const remove = () => request(ctx.app).delete(`/api/events/${eventId}`).set(bearer(admin));

  it("cancels confirmed bookings for an upcoming event but keeps the record", async () => {
    await book(1);
    await remove();
    expect(await mine()).toMatchObject([{ status: "cancelled", event: { name: "Rock Night" } }]);
  });

  it("leaves bookings for a past event untouched", async () => {
    await book(1);
    eventStarts();
    await remove();
    expect((await mine())[0].status).toBe("confirmed");
  });
});
