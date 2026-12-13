import type { RequestHandler } from "express";
import { HttpError } from "../errors";
import type { AuthService, Role } from "./service";

declare global {
  namespace Express {
    interface Request { user?: { id: number; role: Role } }
  }
}

export const requireAuth = (auth: AuthService): RequestHandler => (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Authentication required");
  req.user = auth.verify(token);
  next();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "admin") throw new HttpError(403, "Admin access required");
  next();
};
