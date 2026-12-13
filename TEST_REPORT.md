# Test report

Generated on 13 December 2026.

## Backend (with coverage)

```

 RUN  v5.1.2 backend
      Coverage enabled with v8

 ✓ tests/events.test.ts > access control > requires a token 317ms
 ✓ tests/events.test.ts > access control > rejects a forged token 291ms
 ✓ tests/events.test.ts > access control > only lets admins create, update and delete 286ms
 ✓ tests/events.test.ts > creating events > stores every field and assigns an id 300ms
 ✓ tests/events.test.ts > creating events > rejects a duplicate event code, ignoring case 277ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { name: '' } 309ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { price: -1 } 317ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { price: 9.999 } 269ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { seatsAvailable: 2.5 } 277ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { seatsAvailable: -1 } 306ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { startsAt: 'tomorrow' } 316ms
 ✓ tests/events.test.ts > creating events > rejects invalid input { category: '' } 271ms
 ✓ tests/events.test.ts > listing and searching > lists only upcoming events, soonest first 276ms
 ✓ tests/events.test.ts > listing and searching > filters by { name: 'rock' } 296ms
 ✓ tests/events.test.ts > listing and searching > filters by { venue: 'expo' } 286ms
 ✓ tests/events.test.ts > listing and searching > filters by { category: 'Conference' } 375ms
 ✓ tests/events.test.ts > listing and searching > filters by { from: '2027-03-01' } 305ms
 ✓ tests/events.test.ts > listing and searching > filters by { to: '2027-02-10' } 301ms
 ✓ tests/events.test.ts > listing and searching > filters by { minPrice: '1000' } 282ms
 ✓ tests/events.test.ts > listing and searching > filters by { maxPrice: '499.5' } 290ms
 ✓ tests/events.test.ts > listing and searching > filters by { name: '%' } 277ms
 ✓ tests/events.test.ts > listing and searching > filters by {} 282ms
 ✓ tests/events.test.ts > listing and searching > rejects a malformed filter 292ms
 ✓ tests/events.test.ts > updating and deleting > updates an event, keeping its own code 277ms
 ✓ tests/events.test.ts > updating and deleting > rejects changing the code to one already in use 322ms
 ✓ tests/events.test.ts > updating and deleting > deletes an event and frees its code 387ms
 ✓ tests/events.test.ts > updating and deleting > returns 404 for unknown event 999 318ms
 ✓ tests/events.test.ts > updating and deleting > returns 404 for unknown event abc 299ms
 ✓ tests/bookings.test.ts > booking > stores a record and reduces seats 349ms
 ✓ tests/bookings.test.ts > booking > keeps the price paid when the event price later changes 314ms
 ✓ tests/bookings.test.ts > booking > allows booking every remaining seat 277ms
 ✓ tests/bookings.test.ts > booking > rejects 0 tickets and leaves seats alone 301ms
 ✓ tests/bookings.test.ts > booking > rejects -1 tickets and leaves seats alone 288ms
 ✓ tests/bookings.test.ts > booking > rejects 1.5 tickets and leaves seats alone 271ms
 ✓ tests/bookings.test.ts > booking > rejects '2' tickets and leaves seats alone 281ms
 ✓ tests/bookings.test.ts > booking > rejects null tickets and leaves seats alone 279ms
 ✓ tests/bookings.test.ts > booking > rejects undefined tickets and leaves seats alone 289ms
 ✓ tests/bookings.test.ts > booking > rejects 6 tickets and leaves seats alone 289ms
 ✓ tests/bookings.test.ts > booking > refuses an event that has started 278ms
 ✓ tests/bookings.test.ts > booking > returns 404 for an unknown event and 401 without a token 278ms
 ✓ tests/bookings.test.ts > booking > shows users only their own bookings 382ms
 ✓ tests/bookings.test.ts > cancelling > marks the booking cancelled and returns the seats 308ms
 ✓ tests/bookings.test.ts > cancelling > cannot happen twice 300ms
 ✓ tests/bookings.test.ts > cancelling > is limited to the owner, even for admins 283ms
 ✓ tests/bookings.test.ts > cancelling > is refused once the event has started 293ms
 ✓ tests/bookings.test.ts > cancelling > returns 404 for an unknown booking 289ms
 ✓ tests/bookings.test.ts > adding seats > increases availability 287ms
 ✓ tests/bookings.test.ts > adding seats > is admin only 271ms
 ✓ tests/bookings.test.ts > adding seats > rejects 0 269ms
 ✓ tests/bookings.test.ts > adding seats > rejects -5 285ms
 ✓ tests/bookings.test.ts > adding seats > rejects 2.5 302ms
 ✓ tests/bookings.test.ts > adding seats > rejects '10' 314ms
 ✓ tests/bookings.test.ts > adding seats > returns 404 for an unknown event 323ms
 ✓ tests/bookings.test.ts > deleting a booked event > cancels confirmed bookings for an upcoming event but keeps the record 292ms
 ✓ tests/bookings.test.ts > deleting a booked event > leaves bookings for a past event untouched 324ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a normal user and returns a token 188ms
 ✓ tests/auth.test.ts > POST /api/auth/register > ignores an attempt to self-register as admin 115ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects a duplicate email regardless of case 114ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input { email: 'nope' } 7ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input { password: 'short' } 6ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid input { name: '  ' } 5ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a token for correct credentials 193ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects bad credentials { password: 'wrong-password' } 193ms
 ✓ tests/auth.test.ts > POST /api/auth/login > rejects bad credentials { email: 'ghost@example.com' } 100ms
 ✓ tests/config.test.ts > loadConfig > uses local defaults 3ms
 ✓ tests/config.test.ts > loadConfig > refuses the default secret in production 1ms

 Test Files  4 passed (4)
      Tests  66 passed (66)
   Start at  18:41:47
   Duration  18.65s (tests 96%, import 3%)

 % Coverage report from v8
----------------|---------|----------|---------|---------|-------------------
File            | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
----------------|---------|----------|---------|---------|-------------------
All files       |   97.79 |    91.89 |   98.63 |      98 |                   
 src            |   88.63 |    72.72 |   88.88 |   89.74 |                   
  app.ts        |   77.27 |       20 |   66.66 |      80 | 24-29             
  errors.ts     |     100 |    66.66 |     100 |     100 | 12,16             
----------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 97.79% ( 222/227 )
Branches     : 91.89% ( 68/74 )
Functions    : 98.63% ( 72/73 )
Lines        : 98% ( 197/201 )
================================================================================
```

## Frontend

```

 RUN  v5.1.2 frontend

 ✓ src/rules.test.ts > bookButtonState > is enabled for a future event with seats 2ms
 ✓ src/rules.test.ts > bookButtonState > is disabled when sold out 0ms
 ✓ src/rules.test.ts > bookButtonState > is disabled once started 0ms
 ✓ src/rules.test.ts > canCancel > allows only confirmed bookings for events not yet started 0ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  18:42:06
   Duration  129ms (import 39%, transform 32%, tests 17%, worker 13%, environment 1%)
```
