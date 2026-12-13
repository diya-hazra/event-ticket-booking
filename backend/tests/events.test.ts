import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { adminToken, bearer, sampleEvent, setup, userToken } from "./helpers";

let ctx: ReturnType<typeof setup>;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = setup();
  admin = await adminToken(ctx);
  user = await userToken(ctx);
});

const create = (overrides = {}, token = admin) =>
  request(ctx.app).post("/api/events").set(bearer(token)).send(sampleEvent(overrides));
const list = () => request(ctx.app).get("/api/events").set(bearer(user));
const search = (query: Record<string, string>) =>
  request(ctx.app).get("/api/events/search").query(query).set(bearer(user));

describe("access control", () => {
  it("requires a token", async () => {
    expect((await request(ctx.app).get("/api/events")).status).toBe(401);
  });

  it("rejects a forged token", async () => {
    expect((await request(ctx.app).get("/api/events").set(bearer("forged"))).status).toBe(401);
  });

  it("only lets admins create, update and delete", async () => {
    const { body } = await create();
    expect((await create({ code: "X" }, user)).status).toBe(403);
    const put = await request(ctx.app).put(`/api/events/${body.id}`).set(bearer(user)).send(sampleEvent());
    expect(put.status).toBe(403);
    expect((await request(ctx.app).delete(`/api/events/${body.id}`).set(bearer(user))).status).toBe(403);
  });
});

describe("creating events", () => {
  it("stores every field and assigns an id", async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...sampleEvent() });
  });

  it("rejects a duplicate event code, ignoring case", async () => {
    await create();
    const res = await create({ code: "rock-01" });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/code/i);
  });

  it.each([
    { name: "" }, { price: -1 }, { price: 9.999 }, { seatsAvailable: 2.5 },
    { seatsAvailable: -1 }, { startsAt: "tomorrow" }, { category: "" },
  ])("rejects invalid input %o", async (bad) => {
    expect((await create(bad)).status).toBe(400);
  });
});

describe("listing and searching", () => {
  beforeEach(async () => {
    await create();
    await create({ code: "PAST", name: "Old Show", startsAt: "2026-12-01T10:00:00.000Z" });
    await create({ code: "CONF", name: "Dev Summit", venue: "Expo Hall", category: "conference", price: 1500, startsAt: "2027-03-05T09:00:00.000Z" });
  });

  const codes = (res: request.Response) => res.body.map((e: { code: string }) => e.code);

  it("lists only upcoming events, soonest first", async () => {
    expect(codes(await list())).toEqual(["ROCK-01", "CONF"]);
  });

  it.each([
    [{ name: "rock" }, ["ROCK-01"]],
    [{ venue: "expo" }, ["CONF"]],
    [{ category: "Conference" }, ["CONF"]],
    [{ from: "2027-03-01" }, ["CONF"]],
    [{ to: "2027-02-10" }, ["ROCK-01"]],
    [{ minPrice: "1000" }, ["CONF"]],
    [{ maxPrice: "499.5" }, ["ROCK-01"]],
    [{ name: "%" }, []],
    [{}, ["ROCK-01", "CONF"]],
  ])("filters by %o", async (query, expected) => {
    expect(codes(await search(query))).toEqual(expected);
  });

  it("rejects a malformed filter", async () => {
    expect((await search({ minPrice: "cheap" })).status).toBe(400);
  });
});

describe("updating and deleting", () => {
  const put = (id: number, overrides = {}) =>
    request(ctx.app).put(`/api/events/${id}`).set(bearer(admin)).send(sampleEvent(overrides));

  it("updates an event, keeping its own code", async () => {
    const { body } = await create();
    const res = await put(body.id, { name: "Rock Night II" });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Rock Night II");
  });

  it("rejects changing the code to one already in use", async () => {
    await create();
    const { body } = await create({ code: "OTHER" });
    expect((await put(body.id, { code: "ROCK-01" })).status).toBe(409);
  });

  it("deletes an event and frees its code", async () => {
    const { body } = await create();
    expect((await request(ctx.app).delete(`/api/events/${body.id}`).set(bearer(admin))).status).toBe(204);
    expect((await list()).body).toEqual([]);
    expect((await create()).status).toBe(201);
  });

  it.each(["999", "abc"])("returns 404 for unknown event %s", async (id) => {
    expect((await put(id as unknown as number)).status).toBe(404);
    expect((await request(ctx.app).delete(`/api/events/${id}`).set(bearer(admin))).status).toBe(404);
  });
});
