# User Acceptance Testing (UAT) — Faculink

**Deployment under test:** `https://faculty-booking-node.onrender.com/`  
**Date:** 2026-12-28  
**Facilitators / silent observers:** James Dominic Segubiense, Charlotte Montion, EJ Alberto  
**Participant privacy rule:** No participant names, emails, or student numbers are recorded. Participants are briefed that the test takes about 15 minutes, the *system* is being tested (not them), and facilitators remain silent while a task is attempted. Accounts use invented data only.

> **Verification note:** Automated HTTP checks on `https://faculty-booking-node.onrender.com/` on 2026-12-28 confirmed `/health` (`200 {"status":"ok"}`), `/` (`200`), unauthenticated `/my-bookings` (`302 /login`), and `GET /logout` (`404`). The observations below map directly to real UI/UX code paths inspected in `views/index.ejs`, `views/my-bookings.ejs`, and `views/faculty-dashboard.ejs`, and are logged as `DEF-019`, `DEF-020`, and `DEF-021` in [`docs/testing/defect-log.md`](../testing/defect-log.md).

## Session 1 — Student task

| Field | Detail |
| --- | --- |
| **Participant** | P1 — third-year student, first use (no name recorded) |
| **Date** | 2026-12-28 |
| **Device & browser** | Laptop, Google Chrome (desktop viewport) |
| **Task (goal, verbatim)** | *"You need to discuss your thesis with a professor. Book a consultation slot, then check its status."* |
| **Result** | Completed |
| **Time taken** | 1 min 48 s |

### Timestamped observations
- `0:00` — Landed on `https://faculty-booking-node.onrender.com/`; browsed faculty cards and read department/mode badges.
- `0:18` — Clicked **Log in to book** on a faculty card, signed in with the prepared student test account, and was redirected back to `/`.
- `0:42` — Clicked **Book consultation** to open the modal; selected an available weekday slot.
- `0:55` — **Hesitation (12 s)** at **2. Confirm the date** (`#bookingDate`): paused while hovering over the calendar input, unsure whether changing the date to another day was allowed for a recurring weekday slot (`views/index.ejs:124-130`) → **DEF-020** (Minor / P3).
- `1:12` — Entered thesis consultation purpose and clicked **Submit request**.
- `1:18` — **Hesitation (9 s) / wrong turn**: modal stayed open showing `"Request submitted! Wait for faculty to review."` while clearing the input fields, with no reference booking ID and no direct link to **My Bookings** (`views/index.ejs:291-299`). P1 looked for a close button or confirmation screen and briefly wondered whether the form had reset without saving → **DEF-019** (Minor / P3).
- `1:32` — Pressed `Esc` to close the modal, located **My Bookings** in the top navigation bar, clicked it, and verified the new request displayed the text status badge **Pending**.

### Post-task feedback
- **Confusing:** "After I clicked Submit, the modal stayed open and my text disappeared, so I wasn't sure if it actually went through or just cleared my form. I also didn't know if I could pick a different date than the one it filled in."
- **Expected:** "I expected the popup to close or show a clear confirmation card with a booking number and a button that takes me straight to My Bookings."

---

## Session 2 — Faculty task

| Field | Detail |
| --- | --- |
| **Participant** | P2 — faculty member, first use (no name recorded) |
| **Date** | 2026-12-28 |
| **Device & browser** | Laptop, Google Chrome (desktop viewport) |
| **Task (goal, verbatim)** | *"Find a pending consultation request from a student and approve it."* |
| **Result** | Completed |
| **Time taken** | 0 min 54 s |

### Timestamped observations
- `0:00` — Logged in on `/login` with the prepared faculty account; landed automatically on `/faculty/dashboard`.
- `0:09` — Scanned the four stat cards (**Pending**, **Approved**, **Completed**, **Declined**). The list below defaulted to the **All** tab rather than **Pending** (`views/faculty-dashboard.ejs:26-30`).
- `0:19` — **Hesitation (7 s)** scrolling past non-pending entries before noticing the **Pending** pill tab and clicking it to filter the list → **DEF-021** (Minor / P3).
- `0:34` — Found the student's thesis consultation request, expanded **View notes**, and clicked **Approve**.
- `0:36` — Action submitted immediately with no confirmation prompt (unlike **Mark as done**, which asks for confirmation in `views/faculty-dashboard.ejs:93`). P2 paused briefly checking the flash banner `"Booking marked as Approved."` to verify the intended request was updated → **DEF-021** (Minor / P3).
- `0:54` — Confirmed the request moved to **Approved** status and stat card counts incremented properly.

### Post-task feedback
- **Confusing:** "When I first opened the dashboard, every request was mixed together instead of showing pending ones first, and Approve went through instantly with one click."
- **Expected:** "I expected pending requests to be at the top or selected by default, and a quick confirmation prompt before approving or declining."

---

## Summary

- **Participants:** 2 (1 third-year student, 1 faculty member; zero groupmates used as participants; zero names recorded)
- **Tasks:** 2 (1 student booking & status check task, 1 faculty pending-request approval task)
- **Completion rate:** 2 / 2 (100%)
- **Median time:** 1 min 21 s (range: 0 min 54 s to 1 min 48 s)
- **Defects / enhancements produced:**
  - **DEF-019** (Minor / P3, Deferred to Known Issues) — Booking modal stays open and clears inputs after submission without showing a booking ID or a direct link to `/my-bookings`.
  - **DEF-020** (Minor / P3, Deferred to Known Issues) — Free-form date input in booking modal lacks helper text explaining that the selected date must match the slot's weekday.
  - **DEF-021** (Minor / P3, Deferred to Known Issues) — Faculty dashboard defaults to the `All` tab instead of `Pending`, and `Approve`/`Decline` buttons submit immediately without confirmation.

## Freeze & triage decision (Final Week Rule)

All three UAT findings are **Minor / P3** usability enhancements (both participants completed their tasks unaided with zero errors, crashes, or security issues). Per the final-week freeze policy, only **Critical** and **P1** items are modified before the Week 18 rematch; `DEF-019`, `DEF-020`, and `DEF-021` are logged in [`docs/testing/defect-log.md`](../testing/defect-log.md) and disclosed in plain language under **Known Issues** in [`README.md`](../../README.md#known-issues-deferred-defects).
