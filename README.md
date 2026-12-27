# Faculink — Faculty Consultation Booking System

A web platform where **students** book consultations with **faculty**, faculty manage their availability and requests, and **admins** manage accounts and reports. Built with Node.js, Express, EJS and MySQL.

**Live URL:** `<paste the HTTPS URL here after deployment>`

## Team

| Name | Role | GitHub |
|------|------|--------|
| James Dominic Segubiense | Lead Developer — backend, database, auth | [@jamesdominicsegubiense-ops](https://github.com/jamesdominicsegubiense-ops) |
| Charlotte Montion | Frontend Developer — UI/UX, CSS, JS | [@chmontion-art](https://github.com/chmontion-art) |
| Ej Alberto | QA / Documentation — testing, reports | [@404lbert](https://github.com/404lbert) |

## What it does and who uses it

| User | Main tasks |
|------|-----------|
| Student | Register, browse and filter faculty, book a slot, track status, cancel a pending request |
| Faculty | Publish slots, approve / decline / complete requests, edit profile |
| Admin | Create faculty accounts, activate / deactivate / delete users, view and export the faculty report |

## Technology

Node.js ≥ 20 · Express 4 · EJS + express-ejs-layouts · MySQL / MariaDB (`mysql2`) · `express-session` with `express-mysql-session` · `bcryptjs` · tests with Vitest + Supertest.

## Setup from a clean clone

Prerequisites: Node.js 20 or later, Git, and MySQL or MariaDB running (XAMPP is fine) with a user that can create tables.

1. `git clone https://github.com/jamesdominicsegubiense-ops/faculty-booking-node.git`
2. `cd faculty-booking-node`
3. `npm ci`
4. Create the database (once). In the MySQL console: `CREATE DATABASE faculty_booking_db CHARACTER SET utf8mb4;`
5. Load the tables: `mysql -u root -p faculty_booking_db < db/schema.sql`
6. *(Development only)* load demo accounts: `mysql -u root -p faculty_booking_db < db/seed.sql`
7. Copy the environment file: `cp .env.example .env` (Windows: `copy .env.example .env`)
8. Open `.env`. Set `DB_USER` and `DB_PASSWORD` for your MySQL user. Generate a secret and paste it after `SESSION_SECRET=`:
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
9. `npm start`
10. Open http://localhost:3000 — you should see the Faculink home page. Log in with a demo account (below).

Demo accounts from step 6 (invented data, **development only** — all share one password, `password123`):
`admin@university.edu` (admin) · `elena.marquez@university.edu` (faculty) · `mark.villanueva@student.edu` (student).
Never load `db/seed.sql` into the production database.

## Environment variables

| Variable | Meaning | Example |
|----------|---------|---------|
| `NODE_ENV` | `development`, `test`, or `production` (production turns on secure cookies and trust-proxy) | `development` |
| `PORT` | Port to listen on (the host sets this) | `3000` |
| `DB_HOST` / `DB_PORT` | MySQL host and port | `127.0.0.1` / `3306` |
| `DB_USER` / `DB_PASSWORD` | MySQL credentials (never commit the password) | `root` / *(blank)* |
| `DB_NAME` | Database name | `faculty_booking_db` |
| `DB_SSL` | `true` when the managed database requires TLS | `false` |
| `SESSION_SECRET` | Long random string; the app refuses to start in production without it | *(generate)* |

## Database

Six tables: `users`, `faculty_profiles`, `schedules`, `bookings`, `activity_logs`, `sessions`. See `docs/schema.md`. `db/schema.sql` drops and recreates them (it destroys data — run it once per database).

## Routes

| Method | Path | Who | Purpose |
|--------|------|-----|---------|
| GET | `/health` | anyone | `{"status":"ok"}` |
| GET | `/` | anyone | Faculty list, filters, booking modal |
| POST | `/book-action` | student | Create a booking (JSON) |
| GET/POST | `/register`, `/login` | guests | Create account / log in |
| POST | `/logout` | logged in | End session |
| GET | `/my-bookings` | student | Own bookings |
| POST | `/my-bookings/cancel` | student | Cancel own pending booking |
| GET | `/faculty/dashboard` | faculty | Requests for this faculty member |
| POST | `/faculty/update-status` | faculty | Approve / decline / complete own booking |
| GET/POST | `/faculty/profile` | faculty | View / edit profile |
| GET | `/faculty/schedules` | faculty | Own slots |
| POST | `/faculty/schedules/add`, `/toggle`, `/delete` | faculty | Manage slots |
| GET | `/admin/dashboard` | admin | Users, chart, recent activity |
| POST | `/admin/create-faculty`, `/toggle-active`, `/delete-user`, `/edit-user` | admin | Manage users |
| GET | `/admin/faculty-report` | admin | Report with date filter |
| GET | `/admin/faculty-report/export` | admin | CSV download |

Every POST needs the session's `_csrf` token. Wrong role → 403; not logged in → redirect to `/login`.

## Testing

Create the separate test database once (the tests wipe it, never your development data):

```
CREATE DATABASE faculty_booking_test CHARACTER SET utf8mb4;
cp .env.test.example .env.test      # then set DB_USER / DB_PASSWORD
npm test
```

The suite has 56 tests (unit tests for validation, route tests for login, CSRF, booking, ownership and roles). It rebuilds the test database on every run. Manual test cases, the defect log and the triage exercise are in `docs/testing/`.

## Deployment

- **Host:** `<host / app name>` — see `docs/deployment/deployment-record.md`
- **Build command:** `npm ci` · **Start command:** `npm start`
- **First deploy:** create the managed MySQL database, set every variable from `.env.example` in the host's settings (`NODE_ENV=production`, a freshly generated `SESSION_SECRET`), apply the schema once: `mysql -h <host> -P <port> -u <user> -p <dbname> < db/schema.sql`, deploy, then register an account on the live site and promote it: `UPDATE users SET role='admin' WHERE email='<your e-mail>';`
- **Schema change:** write a migration file `db/migrations/NNN-description.sql`, run it against the production database, then deploy. Never re-run `schema.sql` on production — it drops the tables.
- **Reading logs:** the host's log viewer (open it before opening the URL).
- **Rolling back:** redeploy the previous commit/release from the host's dashboard.
- Architecture: `docs/architecture.md` · User guide: `docs/deployment/user-guide.md` · Turnover note: `docs/deployment/turnover.md`

## Known issues (Deferred defects)

- **DEF-014** Between 00:00 and 08:00 Philippine time the app still thinks "today" is yesterday (it uses UTC). Workaround: book for tomorrow.
- **DEF-015** There is no limit on failed login attempts.
- **DEF-016** The temporary password suggested for a new faculty account is only randomly generated in the browser; share it privately and ask the person to change it.
- **DEF-017** The booking script exists twice (`public/js/app.js` and inline in `views/index.ejs`); no user impact.

## AI-use disclosure

Tools used: DeepSeek and Gemini (before this version); Claude (for the Laboratory 14–17 work: the test suite, defect fixes, and documentation drafts).

| Area | What AI wrote or substantially helped with | Where it is covered by a test written from the requirement |
|------|--------------------------------------------|----------------------------------------------------------|
| Authentication, sessions, bcrypt, CSRF boilerplate | First versions of `routes/auth.js`, `middleware/csrf.js` | `tests/routes.test.js` — authentication, CSRF, roles |
| UI/UX CSS and JS | `public/css/styles.css`, booking modal script | TC-25, TC-27, TC-28 (manual) |
| Booking validation and double-booking logic | `routes/index.js` | `tests/validation.test.js`, "POST /book-action" tests |
| Git workflow help, README structure | — | — |
| Laboratory 14–17: tests, fixes, docs | Test suite, `lib/validation.js`, `app.js`/`server.js` split, documents | Run and reviewed by the group; mutation check in `docs/testing/mutation-check.md` |

The group is responsible for understanding and defending every line. Fill in your real AI-log entry numbers in `docs/testing/test-cases.md` (AI column).

## Licence

MIT. See [LICENSE](LICENSE).

`<choose one, e.g. MIT, or "For coursework use only">`
