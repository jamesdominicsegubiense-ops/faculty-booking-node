# Final Lab 1.4 Recap Answers — Faculink

Answers written in our own words and grounded specifically in the **Faculink** (`faculty-booking-node`) repository.

---

### 1. What is the difference between UAT and your own testing?
Our own testing (the 28 manual test cases in `docs/testing/test-cases.md` and 56 automated tests in `tests/routes.test.js` and `tests/validation.test.js`) is run by the developers who already know every route, button, and rule — it checks whether Faculink matches our requirements and specifications. **User Acceptance Testing (UAT)** puts real intended users (a student booking a thesis consultation and a faculty member approving a pending request) on the live deployed Render site (`https://faculty-booking-node.onrender.com/`) with no instructions, to verify whether someone using Faculink for the first time can actually finish their real task without getting stuck.

### 2. Why must you stay silent while a participant attempts the task?
The moment we tell a participant *"click Book consultation"* or *"switch to the Pending tab"*, we stop measuring whether Faculink is intuitive and start measuring how well they follow our hints. Staying silent reveals genuine friction points — for example, pausing at the date input (`DEF-020`), being unsure whether the booking modal actually submitted (`DEF-019`), or scrolling past history items before seeing the `Pending` tab (`DEF-021`). Those hesitations are the exact evidence UAT is meant to surface.

### 3. Why fix only Critical and P1 items in the final week?
Every code change right before a showcase or rematch risks breaking something that already works — especially in shared files like `views/index.ejs` or `routes/auth.js`. By fixing only **Critical** and **P1** defects (like `DEF-001` broken seed hashes, `DEF-002` `/admin/dashboard` crashing the server, `DEF-003` missing login CSRF, and `DEF-018` modal `FormData` 403 error) and keeping `main` green with all 56 automated tests passing, we protect system stability. Minor/P3 items like `DEF-014`–`DEF-017` and `DEF-019`–`DEF-021` are documented honestly in **Known Issues** instead of risking a late regression.

### 4. What turns "we fixed the security issue" from a claim into evidence?
A claim like *"we added CSRF protection"* proves nothing on its own (our own original `TESTING.md` made that exact mistake before `DEF-013`). It becomes **evidence** when we can point to all three:
1. A tracked defect/issue linked to a merged pull request and commit hash (e.g., `DEF-003` / `DEF-018` → PR #9, commit `d953d33`).
2. An automated test or reproducible verification that fails without the fix and passes with it (e.g., `tests/routes.test.js` > `refuses a login POST without a CSRF token (403)` and `refuses a POST without a CSRF token (403)`, plus our mutation checks in `docs/testing/mutation-check.md`).
3. Saved output or screenshots (e.g., `docs/testing/test-run.txt`, `docs/evidence/TC-17.txt`, and live checks on Render).

### 5. What five things must every critique finding contain?
Every finding in `docs/round2/critique-draft.md` must contain:
1. **Exact steps** to reproduce (numbered, runnable by another developer).
2. **Result / evidence** (observed HTTP status, response, screenshot, or exact `file:line`).
3. **What it violates** (e.g., OWASP Top 10 category, Week 12 security checklist item, WCAG criterion, or requirement ID).
4. **Severity** (`Critical`, `Major`, `Minor`, or `Trivial`).
5. **A concrete recommendation** (a specific, actionable technical fix — never vague advice like *"improve security"*).

### 6. How should you answer a valid critique point you did not fix?
Be direct and transparent rather than hiding it or arguing defensively. In `docs/round2/critique-to-change.md`, write **"Not changed"**, state the **technical reason** it was deferred (for example, `DEF-015` login rate limiting requires adding middleware and retesting post-freeze, and `DEF-016` needs a forced-password-change workflow), describe any **mitigation or workaround** currently in place (e.g., `bcryptjs` cost-10 hashing and 8-character password minimum for `DEF-015`, selecting tomorrow for `DEF-014`), and list it plainly under **Known Issues** in `README.md`.
