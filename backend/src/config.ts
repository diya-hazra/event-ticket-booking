const DEV_SECRET = "dev-only-secret-change-me";

export function loadConfig(env = process.env) {
  const jwtSecret = env.JWT_SECRET || DEV_SECRET;
  if (env.NODE_ENV === "production" && jwtSecret === DEV_SECRET) {
    throw new Error("JWT_SECRET must be set in production");
  }
  return {
    port: Number(env.PORT) || 4000,
    databaseFile: env.DATABASE_FILE || "tickets.db",
    jwtSecret,
  };
}
