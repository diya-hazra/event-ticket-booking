import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Db } from "../db";
import { HttpError } from "../errors";

export type Role = "user" | "admin";
export interface User { id: number; name: string; email: string; role: Role }
type UserRow = User & { password_hash: string };

export class AuthService {
  constructor(private readonly db: Db, private readonly secret: string) {}

  register(name: string, email: string, password: string) {
    if (this.findByEmail(email)) throw new HttpError(409, "An account with this email already exists");
    const { lastInsertRowid } = this.db
      .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run(name, email, bcrypt.hashSync(password, 10));
    return this.session({ id: Number(lastInsertRowid), name, email, role: "user" });
  }

  login(email: string, password: string) {
    const row = this.findByEmail(email);
    // Same message for both cases so the API does not reveal which emails exist.
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      throw new HttpError(401, "Invalid email or password");
    }
    const { id, name, role } = row;
    return this.session({ id, name, email: row.email, role });
  }

  verify(token: string): { id: number; role: Role } {
    try {
      const payload = jwt.verify(token, this.secret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
      return { id: Number(payload.sub), role: payload.role as Role };
    } catch {
      throw new HttpError(401, "Invalid or expired token");
    }
  }

  private findByEmail(email: string) {
    return this.db.prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRow | undefined;
  }

  private session(user: User) {
    const token = jwt.sign({ role: user.role }, this.secret, { subject: String(user.id), expiresIn: "8h" });
    return { token, user };
  }
}
