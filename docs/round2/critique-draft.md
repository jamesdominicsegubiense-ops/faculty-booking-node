# Round 2 Critique Draft — CCS Consultation Booking System

- **Counterpart system:** CCS Consultation Booking System
- **Repository inspected:** https://github.com/daniellarushelorante/ccs-consultation/tree/test/automated-suite
- **Branch inspected:** `test/automated-suite` (shallow inspection on 2026-12-28)
- **Reviewers:** James Dominic Segubiense, Charlotte Montion, EJ Alberto
- **Tone & scope:** Technical findings directed strictly at the system and codebase — zero personal, mocking, or gendered remarks.
- **Note on live URL:** No public deployed URL was listed in the counterpart repository's `README.md`, so all findings below were verified via direct static inspection of the `test/automated-suite` source tree.

---

## Round 1 Critique Re-check

Because the counterpart group's `docs/testing/defect-log.md`, `docs/testing/test-cases.md`, and `docs/testing/triage.md` files on `test/automated-suite` are currently empty, the re-check below evaluates standard Week 11–16 security, reliability, and portability controls in their repository:

| Round 1 Item / Control | Status | Evidence |
| --- | --- | --- |
| Parameterised SQL queries (SQL injection prevention) | Fixed / Present | All queries inspected in `routes/auth.js`, `routes/student.js`, `routes/faculty.js`, and `routes/admin.js` use `?` placeholders via `better-sqlite3`. |
| Password hashing | Fixed / Present | Uses `bcryptjs` (`bcrypt.hashSync(..., 10)` and `bcrypt.compareSync`) in `db.js:110,127-128`, `routes/auth.js:36,84`, and `routes/admin.js:154,195`. |
| Role-based access control & ownership checks | Fixed / Present | `requireRole('student' \| 'faculty' \| 'admin')` guards each router (`routes/student.js:9`, `routes/faculty.js:8`, `routes/admin.js:9`); student cancel filters by `AND student_id = ?` (`routes/student.js:101`) and faculty decision filters by `AND faculty_id = ?` (`routes/faculty.js:78`). |
| Persistent session store & session regeneration | Fixed / Present | `app.js:27-68` implements a custom `SQLiteStore` for non-test environments; `routes/auth.js:40` calls `req.session.regenerate` on login. |
| POST-only logout | Fixed / Present | Only `router.post('/logout', ...)` is defined in `routes/auth.js:97` (no `GET /logout`). However, see **R2-03** regarding the wrong cookie name passed to `clearCookie`. |
| CSV export formula injection & UTF-8 BOM | Fixed / Present | `routes/admin.js:285-298` neutralises cells starting with `= + - @ \t \r` with a leading `'` and prepends a UTF-8 BOM (`\uFEFF`). |
| Double-booking prevention | Fixed / Present | `db.js:82-84` defines partial unique index `idx_active_slot` on `(faculty_id, appt_date, slot_time) WHERE status IN ('pending', 'approved')`. |
| Unescaped EJS output (`<%-`) | Fixed / Present | `<%-` is only used for `include(...)` partials and static HTML attribute literals (`aria-current="page"`, `hidden`) — no user-controlled values are emitted unescaped. |
| CSRF protection on state-changing POST routes | **Not fixed** | No CSRF middleware or hidden `_csrf` field exists anywhere in `app.js`, `routes/`, or `views/`. See **R2-01**. |
| Session secret fail-closed in production | **Not fixed** | `app.js:80` falls back to `'dev-only-secret-change-me'` with no production check. See **R2-02**. |
| Testing & defect documentation populated | **Not fixed** | `docs/testing/defect-log.md`, `docs/testing/test-cases.md`, and `docs/testing/triage.md` exist as 0-byte empty files on `test/automated-suite`. See **R2-08**. |

---

## Findings

### R2-01 — Missing CSRF protection on every state-changing POST route
- **Finding:** `R2-01` — No CSRF token generation or validation exists anywhere in the application (`app.js`, `routes/auth.js`, `routes/student.js`, `routes/faculty.js`, `routes/admin.js`, `views/`).
- **Steps:**
  1. Log in as a student (`2026-0001` / `student123`) in a browser session so the `sid` cookie is active.
  2. Save a local HTML file containing a `<form method="POST" action="http://<host>/student/appointments/1/cancel">` (or `/admin/students/1/delete` when targeting an admin, or `/faculty/requests/1/approve` when targeting faculty) with no CSRF token input.
  3. Open the local HTML file in the same browser and submit the form.
- **Result:** The request executes with the victim's `sid` cookie and modifies state (or completes login CSRF on `POST /login`) without any token check. Searching `app.js`, `routes/*.js`, and `views/**/*.ejs` for `csrf` or `_csrf` returns zero matches.
- **Violates:** OWASP Top 10 A01:2021 (Broken Access Control / CSRF); Week 12 security checklist item 3 (CSRF protection on every state-changing POST).
- **Severity:** Critical
- **Recommend:** Add CSRF middleware that generates a per-session random token (`crypto.randomBytes(32).toString('hex')`), exposes it as `res.locals.csrfToken`, embeds `<input type="hidden" name="_csrf" value="<%= csrfToken %>">` in every POST form (and sends `X-CSRF-Token` on `fetch()` calls such as `/student/book` and `/student/notify/:id`), and rejects any POST/PUT/DELETE without a matching token using HTTP `403`.

---

### R2-02 — Hardcoded fallback `SESSION_SECRET` with no production guard
- **Finding:** `R2-02` — `app.js:80` configures `express-session` with `secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me'` and never checks whether `SESSION_SECRET` is missing in production.
- **Steps:**
  1. Inspect `app.js` lines 74–88.
  2. Start the server with `NODE_ENV=production` and `SESSION_SECRET` unset in the environment.
- **Result:** The application starts normally and signs every session cookie using the publicly visible literal `'dev-only-secret-change-me'` from GitHub (also flagged in their own `docs/deployment/audit.txt:11`). Any party who reads the repository can forge session cookie signatures if the host environment variable is misconfigured.
- **Violates:** OWASP Top 10 A02:2021 / A05:2021 (Cryptographic Failures / Security Misconfiguration); Week 16 portability & secret-management checklist.
- **Severity:** Major
- **Recommend:** Fail closed at startup when `process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET` (throw an error before `app.listen`), and keep a random 96-character hex secret strictly in the hosting provider's environment variables.

---

### R2-03 — Logout clears the wrong cookie name (`connect.sid` instead of `sid`)
- **Finding:** `R2-03` — Session configuration in `app.js:79` sets the cookie name to `'sid'`, but the logout handler in `routes/auth.js:99` calls `res.clearCookie('connect.sid')`.
- **Steps:**
  1. Inspect `app.js:79` (`name: 'sid'`).
  2. Inspect `routes/auth.js:97-101` (`res.clearCookie('connect.sid')`).
  3. Log in, observe the `sid` cookie in DevTools → Application → Cookies, click Logout (`POST /logout`), and inspect the response `Set-Cookie` header.
- **Result:** The server destroys the session record in SQLite, but instructs the browser to clear `connect.sid` instead of `sid`. The stale `sid` cookie remains stored in the client browser until expiry.
- **Violates:** OWASP Session Management Cheat Sheet (client-side cookie cleanup on logout); Week 12 authentication hygiene.
- **Severity:** Minor
- **Recommend:** Change `res.clearCookie('connect.sid')` in `routes/auth.js:99` to `res.clearCookie('sid', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })` so the cleared cookie name and attributes exactly match `app.js:79-87`.

---

### R2-04 — No rate limiting on login or registration endpoints
- **Finding:** `R2-04` — Neither `POST /login` nor `POST /register` in `routes/auth.js:19-95` enforces throttling, lockout, or delay after repeated failed attempts.
- **Steps:**
  1. Inspect `package.json` (no `express-rate-limit` or equivalent dependency) and `routes/auth.js:19-95`.
  2. Send 50 consecutive `POST /login` requests with `{ role: 'student', identifier: '2026-0001', password: 'wrong' }`.
- **Result:** Every request receives HTTP `401` with no delay, temporary block, or HTTP `429 Too Many Requests` response, enabling automated password guessing against predictable student IDs (`2026-0001`, `FAC-001`, `ADMIN`).
- **Violates:** OWASP Top 10 A07:2021 (Identification and Authentication Failures — brute-force protection).
- **Severity:** Major
- **Recommend:** Add `express-rate-limit` on `POST /login` (for example, 10 attempts per 15-minute window per IP + identifier, returning `429`) and a reasonable rate limit on `POST /register` to curb automated account creation.

---

### R2-05 — Default demo accounts and admin password (`admin123`) seeded unconditionally at startup
- **Finding:** `R2-05` — `db.js:104-169` executes both `seed()` and `ensureAdmin()` unconditionally whenever the module is imported, inserting `ADMIN` / `admin123`, `FAC-001` / `faculty123`, and `2026-0001` / `student123` even when `NODE_ENV=production`.
- **Steps:**
  1. Inspect `db.js` lines 104–111 and 167–172.
  2. Start the server in production (`NODE_ENV=production`) against an empty database.
- **Result:** The application automatically creates an administrator account with the publicly documented password `admin123` and demo student/faculty accounts with weak passwords (`student123`, `faculty123`), exposing full admin access to anyone reading the public `README.md`.
- **Violates:** OWASP Top 10 A07:2021 (Default Credentials / Identification and Authentication Failures); Week 16 deployment rule (never load demo seed data into production).
- **Severity:** Major
- **Recommend:** Gate `seed()` behind `process.env.NODE_ENV !== 'production'` (or a separate CLI seed script), and require initial admin credentials from environment variables (`INITIAL_ADMIN_PASSWORD`) rather than hardcoding `'admin123'` in `db.js`.

---

### R2-06 — `outline: none` suppresses native keyboard focus outlines on form inputs
- **Finding:** `R2-06` — `public/css/style.css:88` declares `input:focus, select:focus, textarea:focus { outline: none; border-color: var(--board); box-shadow: 0 0 0 3px var(--mark); }`.
- **Steps:**
  1. Inspect `public/css/style.css:88`.
  2. Enable Windows High Contrast / Forced Colors mode in Chrome or Edge, then press `Tab` through `/login` or `/register`.
- **Result:** In standard colour mode the `box-shadow` provides a visible ring, which helps typical users. However, Forced Colors / High Contrast modes strip `box-shadow` while honouring `outline`, so setting `outline: none` hides the keyboard focus indicator for users relying on high-contrast accessibility modes.
- **Violates:** WCAG 2.1 SC 2.4.7 (Focus Visible); Week 13 accessibility check (do not set `outline: none` without a native `outline` fallback).
- **Severity:** Minor
- **Recommend:** Keep a native `outline` fallback (e.g., `outline: 2px solid transparent; outline-offset: 2px;` alongside the `box-shadow`, or use `outline: 3px solid var(--mark)` directly like `:focus-visible` on line 42).

---

### R2-07 — `today()` and status housekeeping rely on server-local timezone instead of `Asia/Manila`
- **Finding:** `R2-07` — `utils/dates.js:23-25` computes `today()` using `new Date()` in the server's local timezone, and `middleware/auth.js:32-38` runs `UPDATE appointments SET status = 'completed'/'expired' WHERE appt_date < ?` using that value.
- **Steps:**
  1. Inspect `utils/dates.js:9-25` and `middleware/auth.js:31-38`.
  2. Run the server on a UTC cloud host (e.g. Render) between 00:00 and 08:00 Philippine time (`UTC+8`).
- **Result:** Between midnight and 08:00 PHT, `today()` returns yesterday's date in UTC. Appointments from the previous Philippine day remain un-expired/un-completed for 8 extra hours, and booking window limits (`maxDate = addDays(today(), 28)`) shift by one day.
- **Violates:** Functional correctness for Philippine campus time (`Asia/Manila`); data consistency between UI date labels and server validation.
- **Severity:** Minor
- **Recommend:** Format `today()` explicitly in the `Asia/Manila` timezone (e.g., `new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date())`) and use the same helper for `nowHM()` and `housekeeping`.

---

### R2-08 — Repository hygiene: committed `.zip` archive and empty QA documentation files
- **Finding:** `R2-08` — The root of branch `test/automated-suite` contains a committed archive (`ccs-consultation 2.zip`), and three required testing docs (`docs/testing/defect-log.md`, `docs/testing/test-cases.md`, `docs/testing/triage.md`) are 0-byte empty files.
- **Steps:**
  1. Open the repository tree at `https://github.com/daniellarushelorante/ccs-consultation/tree/test/automated-suite`.
  2. Inspect `ccs-consultation 2.zip` and open `docs/testing/defect-log.md`, `docs/testing/test-cases.md`, and `docs/testing/triage.md`.
- **Result:** The ZIP snapshot duplicates source code inside Git history (bloating clones and risking stale copies), and the QA log files contain no documented test cases, triage decisions, or defect records on this branch.
- **Violates:** Week 14/15 repository hygiene and traceability deliverables.
- **Severity:** Trivial
- **Recommend:** Remove `ccs-consultation 2.zip` from the repository (add `*.zip` to `.gitignore`) and commit the populated `test-cases.md`, `triage.md`, and `defect-log.md` files before the Week 18 rematch.

---

## Summary of Findings

| Severity | Count | IDs |
| --- | --- | --- |
| Critical | 1 | R2-01 |
| Major | 3 | R2-02, R2-04, R2-05 |
| Minor | 3 | R2-03, R2-06, R2-07 |
| Trivial | 1 | R2-08 |

## Attack checklist status
- [x] Inspected numeric IDs & ownership SQL filters across all student, faculty, and admin routes (properly scoped)
- [x] Checked CSRF token presence across all forms & `fetch()` endpoints (**failed — R2-01**)
- [x] Checked input length boundaries on login, register, booking topic, and admin forms (validated)
- [x] Checked `<%-` unescaped EJS usage across all views (only partials/static attributes; safe)
- [x] Checked SQL parameterisation across all routes against `' OR 1=1 --` (all parameterised; safe)
- [x] Checked role guards on all `/admin/*` and `/faculty/*` routes (all protected by `requireRole`)
- [x] Checked `/logout` method and cookie clearing (POST-only, wrong cookie name — **R2-03**)
- [x] Checked CSS focus outline handling in `public/css/style.css` (`outline: none` on inputs — **R2-06**)
