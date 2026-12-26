# Mutation check — three deliberate breaks

Each change was made, `npm test` was run, the failing tests were recorded, and the change was undone with `git restore`. **Nothing here is committed.** Add a screenshot of each red run as `docs/evidence/M1-red.png`, `M2-red.png`, `M3-red.png` (re-run the step on your laptop to capture it).

| # | Where | Deliberate break | Result | Tests that failed |
| --- | --- | --- | --- | --- |
| M1 | `lib/validation.js` — `validateBooking` | minimum purpose length `why.length < 5` → `why.length < 3` | **Caught** (3 failed, 53 passed) | `validation.test.js › purpose of 4 characters (below minimum) -> valid: false`; `routes.test.js › rejects a too-short purpose with 422 and the exact message`; `routes.test.js › creates a Pending booking for a valid request` (side effect of M1: an earlier 3-character purpose now passes, so the later booking steps no longer behave as designed) |
| M2 | `routes/student.js` — cancel booking ownership query | `WHERE id = ? AND student_id = ? AND status = 'Pending'` → `WHERE id = ? OR student_id = ?` | **Caught** (4 failed) | `routes.test.js › student s2 cannot cancel s1's booking 7, and it still exists` (primary); later tests also fail because the mutated query deleted other students' rows |
| M3 | `routes/admin.js` — privileged route guard | `router.use(requireRole('admin'))` → `router.use((req, res, next) => next())` | **Caught** (3 failed) | `a student is refused the admin dashboard with 403`; `a faculty member is refused the admin dashboard with 403`; `redirects an anonymous user away from /admin/dashboard` |

Baseline before and after each mutation: **56 passed (56)**.

Why M2 touches the cancel route: Faculink has no "open a booking by id" page, so the cross-account risk lives in the two routes that take a booking id — student cancel (`routes/student.js`) and faculty status change (`routes/faculty.js`, guarded by `AND faculty_id = ?`).
