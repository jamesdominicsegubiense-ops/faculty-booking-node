# Defect log — Faculink

> Found by: James Dominic Segubiense (scripted test run + manual testing + code inspection on 2026-12-20 against the original repo commit `16c76fb`, manual browser testing on 2026-12-26, and Round 2 UAT on 2026-12-28). Assigned to: Charlotte Montion. Retested by: EJ Alberto. Evidence = `docs/evidence/DEF-nnn.png` plus the transcript in `docs/evidence/` where one exists.

| ID | Title | Severity | Priority | Status | Assigned |
| --- | --- | --- | --- | --- | --- |
| DEF-021 | Faculty dashboard defaults to `All` tab instead of `Pending` and submits Approve/Decline without confirmation | Minor | P3 | Deferred (UAT enhancement; post-freeze; listed in Known Issues) | Charlotte Montion |
| DEF-020 | Booking modal date picker allows mismatched weekdays without inline helper text | Minor | P3 | Deferred (UAT enhancement; post-freeze; listed in Known Issues) | Charlotte Montion |
| DEF-019 | Booking modal stays open and clears fields after submit with no booking ID or link to My Bookings | Minor | P3 | Deferred (UAT enhancement; post-freeze; listed in Known Issues) | Charlotte Montion |
| DEF-018 | Booking modal sends `FormData` without `X-CSRF-Token`, causing 403 on `/book-action` | Major | P1 | Fixed (commit `d953d33`, PR #9) | Charlotte Montion |
| DEF-017 | public/js/app.js duplicates the booking script that is inlined in views/index.ejs | Trivial | P4 | Deferred (cosmetic; no user impact) | Charlotte Motion |
| DEF-016 | Temporary password for new faculty is Math.random and shown in a text box | Minor | P3 | Deferred (admin shares it out of band; needs a force-change-password flow; Known issues) | Charlotte Motion |
| DEF-015 | No rate limit on login attempts | Major | P2 | Deferred (time; mitigated by bcrypt cost and 8-character minimum; listed in Known issues) | Charlotte Motion |
| DEF-014 | "Today" is computed in UTC, not Philippine time | Minor | P3 | Deferred (rarely hit; fix = compute today with the Asia/Manila time zone; listed in README Known issues) | Charlotte Motion |
| DEF-013 | TESTING.md claims "All functional tests passed" with no evidence | Major | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-012 | App cannot be tested or deployed as shipped | Major | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-011 | Server error text shown to the user | Major | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-010 | Focus outline removed on all inputs and the filter bar | Major | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-009 | CSV export: spreadsheet formula injection | Major | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-008 | CSV export: names with ñ are garbled in Excel | Minor | P3 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-007 | CSRF failure returns raw JSON to a normal form | Minor | P3 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-006 | Registration accepts a full name of only spaces | Minor | P3 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-005 | A booking purpose of 1 character is accepted | Minor | P3 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-004 | Logout is a GET link | Minor | P2 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-003 | Login and registration forms have no CSRF protection | Major | P1 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-002 | Opening /admin/dashboard crashes the whole server | Critical | P1 | Fixed (commit: add hash) | Charlotte Motion |
| DEF-001 | Seed accounts cannot log in: stored hash does not match the documented password | Critical | P1 | Fixed (commit: add hash) | Charlotte Motion |

## DEF-001
- **Title** Seed accounts cannot log in: stored hash does not match the documented password
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-05
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Log in as admin@university.edu / password123 (README/seed)
- **ACTUAL** Login page shows "Invalid email or password."; `bcrypt.compareSync('password123', hash)` = false for the seed hash
- **EXPECTED** Seed accounts log in with the documented password
- **Where** db/schema.sql seed row (original database.sql)
- **Severity** Critical (Unusable: no admin or faculty account exists, so 2 of 3 roles cannot be demonstrated)
- **Priority** P1 (Blocks the showcase)
- **Traces to** FR-01, FR-06, TC-05
- **Assigned** Charlotte Motion
- **Fix** Regenerated the hash with bcryptjs (10 rounds); moved seed to db/seed.sql
- **Evidence** docs/evidence/DEF-001.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-002
- **Title** Opening /admin/dashboard crashes the whole server
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-21
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Log in as admin → open /admin/dashboard
- **ACTUAL** Server process exits: `ER_NO_SUCH_TABLE: activity_logs` (table missing from the schema); the async route has no try/catch, so Node terminates on the unhandled rejection. Every user is disconnected.
- **EXPECTED** Dashboard renders; server stays up
- **Where** routes/admin.js:~39 (query on activity_logs); schema
- **Severity** Critical (Data/availability: one click takes the site down)
- **Priority** P1 (Blocks the showcase)
- **Traces to** FR-06, NFR-03, TC-21
- **Assigned** Charlotte Motion
- **Fix** Added `activity_logs` to db/schema.sql; `express-async-errors` routes any rejected promise to the 500 page instead of crashing
- **Evidence** docs/evidence/DEF-002.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-003
- **Title** Login and registration forms have no CSRF protection
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-17
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** 1. POST /login without a _csrf field (curl)
- **ACTUAL** 302 to / — login succeeded without a token (README and TESTING.md claim CSRF on all POST forms)
- **EXPECTED** 403
- **Where** app.js (auth router mounted without verifyCsrf)
- **Severity** Major (Login CSRF: a third-party page can sign a victim into the attacker's account)
- **Priority** P1 (Security claim in README is false; panel will test it)
- **Traces to** NFR-01, TC-17
- **Assigned** Charlotte Motion
- **Fix** verifyCsrf now runs for every POST in the app (app.use(verifyCsrf) before all routers)
- **Evidence** docs/evidence/DEF-003.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-004
- **Title** Logout is a GET link
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-26
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Open /logout in the address bar (or via an <img> tag on any page)
- **ACTUAL** 302 to /login; session destroyed
- **EXPECTED** 404 for GET; logout only by a POST with a CSRF token
- **Where** views/partials/header.ejs:24, routes/auth.js
- **Severity** Minor (Any page can log users out)
- **Priority** P2 (Cheap and expected in the Round 2 attack list)
- **Traces to** NFR-01, TC-26
- **Assigned** Charlotte Motion
- **Fix** Logout is now a POST form button; GET /logout returns 404
- **Evidence** docs/evidence/DEF-004.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-005
- **Title** A booking purpose of 1 character is accepted
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-09
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** POST /book-action with purpose = a
- **ACTUAL** 200 {"ok":true} — booking created
- **EXPECTED** 422 "Purpose must be 5–150 characters."
- **Where** routes/index.js (only max length checked)
- **Severity** Minor (Meaningless requests reach faculty)
- **Priority** P3 (Boundary case fails)
- **Traces to** FR-03, FR-07, TC-09
- **Assigned** Charlotte Motion
- **Fix** lib/validation.js validateBooking; unit tests for 4/5/150/151
- **Evidence** docs/evidence/DEF-005.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-006
- **Title** Registration accepts a full name of only spaces
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-02
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Register with full name = 5 spaces
- **ACTUAL** 302 — account created with a blank name
- **EXPECTED** 422 with a message; field kept
- **Where** routes/auth.js (no trim / min length)
- **Severity** Minor (Blank names in user lists and reports)
- **Priority** P3 (Negative case fails)
- **Traces to** FR-01, FR-07, TC-02
- **Assigned** Charlotte Motion
- **Fix** validateRegistration trims and requires 2–100 characters; e-mail lower-cased
- **Evidence** docs/evidence/DEF-006.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-007
- **Title** CSRF failure returns raw JSON to a normal form
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-17
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** POST a form without _csrf
- **ACTUAL** `{"ok":false,"message":"Session expired...(Ctrl+F5)..."}` with status 419 shown as text
- **EXPECTED** 403 page; JSON only for /book-action
- **Where** middleware/csrf.js
- **Severity** Minor (Confusing to users; TESTING.md says 419)
- **Priority** P3 (Usability)
- **Traces to** NFR-02, NFR-03, TC-17
- **Assigned** Charlotte Motion
- **Fix** 403 + the normal Forbidden page (JSON for the booking fetch call)
- **Evidence** docs/evidence/DEF-007.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-008
- **Title** CSV export: names with ñ are garbled in Excel
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-23
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Export CSV; open in Excel
- **ACTUAL** Peñalosa → PeÃ±alosa (no BOM)
- **EXPECTED** ñ displays correctly
- **Where** routes/admin.js export
- **Severity** Minor (Wrong names in an official report)
- **Priority** P3 (Matches triage H-08)
- **Traces to** FR-06, TC-23
- **Assigned** Charlotte Motion
- **Fix** Output starts with a UTF-8 BOM
- **Evidence** docs/evidence/DEF-008.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-009
- **Title** CSV export: spreadsheet formula injection
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-23
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Create a faculty named =HYPERLINK("http://evil","x"); export; open in Excel
- **ACTUAL** The cell is evaluated as a formula
- **EXPECTED** Cell shown as text
- **Where** routes/admin.js escapeCsv
- **Severity** Major (Admin opens a file that runs an attacker's formula)
- **Priority** P2 (OWASP CSV injection)
- **Traces to** NFR-01, TC-23
- **Assigned** Charlotte Motion
- **Fix** csvCell prefixes ' to cells starting with = + - @; unit tests
- **Evidence** docs/evidence/DEF-009.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-010
- **Title** Focus outline removed on all inputs and the filter bar
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-27
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Tab through any form
- **ACTUAL** `outline: none` (styles.css:271) and `outline:none; box-shadow:none` (line 1685): no focus ring at all in the filter bar
- **EXPECTED** Visible focus on every control
- **Where** public/css/styles.css:271, 1685
- **Severity** Major (Keyboard users cannot see where they are; −5 deduction in the rubric)
- **Priority** P2 (Accessibility category)
- **Traces to** NFR-02, TC-27
- **Assigned** Charlotte Motion
- **Fix** Replaced with a 2 px solid outline
- **Evidence** docs/evidence/DEF-010.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-011
- **Title** Server error text shown to the user
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-11
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Cause a database error during booking
- **ACTUAL** Message "Database Error: " + err.message is sent to the browser (can reveal SQL and table names)
- **EXPECTED** Generic "Something went wrong"; details only in the server log
- **Where** routes/index.js:145; views/index.ejs ("Check your VS Code terminal")
- **Severity** Major (Information disclosure)
- **Priority** P2 (Checklist item e)
- **Traces to** NFR-03, TC-11
- **Assigned** Charlotte Motion
- **Fix** Generic messages; real error logged server-side
- **Evidence** docs/evidence/DEF-011.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-012
- **Title** App cannot be tested or deployed as shipped
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** —
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Try `npm test` / deploy
- **ACTUAL** app.listen inside server.js with the app (no export); no /health; no test script; no engines; fallback session secret in code; in-memory sessions
- **EXPECTED** app exported, server.js listens on process.env.PORT; /health; MySQL session store; SESSION_SECRET required in production
- **Where** server.js, package.json
- **Severity** Major (Lab 15/16 requirements; users logged out on every deploy)
- **Priority** P2 (Portability rubric)
- **Traces to** NFR-03, —
- **Assigned** Charlotte Motion
- **Fix** Split app.js/server.js; /health; express-mysql-session + sessions table; engines >=20; .env.example
- **Evidence** docs/evidence/DEF-012.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-013
- **Title** TESTING.md claims "All functional tests passed" with no evidence
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** —
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Read TESTING.md; look for test cases, results, evidence
- **ACTUAL** 14 one-line rows with ticks, no steps, data, actual results or evidence; two claims were false (CSRF 419 behaviour; "all pass" while DEF-001/002 existed)
- **EXPECTED** Test cases per the Lab 14 template, executed with evidence
- **Where** TESTING.md
- **Severity** Major (Misleading QA record)
- **Priority** P2 (15 traced cases are 8 rubric points)
- **Traces to** —, —
- **Assigned** Charlotte Motion
- **Fix** Replaced by docs/testing/ (28 cases, 56 automated tests)
- **Evidence** docs/evidence/DEF-013.png (add screenshot)
- **Status** Fixed
- **Retest** 2026-12-20, Pass (retest) — see TC result and the automated test that now guards it, EJ Alberto

## DEF-014
- **Title** "Today" is computed in UTC, not Philippine time
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-13
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Between 00:00 and 08:00 Philippine time, book for today's date
- **ACTUAL** Rejected as "past" (the server's date is still yesterday in UTC)
- **EXPECTED** Today's local date accepted
- **Where** lib/validation.js default `today`; routes/faculty.js add-slot
- **Severity** Minor (Workaround: pick tomorrow)
- **Priority** P3 (Found by code inspection, not yet run in a browser)
- **Traces to** FR-03, TC-13
- **Assigned** Charlotte Motion
- **Fix** —
- **Evidence** docs/evidence/DEF-014.png (add screenshot)
- **Status** Deferred (rarely hit; fix = compute today with the Asia/Manila time zone; listed in README Known issues)
- **Retest** 2026-12-20, not retested, EJ Alberto

## DEF-015
- **Title** No rate limit on login attempts
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** —
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Send 100 wrong passwords
- **ACTUAL** All answered with 401; no lockout or delay
- **EXPECTED** Throttling after repeated failures
- **Where** routes/auth.js
- **Severity** Major (Password guessing)
- **Priority** P2 (Found by code inspection; needs a package (express-rate-limit) and a retest)
- **Traces to** NFR-01, —
- **Assigned** Charlotte Motion
- **Fix** —
- **Evidence** docs/evidence/DEF-015.png (add screenshot)
- **Status** Deferred (time; mitigated by bcrypt cost and 8-character minimum; listed in Known issues)
- **Retest** 2026-12-20, not retested, EJ Alberto

## DEF-016
- **Title** Temporary password for new faculty is Math.random and shown in a text box
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** TC-22
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Open the Create faculty form
- **ACTUAL** Value like `k3j9d0a1` pre-filled in a visible text field
- **EXPECTED** Cryptographically random, one-time, forced change
- **Where** views/admin-dashboard.ejs:72
- **Severity** Minor (Predictable temporary password)
- **Priority** P3 (Found by code inspection)
- **Traces to** FR-06, TC-22
- **Assigned** Charlotte Motion
- **Fix** —
- **Evidence** docs/evidence/DEF-016.png (add screenshot)
- **Status** Deferred (admin shares it out of band; needs a force-change-password flow; Known issues)
- **Retest** 2026-12-20, not retested, EJ Alberto

## DEF-017
- **Title** public/js/app.js duplicates the booking script that is inlined in views/index.ejs
- **Found by** James Dominic Segubiense, 2026-12-20 — **Test case** —
- **Build** original repo state, commit 16c76fb, local dev (Node 22, MariaDB 10.11)
- **Steps to reproduce** Compare the two submitBooking functions
- **ACTUAL** Two copies; only one can run, the other is dead code
- **EXPECTED** One copy
- **Where** public/js/app.js, views/index.ejs
- **Severity** Trivial (Maintenance)
- **Priority** P4 (Checklist item g)
- **Traces to** —, —
- **Assigned** Charlotte Motion
- **Fix** —
- **Evidence** docs/evidence/DEF-017.png (add screenshot)
- **Status** Deferred (cosmetic; no user impact)
- **Retest** 2026-12-20, not retested, EJ Alberto

## DEF-018
- **Title** Booking modal sends `FormData` without `X-CSRF-Token`, causing 403 on `/book-action`
- **Found by** James Dominic Segubiense, 2026-12-26 — **Test case** TC-27
- **Build** local dev (Node.js/Express, MySQL `faculty_booking_db`, Chrome)
- **Steps to reproduce** 1. Log in as student 2. Open `/` and click Book consultation 3. Select a slot, confirm date, enter purpose, and submit
- **ACTUAL** `POST /book-action` returned status `403 (Forbidden)` with message `"Security token missing or expired. Refresh the page and try again."` because `FormData` sends `multipart/form-data`, which `express.urlencoded()` does not parse
- **EXPECTED** `POST /book-action` parses `_csrf` and creates the booking with status `200`
- **Where** `public/js/app.js` (`window.submitBooking`) and `views/index.ejs` inline booking script
- **Severity** Major (Students cannot submit bookings from the modal)
- **Priority** P1 (Blocks core booking flow and TC-27)
- **Traces to** FR-03, NFR-01, TC-11, TC-27
- **Assigned** Charlotte Montion
- **Fix** Updated `public/js/app.js` to send `URLSearchParams(formData)` with `Content-Type: application/x-www-form-urlencoded` and the `X-CSRF-Token` header, and updated `views/index.ejs` to send `URLSearchParams` carrying `_csrf` (PR #9, commit `d953d33`)
- **Evidence** docs/evidence/TC-27-keyboard.png
- **Status** Fixed (`d953d33`)
- **Retest** 2026-12-26, Pass (retest) — booking submits cleanly in browser, EJ Alberto

## DEF-019
- **Title** Booking modal stays open and clears fields after submit with no booking ID or link to My Bookings
- **Found by** Round 2 UAT (P1, silent observers: James Dominic Segubiense, Charlotte Montion, EJ Alberto), 2026-12-28 — **UAT** `docs/round2/uat.md`
- **Build** Live Render deployment (`https://faculty-booking-node.onrender.com/`, commit `1b7238a`)
- **Steps to reproduce** 1. Log in as a student 2. Open `/` and click **Book consultation** 3. Select a slot, enter a purpose, and click **Submit request**
- **ACTUAL** The modal stays open, clears `purpose` and `notes`, and shows `"Request submitted! Wait for faculty to review."` without displaying `booking_id` or a link to `/my-bookings`, causing first-time users to hesitate wondering if the request saved or reset
- **EXPECTED** Clear confirmation state showing the booking reference ID and a direct **View My Bookings** link/button (or auto-close with flash banner)
- **Where** `views/index.ejs:291-299` (`public/js/app.js:112-118`)
- **Severity** Minor (Workaround: press `Esc` or Cancel and open **My Bookings** manually)
- **Priority** P3 (Deferred post-freeze enhancement; task still completed unaided)
- **Traces to** FR-03, NFR-02
- **Assigned** Charlotte Montion
- **Fix** Deferred past final-week code freeze; planned for next release
- **Evidence** `docs/round2/uat.md` (Session 1, timestamp `1:18`)
- **Status** Deferred (listed in README Known Issues)
- **Retest** Not yet retested (deferred)

## DEF-020
- **Title** Booking modal date picker allows mismatched weekdays without inline helper text
- **Found by** Round 2 UAT (P1, silent observers: James Dominic Segubiense, Charlotte Montion, EJ Alberto), 2026-12-28 — **UAT** `docs/round2/uat.md`
- **Build** Live Render deployment (`https://faculty-booking-node.onrender.com/`, commit `1b7238a`)
- **Steps to reproduce** 1. Log in as a student 2. Open `/` and open the booking modal 3. Select a recurring weekday slot 4. Inspect **2. Confirm the date** (`#bookingDate`)
- **ACTUAL** The `<input type="date">` pre-fills a matching date but lets users change it to any weekday with no explanatory hint; choosing another weekday fails on submit with HTTP 422
- **EXPECTED** Short helper text explaining that the date must match the selected slot's weekday (or limiting choices to valid occurrences)
- **Where** `views/index.ejs:124-130`
- **Severity** Minor (Workaround: keep the pre-filled date or select another date on the same weekday)
- **Priority** P3 (Deferred post-freeze enhancement; task still completed unaided)
- **Traces to** FR-03, NFR-02
- **Assigned** Charlotte Montion
- **Fix** Deferred past final-week code freeze; planned for next release
- **Evidence** `docs/round2/uat.md` (Session 1, timestamp `0:55`)
- **Status** Deferred (listed in README Known Issues)
- **Retest** Not yet retested (deferred)

## DEF-021
- **Title** Faculty dashboard defaults to `All` tab instead of `Pending` and submits Approve/Decline without confirmation
- **Found by** Round 2 UAT (P2, silent observers: James Dominic Segubiense, Charlotte Montion, EJ Alberto), 2026-12-28 — **UAT** `docs/round2/uat.md`
- **Build** Live Render deployment (`https://faculty-booking-node.onrender.com/`, commit `1b7238a`)
- **Steps to reproduce** 1. Log in as faculty 2. Open `/faculty/dashboard` 3. Click **Approve** or **Decline** on a `Pending` request
- **ACTUAL** The dashboard opens with the `All` tab selected (mixing completed/declined history with pending items), and **Approve** / **Decline** submit immediately without confirmation (unlike **Mark as done**, which calls `confirm()`)
- **EXPECTED** Default to the `Pending` tab (or display pending items first) and show a lightweight confirmation prompt before approving or declining
- **Where** `views/faculty-dashboard.ejs:26-30,80-91`
- **Severity** Minor (Workaround: select the **Pending** tab first and review the student name before clicking)
- **Priority** P3 (Deferred post-freeze enhancement; task still completed unaided)
- **Traces to** FR-05, NFR-02
- **Assigned** Charlotte Montion
- **Fix** Deferred past final-week code freeze; planned for next release
- **Evidence** `docs/round2/uat.md` (Session 2, timestamps `0:19`, `0:36`)
- **Status** Deferred (listed in README Known Issues)
- **Retest** Not yet retested (deferred)

## Summary
Critical 2 (both fixed) · Major 8 (7 fixed, 1 deferred) · Minor 10 (5 fixed, 5 deferred — includes Round 2 UAT items DEF-019, DEF-020, DEF-021) · Trivial 1 (deferred). **Every Critical and P1 defect is fixed and retested.**