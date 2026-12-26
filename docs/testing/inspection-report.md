# Source code inspection report

> **This file must become your report on the COUNTERPART group's repository.** Clone their repo, run the ten-item checklist (Lab 15, step 13) with the five roles (Author, Reader, Inspector, Recorder, Moderator), record findings below, **never discuss fixes**, then open one GitHub issue per finding you *receive* (label `inspection`). The table underneath is a ready format. Part 2 is a **self-inspection of Faculink** that I ran with the same grep commands — use it as a rehearsal and as the findings you can expect them to raise against you.

```
SOURCE CODE INSPECTION REPORT
Repository inspected <their url>   Commit <hash>
Module(s) <files>
Date <date>   Duration <minutes>
Author (their group) <name>
Reader / Inspector / Recorder / Moderator <names>
```

| Finding | Location (file:line) | Checklist item | Severity | Description | Evidence |
| --- | --- | --- | --- | --- | --- |
| IN-01 | | | | | |

Summary: Critical _ · Major _ · Minor _ · Trivial _   Recommendation: Accept / Accept after fixes / Re-inspect

## Part 2 — Self-inspection of Faculink (original code, commit 16c76fb)

| Finding | Location | Checklist item | Severity | Description |
| --- | --- | --- | --- | --- |
| SI-01 | middleware/csrf.js / server.js | d / c | Major | Auth routes mounted outside `verifyCsrf` (login CSRF) → DEF-003 |
| SI-02 | routes/admin.js:39 + schema | e | Critical | Query on a table that does not exist; no error handling → process exit → DEF-002 |
| SI-03 | routes/index.js:145 | e | Major | `'Database Error: ' + err.message` returned to the browser → DEF-011 |
| SI-04 | routes/auth.js (register) | c | Minor | No trim/min length on name; e-mail not lower-cased → DEF-006 |
| SI-05 | routes/admin.js (CSV) | c | Major | Cell values starting with `=` `+` `-` `@` not neutralised → DEF-009 |
| SI-06 | views/index.ejs:153, admin-dashboard.ejs:228 | b | Trivial | `<%- JSON.stringify(...) %>` — safe today (dates, enum values, counts) but unsafe if user text is ever added; prefer `<%= %>` in a data attribute |
| SI-07 | public/js/app.js vs views/index.ejs | g | Trivial | Duplicate `submitBooking`; dead code → DEF-017 |
| SI-08 | routes/*.js | h | Minor | Several route handlers exceed one screen (admin.js `/edit-user`, 70+ lines) |
| SI-09 | whole repo | i, j | Major | AI-generated sections not identified per file; no tests existed; requirements had no IDs |
| SI-10 | routes/auth.js | d | Major | No rate limiting on login → DEF-015 |

Checklist results: (a) parameterised SQL — **pass** (every value goes through `?`; the only string-built SQL appends fixed fragments); (b) escaping — pass except SI-06; (f) secrets — **pass** (history contains only form-field names and a placeholder).
