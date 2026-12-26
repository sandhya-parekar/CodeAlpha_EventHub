# How CodeAlpha EventHub works

## Three parts
1. **React frontend** shows pages and sends requests with Axios.
2. **Express backend** checks each request and applies the rules.
3. **MongoDB** stores users, events and registrations.

During development Vite forwards every `/api` request to port 5000.

A request travels: page → Axios → route → middleware (who are you, are you allowed) → controller (rules) → Mongoose model → database.

## Logging in
The password is hashed with bcrypt, so the real password is never stored. After login the server returns a signed token (JWT). The browser keeps it in localStorage and sends it with each request. This is simple and suits a student project; a production site should consider HttpOnly cookies.

## Booking a seat
1. Check that the event exists, has not happened, is before the deadline and is not already booked by you.
2. Take a seat with one atomic update: "subtract 1 only if seats are above 0". Two people cannot both get the last seat.
3. Save the registration. If saving fails, the seat is given back.

The unique index on user + event blocks duplicates even if two requests arrive together. Cancelling keeps the record with status `cancelled` and frees the seat. Booking again reuses that record.

These steps are not a database transaction (that needs a MongoDB replica set). If the server crashed exactly between steps 2 and 3, one seat would stay held.

## Admin safety
The browser hides admin pages from normal users, but the real protection is on the server: every admin API checks the role stored in the database.

## Dates
Event times use the server computer's time zone.
