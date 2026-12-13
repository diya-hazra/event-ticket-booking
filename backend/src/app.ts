import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { authRoutes } from "./auth/routes";
import { AuthService } from "./auth/service";
import type { Db } from "./db";
import { HttpError } from "./errors";

export interface AppOptions {
  db: Db;
  jwtSecret: string;
  /** Injected so time-based rules can be tested. */
  now?: () => Date;
}

const handleErrors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) return void res.status(error.status).json({ error: error.message });
  if (error?.type === "entity.parse.failed") return void res.status(400).json({ error: "Malformed JSON" });
  console.error(error);
  res.status(500).json({ error: "Something went wrong" });
};

export function createApp({ db, jwtSecret }: AppOptions) {
  const auth = new AuthService(db, jwtSecret);
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use("/api/auth", authRoutes(auth));
  app.use(handleErrors);
  return app;
}
