import request from "supertest";
import { describe, expect, it } from "vitest";
import { setup } from "./helpers";

const account = { name: "Asha", email: "asha@example.com", password: "password123" };

describe("POST /api/auth/register", () => {
  it("creates a normal user and returns a token", async () => {
    const res = await request(setup().app).post("/api/auth/register").send(account);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: account.email, role: "user" });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("ignores an attempt to self-register as admin", async () => {
    const res = await request(setup().app).post("/api/auth/register").send({ ...account, role: "admin" });
    expect(res.body.user.role).toBe("user");
  });

  it("rejects a duplicate email regardless of case", async () => {
    const { app } = setup();
    await request(app).post("/api/auth/register").send(account);
    const res = await request(app).post("/api/auth/register").send({ ...account, email: "ASHA@example.com" });
    expect(res.status).toBe(409);
  });

  it.each([{ email: "nope" }, { password: "short" }, { name: "  " }])("rejects invalid input %o", async (bad) => {
    const res = await request(setup().app).post("/api/auth/register").send({ ...account, ...bad });
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});

describe("POST /api/auth/login", () => {
  it("returns a token for correct credentials", async () => {
    const { app } = setup();
    await request(app).post("/api/auth/register").send(account);
    const res = await request(app).post("/api/auth/login").send(account);
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it.each([{ password: "wrong-password" }, { email: "ghost@example.com" }])("rejects bad credentials %o", async (bad) => {
    const { app } = setup();
    await request(app).post("/api/auth/register").send(account);
    const res = await request(app).post("/api/auth/login").send({ ...account, ...bad });
    expect(res.status).toBe(401);
  });
});
