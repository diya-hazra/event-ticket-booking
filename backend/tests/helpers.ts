import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app";
import { openDatabase } from "../src/db";

export const NOW = new Date("2027-01-01T12:00:00.000Z");

/** Builds an app on a throwaway on-disk database with a controllable clock. */
export function setup() {
  const db = openDatabase(join(mkdtempSync(join(tmpdir(), "tickets-")), "test.db"));
  const clock = { now: NOW };
  const app = createApp({ db, jwtSecret: "test-secret", now: () => clock.now });
  return { app, db, clock };
}

type Context = ReturnType<typeof setup>;

export async function userToken({ app }: Context, email = "user@example.com") {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test User", email, password: "password123" });
  return res.body.token as string;
}

export async function adminToken(context: Context) {
  await userToken(context, "admin@example.com");
  context.db.prepare("UPDATE users SET role = 'admin' WHERE email = 'admin@example.com'").run();
  const res = await request(context.app)
    .post("/api/auth/login")
    .send({ email: "admin@example.com", password: "password123" });
  return res.body.token as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const sampleEvent = (overrides: Record<string, unknown> = {}) => ({
  code: "ROCK-01",
  name: "Rock Night",
  venue: "City Arena",
  category: "concert",
  startsAt: "2027-02-10T18:00:00.000Z",
  price: 499.5,
  seatsAvailable: 100,
  ...overrides,
});
