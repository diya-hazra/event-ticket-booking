/** Creates a demo admin, a demo user and a few events. Safe to run repeatedly. */
import bcrypt from "bcryptjs";
import { loadConfig } from "./config";
import { openDatabase } from "./db";
import { EventRepository } from "./events/repository";

const db = openDatabase(loadConfig().databaseFile);

const addUser = db.prepare(
  "INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
);
addUser.run("Admin", "admin@example.com", bcrypt.hashSync("Admin@12345", 10), "admin");
addUser.run("Demo User", "user@example.com", bcrypt.hashSync("User@12345", 10), "user");

const events = new EventRepository(db);
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
const samples: [string, string, string, string, number, number, number][] = [
  ["ROCK-01", "Monsoon Rock Night", "City Arena, Ahmedabad", "concert", 12, 799, 240],
  ["DEV-02", "DevConnect Summit", "Riverfront Convention Hall", "conference", 25, 1499, 120],
  ["CRIC-03", "Premier Cricket Derby", "National Stadium", "sports", 6, 450, 3],
  ["PLAY-04", "The Glass Menagerie", "Little Theatre", "theatre", 18, 350, 0],
  ["JAZZ-05", "Sunset Jazz Sessions", "Lakeside Amphitheatre", "concert", 40, 599, 80],
  ["COM-06", "Open Mic Comedy", "The Basement", "comedy", 3, 199, 45],
];
for (const [code, name, venue, category, days, price, seatsAvailable] of samples) {
  if (!events.codeTaken(code)) {
    events.insert({ code, name, venue, category, startsAt: inDays(days), price, seatsAvailable });
  }
}
console.log("Seeded. Admin: admin@example.com / Admin@12345 · User: user@example.com / User@12345");
