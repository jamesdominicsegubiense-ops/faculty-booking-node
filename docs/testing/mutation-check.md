# Mutation check — three deliberate breaks

Each mutation was applied alone to the source, `npm test` was run, the red output was captured as a screenshot, and the change was undone before the next one. After each undo the suite returned to **56 passed (56)**. Nothing here is committed to the source files.

Run on 2026-12-26 on a Windows laptop, Node 22, MySQL (XAMPP) test database `faculty_booking_test`.

| # | Where | Deliberate break | Result | Tests that failed | Screenshot |
| --- | --- | --- | --- | --- | --- |
| M1 | `lib/validation.js` line 22, `validateBooking` | minimum purpose length `why.length < 5` → `why.length < 3` | **Caught** (3 failed, 53 passed) | `validation.test.js › purpose of 4 characters (below minimum) -> valid: false`; `routes.test.js › rejects a too-short purpose with 422 and the exact message`; `routes.test.js › creates a Pending booking for a valid request` (side effect: a 3-character purpose now passes, so the later booking steps no longer behave as designed) | `docs/evidence/M1-red.png` |
| M2 | `routes/student.js` line 24, cancel booking ownership query | `WHERE id = ? AND student_id = ? AND status = 'Pending'` → `WHERE id = ? OR student_id = ?` | **Caught** (4 failed, 52 passed) | `routes.test.js › student s2 cannot cancel s1's booking 7, and it still exists` (primary); later tests also fail because the mutated query deleted booking 7: `student s2's My Bookings never shows s1's booking`, `faculty2 cannot approve faculty1's booking 7`, `faculty1 can approve their own booking 7, and only Pending -> Approved` | `docs/evidence/M2-red.png` |
| M3 | `routes/admin.js` line 13, privileged route guard | `router.use(requireRole('admin'))` → `router.use((req, res, next) => next())` | **Caught** (3 failed, 53 passed) | `a student is refused the admin dashboard with 403`; `a faculty member is refused the admin dashboard with 403`; `redirects an anonymous user away from /admin/dashboard` | `docs/evidence/M3-red.png` |

Baseline before and after each mutation: **56 passed (56)**.

Why M2 touches the cancel route: Faculink has no "open a booking by id" page, so the cross-account risk lives in the two routes that take a booking id: student cancel (`routes/student.js`) and faculty status change (`routes/faculty.js`, guarded by `AND faculty_id = ?`).