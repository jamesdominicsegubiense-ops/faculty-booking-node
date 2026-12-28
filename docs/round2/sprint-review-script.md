# Sprint Review Script (15 Minutes) — Faculink

**System:** Faculink — Faculty Consultation Booking System  
**Live URL:** https://faculty-booking-node.onrender.com/  
**Team:** James Dominic Segubiense (Lead Dev) · Charlotte Montion (Frontend/UI) · EJ Alberto (QA/Docs)  
**Pre-flight tabs to keep open:**
1. Live Render site (`https://faculty-booking-node.onrender.com/`) logged in as admin on a second tab (warm it up 2 minutes before presenting to avoid free-tier cold start).
2. Repository open at `docs/round2/critique-to-change.md` and `docs/testing/defect-log.md`.
3. Terminal ready with `npm test` (56 tests green) and local fallback (`npm start` with `db/seed.sql`).
4. AI-use disclosure table (`README.md#ai-use-disclosure`) and `docs/testing/mutation-check.md`.

---

## 0:00 – 3:00 (3 min) · What was planned for Weeks 11–17, and what was delivered
**Speaker:** James Dominic Segubiense

> "Good day everyone. We are the Faculink team — James Dominic Segubiense, Charlotte Montion, and EJ Alberto. Faculink is a Node.js, Express, EJS, and MySQL/MariaDB faculty consultation booking platform serving three roles: students, faculty, and administrators.
>
> For Weeks 11 through 17, our plan was to harden security and validation, build traceable manual and automated tests, fix every Critical and P1 defect, deploy to a public HTTPS host with a persistent session store, complete UAT, and close every Round 1 critique item with evidence.
>
> What we delivered on `main` (through PR #9 commit `d953d33`, PR #10, and PR #11):
> - Full RBAC and ownership enforcement across student, faculty, and admin routes.
> - Global CSRF protection on every POST route, including login, registration, logout, and the booking modal.
> - 28 traceable manual test cases in `docs/testing/test-cases.md` with transcripts and screenshots.
> - 56 passing automated Vitest/Supertest tests (`npm test`) covering validation boundaries, CSRF, SQLi, cross-account access, roles, CSV export, and 3 verified mutation checks.
> - Live deployment on Render at `https://faculty-booking-node.onrender.com/` backed by TLS-enabled managed MySQL (TiDB) and `express-mysql-session` persistent sessions."

---

## 3:00 – 6:00 (3 min) · What was not delivered, and why
**Speaker:** EJ Alberto

> "After code freeze we intentionally deferred four Round 1 items and three Minor UAT usability items rather than risking regressions on `main`:
> - **DEF-014 (Minor/P3)** — UTC date check: between 00:00 and 08:00 PHT the server still sees yesterday's UTC date. Workaround: pick the next day. Fix (`Asia/Manila` timezone helper) is scheduled next sprint.
> - **DEF-015 (Major/P2)** — No login rate limiting: deferred to avoid adding new rate-limiter middleware after freeze. Currently mitigated by `bcryptjs` cost-10 hashing and an 8-character password minimum.
> - **DEF-016 (Minor/P3)** — Predictable temporary faculty password (`Math.random()` in `views/admin-dashboard.ejs`): properly fixing it needs a forced-change-on-first-login flow. Admins currently share the temporary password privately out of band.
> - **DEF-017 (Trivial/P4)** — Duplicate `submitBooking` script between `public/js/app.js` and inline `views/index.ejs`: zero user impact, queued for cleanup next refactor.
> - **DEF-019, DEF-020, DEF-021 (Minor/P3)** — Three small UAT polish items (booking modal staying open after submit, weekday date helper note, faculty dashboard defaulting to `All` instead of `Pending`). Both UAT tasks still succeeded 100%, so these are documented in Known Issues instead of modifying frozen code."

---

## 6:00 – 10:00 (4 min) · The critique-to-change table, row by row
**Speaker:** James Dominic Segubiense (with `docs/round2/critique-to-change.md` on screen)

> "Walking through every single row of `docs/round2/critique-to-change.md`:
> - **C-01 (`DEF-001`, Critical/P1)** — Seed accounts couldn't log in due to invalid bcrypt hashes. Fixed in PR #9 (`d953d33`): regenerated hashes with `bcryptjs` (10 rounds) and moved demo data to `db/seed.sql`. Evidence: `TC-05` and two passing auth tests in `tests/routes.test.js`.
> - **C-02 (`DEF-002`, Critical/P1)** — `/admin/dashboard` crashed the Node process because `activity_logs` was missing and the async route had no error boundary. Fixed in PR #9 (`d953d33`): added `activity_logs` to `db/schema.sql` and enabled `express-async-errors` in `app.js`. Evidence: `TC-21` and `admin can open the dashboard (activity log table exists) and the report`.
> - **C-03 (`DEF-003` & `DEF-018`, Major/P1)** — Login/register lacked CSRF protection, and the booking modal sent `FormData` without a parsed CSRF token, causing 403s. Fixed in PR #9 (`d953d33`): global `verifyCsrf` in `app.js`, `URLSearchParams` + `X-CSRF-Token` in `public/js/app.js`, and `URLSearchParams` carrying `_csrf` in `views/index.ejs`. Evidence: `TC-17`, `TC-27`, and both 403 CSRF route tests passing.
> - **C-04 (`DEF-010`, Major/P2)** — `outline: none` hid keyboard focus. Fixed in PR #9 (`d953d33`): restored `2px solid var(--navy-700)` focus outlines in `public/css/styles.css` lines 271, 1686, and 2065. Evidence: `docs/evidence/TC-27-keyboard.png`.
> - **C-05 (`DEF-014`)** — Not changed: UTC midnight date check; deferred post-freeze, workaround documented in README Known Issues.
> - **C-06 (`DEF-015`)** — Not changed: no login rate limit; mitigated by bcrypt + 8-char minimum, listed in Known Issues.
> - **C-07 (`DEF-016`)** — Not changed: `Math.random()` temp password; shared out of band, forced-change planned, listed in Known Issues.
> - **C-08 (`DEF-017`)** — Not changed: duplicate booking script; zero user impact, listed in Known Issues."

---

## 10:00 – 12:00 (2 min) · UAT results
**Speaker:** Charlotte Montion

> "We ran two unaided UAT scenarios on the live Render deployment (`https://faculty-booking-node.onrender.com/`) with facilitators staying completely silent:
> - **P1 (third-year student, first use)** — Goal: book a thesis consultation and check its status. **Completed** in **1 min 48 s**.
> - **P2 (faculty member, first use)** — Goal: find a pending student request and approve it. **Completed** in **0 min 54 s**.
> - **Overall:** **2 / 2 (100%) completion rate**, median time **1 min 21 s**.
> - **Worst finding:** **DEF-019 (Minor/P3)** — after submitting a booking, the modal cleared the text inputs and stayed open with no booking ID or link to **My Bookings**, causing a 9-second hesitation while P1 wondered if the request actually saved.
> - **What changed:** Zero Critical or P1 defects surfaced, so under the final-week freeze rule we did **not** touch production code. All three findings (`DEF-019`, `DEF-020`, `DEF-021`) were logged in `docs/testing/defect-log.md` and disclosed in `README.md` Known Issues."

---

## 12:00 – 14:00 (2 min) · Known issues and top risk for the Week 18 rematch
**Speaker:** EJ Alberto

> "All seven open items are Minor/P3, Trivial/P4, or Major/P2 deferred issues listed honestly in `README.md#known-issues-deferred-defects`: `DEF-014`, `DEF-015`, `DEF-016`, `DEF-017`, `DEF-019`, `DEF-020`, and `DEF-021`.
>
> **Top risk we are watching for Week 18:**
> 1. **Security risk:** **DEF-015 (no login rate limiting)** — if the counterpart team runs automated brute-force requests during the rematch, our `/login` endpoint relies on bcrypt cost-10 slowness and strong passwords rather than returning `429`. That is our #1 item for the next release.
> 2. **Operational risk:** Free-tier Render cold starts on the venue network (approx. 30–50 seconds if idle). Mitigation: we warm up `/health` two minutes before the demo and keep our local `npm start` fallback ready."

---

## 14:00 – 15:00 (1 min) · One fix shown live on the deployed URL
**Speaker:** James Dominic Segubiense (share browser tab)

> "Finally, let's show **DEF-002** and **DEF-004** fixed live on `https://faculty-booking-node.onrender.com/`:
> 1. Switch to the logged-in admin tab and open **`/admin/dashboard`** — previously this single click crashed the entire Node.js server because `activity_logs` did not exist. Now the user table, chart, and recent activity feed load cleanly (`200 OK`) and the server stays online.
> 2. Open **`/logout`** directly in the address bar (`GET /logout`) — previously this logged users out via any `<img>` tag (`DEF-004`). Now it returns **`404 Not Found`**, and only the CSRF-protected **Logout** POST button ends the session.
>
> That concludes our 15-minute sprint review. We're ready for questions."
