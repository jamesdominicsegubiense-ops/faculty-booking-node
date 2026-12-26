# Schema documentation

| Table.column | Type | Purpose | Required | Retention |
| --- | --- | --- | --- | --- |
| users.id | INT UNSIGNED, PK | Account identifier | Yes | Until account deletion |
| users.full_name | VARCHAR(100) | Display name in lists and bookings | Yes | Until account deletion |
| users.email | VARCHAR(150), unique | Login identity | Yes | Until account deletion |
| users.password_hash | VARCHAR(255) | bcrypt hash (never the password) | Yes | Until account deletion |
| users.role | ENUM(student, faculty, admin) | Access control; never set from a form | Yes | Until account deletion |
| users.is_active | TINYINT(1) | Admin can deactivate a login | Yes | Until account deletion |
| users.created_at | TIMESTAMP | Audit | Yes | Until account deletion |
| faculty_profiles.user_id | INT UNSIGNED, FK → users | Owner of the profile | Yes | Deleted with the user |
| faculty_profiles.department | VARCHAR(100) | Filter on the home page | Yes | Deleted with the user |
| faculty_profiles.office_location | VARCHAR(100) | Shown to students | No | Deleted with the user |
| faculty_profiles.bio | TEXT | Shown to students | No | Deleted with the user |
| faculty_profiles.consultation_mode | ENUM(In-Person, Online, Hybrid) | Filter; how the meeting happens | Yes | Deleted with the user |
| schedules.faculty_id | INT UNSIGNED, FK → users | Whose slot | Yes | Deleted with the faculty account |
| schedules.slot_date / day_of_week | DATE / ENUM | When the slot is offered | slot_date optional (recurring) | Until the faculty deletes it |
| schedules.start_time / end_time | TIME | Slot window | Yes | As above |
| schedules.is_active | TINYINT(1) | Hide a slot without deleting it | Yes | As above |
| bookings.student_id | INT UNSIGNED, FK → users | Who booked (ownership check) | Yes | Deleted with the student |
| bookings.faculty_id | INT UNSIGNED, FK → users | Who is booked (ownership check) | Yes | Deleted with the faculty account |
| bookings.schedule_id | INT UNSIGNED, FK → schedules | Slot reference (SET NULL if slot removed) | No | Kept |
| bookings.booking_date, start_time, end_time | DATE, TIME | The consultation time (copied from the slot) | Yes | `<set by the school, e.g. 1 academic year>` |
| bookings.purpose | VARCHAR(150) | Why the student wants to meet (5–150) | Yes | As above |
| bookings.notes | VARCHAR(500) | Optional extra detail | No | As above |
| bookings.status | ENUM(Pending, Approved, Completed, Declined) | Workflow state | Yes | As above |
| bookings.created_at / updated_at | TIMESTAMP | Audit | Yes | As above |
| activity_logs.user_id | INT UNSIGNED, FK → users | Admin who acted | Yes | Deleted with that admin |
| activity_logs.action | VARCHAR(255) | Text such as "Created faculty account: <name>" | Yes | `<set by the school>` |
| activity_logs.created_at | TIMESTAMP | When | Yes | As above |
| sessions.session_id / expires / data | VARCHAR(128) / INT / MEDIUMTEXT | Login sessions (express-mysql-session) | Yes | Until expiry (24 h) |

Personal data (names, e-mails) is stored under RA 10173: collect only what the booking needs, keep it only as long as the retention column says, and never put real data in test cases or screenshots.
