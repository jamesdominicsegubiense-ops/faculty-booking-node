# Requirements Document: Faculty Consultation Booking System (Faculink)

Requirement ids are used by `docs/testing/test-cases.md`. Priority: **Must** = needed for the showcase, **Should** = important, not blocking.

## 1. Users and Stakeholders

* **Students** — book, view, and cancel consultations with faculty.
* **Faculty members** — publish availability, approve / decline / complete bookings.
* **Administrators** — create faculty accounts, deactivate users, export reports.
* **University administration** — wants faculty–student engagement metrics.

## 2. Functional Requirements

| Id | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Users register (students only), log in, keep a session, and log out. | Must |
| FR-02 | Role-based access control; users reach only data they are authorised for (students: own bookings; faculty: own bookings and slots; admin: management pages). | Must |
| FR-03 | A student books an available slot on a future date with a purpose of 5–150 characters (notes up to 500). | Must |
| FR-04 | A slot that is already Pending or Approved for that date cannot be booked again. | Must |
| FR-05 | Faculty publish non-overlapping slots and approve, decline, or complete bookings. | Must |
| FR-06 | Admins create faculty accounts, deactivate / delete users (never the last admin), and export the consultation report as CSV. | Must |
| FR-07 | Inputs are validated on the client and on the server. | Must |

## 3. Non-Functional Requirements

| Id | Requirement | Priority |
| --- | --- | --- |
| NFR-01 | Security: bcrypt password hashing, CSRF token on every POST, prepared statements, session cookies httpOnly/sameSite/secure, secrets only in environment variables. | Must |
| NFR-02 | Usability: responsive layout, usable by keyboard with visible focus, status never shown by colour alone. | Should |
| NFR-03 | Reliability: a failing request never stops the server; users never see technical error text. | Should |

## 4. Use Cases

* **UC1 Student consultation booking** — a student logs in, views faculty slots, selects one, submits a request.
* **UC2 Faculty appointment review** — a faculty member reviews incoming requests and approves/declines/completes them.
* **UC3 Admin user management** — an admin creates faculty accounts and monitors activity.
