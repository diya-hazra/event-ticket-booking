# Marquee: Event Ticket Booking System

A full-stack app for browsing events and booking tickets. Users register, search events, book and cancel. Admins create, edit and delete events and add seats.

**Stack:** Node.js, TypeScript, Express 5, SQLite, JWT · React, Tailwind CSS 4, Vite · Vitest, Supertest

## Run it locally

Requires Node.js 22.12 or newer and Git.

### 1. Backend (first terminal)

```bash
cd backend
npm install
npm run seed     # demo accounts and events
npm start        # http://localhost:4000
```

To set your own port, database file or JWT secret, copy `.env.example` to `.env` and edit it. `JWT_SECRET` is required when `NODE_ENV=production`.

### 2. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

| Demo account | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@12345 |
| User | user@example.com | User@12345 |

These are for local use only. Registration always creates a normal user; admins come from the seed script.

## Screenshots

| Login | Upcoming events |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Events](docs/screenshots/02-events.png) |
| **Booking confirmed** | **Search by category** |
| ![Booked](docs/screenshots/03-booked.png) | ![Search](docs/screenshots/04-search.png) |
| **My Bookings** | **Admin view** |
| ![My bookings](docs/screenshots/05-my-bookings.png) | ![Admin](docs/screenshots/06-admin.png) |
| **Admin event form** | **Mobile** |
| ![Form](docs/screenshots/07-admin-form.png) | ![Mobile](docs/screenshots/08-mobile.png) |

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/events` | User |
| GET | `/api/events/search?name&venue&category&from&to&minPrice&maxPrice` | User |
| POST | `/api/events` | Admin |
| PUT / DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/book` with `{ "tickets": 2 }` | User |
| POST | `/api/events/:id/add-seats` with `{ "seats": 50 }` | Admin |
| GET | `/api/bookings/me` | User |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## Design decisions

- **Layers:** routes handle HTTP, services hold business rules, repositories hold SQL. Dependencies (database, clock) are passed in, so time-based rules are testable.
- **No overselling:** the seat check, seat update and booking insert run in one transaction.
- **Money:** stored as whole paise to avoid floating point errors.
- **Deleting an event:** it is soft-deleted so booking history survives. Bookings for an upcoming event are cancelled. Its event code becomes reusable.
- **Dates:** stored in UTC, shown in the viewer's local time. A date-only search bound covers that whole UTC day.

## Known limitations

- The frontend has tests only for the Book and Cancel button rules, not for components.
- The token is kept in `localStorage`; a production app might prefer an HTTP-only cookie.
- No pagination or login rate limiting.

## Tests

```bash
cd backend && npm test          # or: npm run coverage
cd frontend && npm test
```

Results are in [TEST_REPORT.md](TEST_REPORT.md).

## My AI Usage

**Tool:** Claude (Anthropic).

**How I used it:** I gave Claude the assessment brief and asked it to build the project. Claude chose the stack and design, wrote the tests, backend, frontend, seed data, screenshots, this README and the test report, and made the commits. The commits are marked with a `Co-authored-by: Claude` trailer. The chat history is in [prompts/](prompts/).

**About the TDD history:** the red and green commits show tests being committed before the code that satisfies them. Claude produced them in one automated session, so they are minutes apart.

### My reflection

I have used claude to do this with me, it has helped with the designing, making me understand what should i be doing with the project. i have learnt many things through this project. 
