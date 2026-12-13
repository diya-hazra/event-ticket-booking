import { Router } from "express";
import { z } from "zod";
import { parse } from "../errors";
import type { AuthService } from "./service";

const email = z.string().trim().toLowerCase().pipe(z.email());
const registration = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(8, "must be at least 8 characters").max(72),
});
const credentials = z.object({ email, password: z.string().min(1) });

export function authRoutes(auth: AuthService): Router {
  const router = Router();
  router.post("/register", (req, res) => {
    const { name, email, password } = parse(registration, req.body);
    res.status(201).json(auth.register(name, email, password));
  });
  router.post("/login", (req, res) => {
    const { email, password } = parse(credentials, req.body);
    res.json(auth.login(email, password));
  });
  return router;
}
