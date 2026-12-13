import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config";

describe("loadConfig", () => {
  it("uses local defaults", () => {
    expect(loadConfig({})).toMatchObject({ port: 4000, databaseFile: "tickets.db" });
  });

  it("refuses the default secret in production", () => {
    expect(() => loadConfig({ NODE_ENV: "production" })).toThrow(/JWT_SECRET/);
  });
});
