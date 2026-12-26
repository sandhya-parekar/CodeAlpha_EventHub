# CodeAlpha EventHub
A MERN event registration system built for CodeAlpha Backend Development Internship, Task 2.

## Objectives
Let users discover events, book a seat and cancel it, with capacity that is never exceeded, and give admins a protected area to manage events.

## Features
- Register, log in, log out, profile; bcrypt password hashing and JWT (1 day)
- Search by name, filter by category, event details, live seat count
- Registration with duplicate, full, deadline and completed-event checks
- My Registrations with cancellation (seat is released; you can book again)
- Admin dashboard, event create/edit/delete, registrations per event
- Responsive layout for desktop, tablet and mobile

## Technologies
React 18, Vite 6, React Router, Axios, Lucide, CSS3, Node.js, Express 4, MongoDB, Mongoose 8, JWT, bcryptjs.

## Folder structure
    backend/   config, controllers, middleware, models, routes, seed, tests, server.js
    frontend/  src/{components, pages, context, services, assets}, App.jsx, main.jsx

## Database models
| Model | Fields |
|---|---|
| User | name, email (unique), password (hash), role, createdAt |
| Event | title, description, category, date, time, location, image, totalSeats, availableSeats, registrationDeadline, createdAt |
| Registration | user (ref), event (ref), registrationDate, status (registered/cancelled); unique index on user + event |

## API
Protected routes need the header `Authorization: Bearer <token>`.

| Method and path | Access | Body / query |
|---|---|---|
| POST /api/auth/register | Public | name, email, password |
| POST /api/auth/login | Public | email, password |
| GET /api/auth/me | User | |
| GET /api/events | Public | ?search=&category= |
| GET /api/events/:id | Public | |
| POST /api/events, PUT /api/events/:id | Admin | title, description, category, date, time, location, image, totalSeats, registrationDeadline |
| DELETE /api/events/:id | Admin | also deletes its registrations |
| POST /api/registrations | User | eventId |
| GET /api/registrations/my | User | |
| DELETE /api/registrations/:id | Owner | marks it cancelled |
| GET /api/admin/dashboard, /api/admin/registrations, /api/admin/events/:id/registrations | Admin | |

Status codes: 200, 201, 400 invalid input or closed, 401, 403, 404, 409 duplicate or full, 500.

## Setup on Windows 10/11
**Install first:** Node.js LTS (20 or newer) from nodejs.org, MongoDB Community Server (keep "Install as a Service" ticked) from mongodb.com, VS Code and Chrome.

1. Right-click `CodeAlpha_EventHub.zip`, choose **Extract All**.
2. In VS Code: **File > Open Folder** and pick the inner `CodeAlpha_EventHub` folder (the one containing `backend`).
3. Open **Terminal > New Terminal** (PowerShell).

### MongoDB
The local service starts automatically. Check it with `Get-Service MongoDB`. For MongoDB Atlas instead, put your Atlas connection string in `MONGO_URI`.

### Terminal 1: backend
    cd backend
    npm.cmd install
    Copy-Item .env.example .env
    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    notepad .env
In `.env`, paste the printed value as `JWT_SECRET`, and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters). Save, then:

    npm.cmd run create-admin
    npm.cmd run seed
    npm.cmd start
`create-admin` makes the first admin only; there is no public admin sign-up. `seed` adds 8 sample events dated relative to today.

### Terminal 2: frontend (click + in the terminal panel)
    cd frontend
    npm.cmd install
    npm.cmd run dev
Open http://localhost:5173 in Chrome. Keep both terminals running.

## Testing
With MongoDB running:

    cd backend
    npm.cmd test
    cd ..\frontend
    npm.cmd run build
Tests use a separate `codealpha_eventhub_test` database, which they wipe. Never point `TEST_MONGO_URI` at real data.

### Results (run on Linux before packaging)
| Check | Result |
|---|---|
| API tests (8 workflow groups, 9 tests including the parent) | All passed |
| Frontend production build | Passed |
| Browser run (Chromium): sign up, book, cancel, profile, admin login, add, edit, delete, 375px home page | Passed, no page errors |
| Windows 10/11, Google Chrome, MongoDB Atlas | Not tested |

## Upload to GitHub
Create an empty repository named `CodeAlpha_EventHub` on github.com, then in the project root:

    git init
    git add .
    git status
    git commit -m "CodeAlpha EventHub: event registration system"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/CodeAlpha_EventHub.git
    git push -u origin main
Check that `git status` does not list `.env` or `node_modules`. Install Git from git-scm.com if `git` is not found.

## Screenshots
Add your own to a `screenshots` folder: Home, All Events, Event Details, My Registrations, Admin Dashboard.
