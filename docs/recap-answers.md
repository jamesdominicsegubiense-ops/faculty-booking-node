# Recap answers — Faculink

## Laboratory 14 — Manual testing and defects
1. **Error / defect / failure.** An *error* is a human mistake: the developer wrote the seed hash for the wrong password. The *defect* is the wrong line left in the code (the hash in the seed file). The *failure* is what a user sees: "Invalid email or password" for the admin account.
2. **Four levels.** Unit: `validateBooking` rejects a 4-character purpose. Integration: POST `/book-action` plus the database creates a Pending row. System: a student books, faculty approves, the student sees Approved. Acceptance: a real student with a thesis question completes a booking unaided.
3. **Why cite a requirement?** So each case has a reason to exist, so we can see which requirements have no test, and so a failure can be judged against what was promised rather than opinion.
4. **Low severity, high priority.** The login page heading misspelled "Registar" — cosmetic (low severity) but if the panel's first screen shows it, it must be fixed before the showcase (high priority).
5. **Reproducible report.** Exact steps with exact data, the account and role used, the build and browser, the actual and expected results with status codes, and evidence (screenshot).
6. **Why AI code needs your tests.** The tool may produce logic that looks right and is wrong (our seed hash and the missing `activity_logs` table both looked fine). A test written from the requirement checks the promise, not the code the AI happened to write.

## Laboratory 15 — Automated tests and inspection
1. An integration test runs the real route, middleware, session and database together; a unit test checks one function alone, so it cannot catch a missing table, a missing CSRF token or a wrong status code.
2. So tests can load the app without opening a port (`require('./app')`), and `server.js` is the only file that calls `listen` — otherwise tests collide on a port or hang.
3. If tests turn CSRF off, they prove nothing about it. Reading the real `_csrf` token from the form tests the actual protection.
4. Break the code on purpose; if no test goes red, that behaviour was untested.
5. Coverage only shows which lines ran, not whether any assertion would notice a wrong result (`expect(true).toBe(true)` gives 100%).
6. Author, Reader, Inspector, Recorder, Moderator. Inspectors find defects only — nobody discusses or makes fixes in the session.

## Laboratory 16 — Deployment
1. The host picks the port at runtime; a hard-coded port makes the app unreachable ("No open ports detected").
2. `.env` holds the real values on your machine and is never committed; `.env.example` lists every variable name with secrets blank and is committed.
3. First change the password (rotate it) — anyone who cloned the repo has it. Deleting the file leaves it in git history; remove it with `git filter-repo` after rotating.
4. The in-memory store loses every session on each restart or deploy and cannot be shared between instances; the CSRF token lives in the session too, so forms would start returning 403.
5. A README is for developers (setup, env, routes, deploy); a user guide is for end users (by task, what to click). The README is organised by system parts; the guide by what a person wants to do.
6. The turnover note lets a stranger take over the running system — written for the next group/owner — answering "the site is down: what first?"

## Laboratory 17 — Round 2, UAT and critique
1. UAT is an intended user doing a real task on the deployed system, unaided; your own testing is by people who know the system and check it against requirements.
2. Any help changes the result — you would be measuring your hints, not the system.
3. Late changes risk breaking what works right before the rematch; only Critical/P1 justify that risk.
4. A merged pull request plus a passing test or screenshot linked to the issue.
5. Exact steps, the result or screenshot, what it violates, severity, and a concrete recommendation.
6. Say so plainly: record it as "Not changed", give the technical reason, list it in Known issues, and (where possible) say what was done instead.