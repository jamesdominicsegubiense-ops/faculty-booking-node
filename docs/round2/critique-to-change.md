# Critique-to-change table

One row per item in the Round 1 critique **you received** — including the ones you disagree with. Every row needs an issue link and evidence (merged PR plus a passing test or screenshot). An item you did not change says "Not changed", gives the technical reason, and is listed in the README Known issues.

> I do not have your Round 1 critique. Fill the "Raised in Round 1" column from the document you received. The rows below are **pre-filled with changes that really exist in this repository**, so match each to the critique item it answers and add the issue and PR numbers.

| Critique | Raised in Round 1 | Issue | What changed | Evidence |
| --- | --- | --- | --- | --- |
| C-01 | `<e.g. login/register had no CSRF protection>` | #`<n>` | `verifyCsrf` runs on every POST including login/register (DEF-003) | PR #`<n>`; test "refuses a login POST without a CSRF token (403)" |
| C-02 | `<e.g. logout by link / any page can log me out>` | #`<n>` | Logout is a POST button (DEF-004) | PR #`<n>`; TC-26; route test "logout is POST-only" |
| C-03 | `<e.g. status shown by colour / focus not visible>` | #`<n>` | Status is text; focus outline restored (DEF-010) | PR #`<n>`; TC-25; screenshot of focus ring |
| C-04 | `<e.g. admin page crashes / error messages>` | #`<n>` | `activity_logs` table added; async errors no longer crash the server; generic error text (DEF-002, DEF-011) | PR #`<n>`; test "admin can open the dashboard" |
| C-05 | `<an item you disagree with>` | #`<n>` | **Not changed:** `<technical reason>` | README Known issues |
