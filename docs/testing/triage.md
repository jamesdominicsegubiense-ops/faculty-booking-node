# Triage exercise — Campus Document Request System (15 defects, 16-hour window)

Severity and priority are recorded separately. Ordering rule: data exposure and security first (Critical/P1), then things that make a main function wrong or unusable (Major/P2) with the cheapest first, then cosmetic items that fit in leftover time. Estimates are the developer's own.

| # | ID | Defect | Severity | Priority | Hours | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | H-01 | Student can open any other student's request by changing the id | Critical | P1 | 2 | 2 |
| 2 | H-04 | Failed logins write the typed password to the server log | Critical | P1 | 1 | 3 |
| 3 | H-05 | Request form has no CSRF token | Critical | P1 | 2 | 5 |
| 4 | H-11 | Stack trace, file paths and DB user shown when the database is down | Critical | P1 | 1 | 6 |
| 5 | H-07 | F5 after submit files a duplicate request | Major | P2 | 1.5 | 7.5 |
| 6 | H-14 | Staff queue times 8 hours behind (UTC) | Major | P2 | 2 | 9.5 |
| 7 | H-10 | Stylesheet removes focus outlines | Major | P2 | 0.5 | 10 |
| 8 | H-12 | Logout is a GET link | Minor | P2 | 1 | 11 |
| 9 | H-06 | Status shown by colour alone | Major | P2 | 1.5 | 12.5 |
| 10 | H-03 | Monthly report 500 when a month has no requests | Major | P2 | 3 | 15.5 |
| 11 | H-02 | Login heading reads "Registar Office" | Trivial | P4 | 0.25 | 15.75 |
| | | **——— 16-hour line: everything below is deferred ———** | | | | |
| 12 | H-09 | Staff queue 9 s with 500 requests (NFR-01 = 2 s) | Major | P2 | 4 | — |
| 13 | H-08 | CSV export: ñ garbled in Excel | Minor | P3 | 2 | — |
| 14 | H-13 | Long purpose pushes table off screen on phones | Minor | P3 | 1 | — |
| 15 | H-15 | Bulk import fails over 1,000 rows (feature not shown at showcase) | Minor | P4 | 5 | — |

**Fixed in the window: 15.75 h of 16 h. Total estimated: 27.75 h. Deferred: 12 h.**

## Why this order
- **H-01, H-04, H-05, H-11** expose or let others change personal data or credentials (RA 10173) — Critical, P1, done first (6 h).
- **H-07, H-14** make the main flow wrong (duplicate filings, wrong times); **H-10, H-06, H-12** are cheap accessibility/security fixes; **H-03** is a missing report case (3 h). All Major/Minor P2, ordered cheapest-and-widest-impact first (9.5 h).
- **H-02** is cosmetic (Trivial, P4) but costs 15 minutes and the window had exactly that left, so it ships.

## Deferrals (one sentence each) and what goes in Known issues

- **H-09** — Real NFR-01 miss, but the page works and is only slow with 500 rows; at 4 h it would consume a quarter of the window that closes the data-exposure and security holes above. Known issue: "Staff queue is slow with hundreds of requests; add an index on status and submitted_at next sprint."
- **H-08** — Names are readable if the staff member imports the CSV as UTF-8 (a documented workaround), and the 2 h cost does not fit. Known issue: "Open the CSV through Excel's Data → From Text/CSV and choose UTF-8."
- **H-13** — The table is still reachable by scrolling sideways on a phone, and staff and students mainly use laptops at the office; 1 h left over after the fixes above would not cover it. Known issue: "Very long purposes overflow the table on phones."
- **H-15** — The feature is planned for next semester and is not shown at the showcase, so no user can reach the failure; 5 h is the largest single item. Known issue: "Bulk import is not available yet."
