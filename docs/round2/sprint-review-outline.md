# Sprint review — 15 minutes

| Min | Cover | Where the material is |
| --- | --- | --- |
| 3 | Planned for Weeks 11–17 vs delivered | Git history; `docs/testing/test-run.txt` (56 tests green); deployed URL |
| 3 | What was not delivered, and why | Known issues in README (DEF-014/015/016/017) |
| 4 | Critique-to-change table, row by row | `docs/round2/critique-to-change.md` |
| 2 | UAT: completion rate, worst finding, what you changed | `docs/round2/uat.md` |
| 2 | Known issues and the risk you worry about most for the rematch | Suggested risk: no login rate limit (DEF-015); cold start of a free host on the venue network |
| 1 | One fix shown live on the deployed URL | Suggested: open `/admin/dashboard` as admin (used to crash the server — DEF-002) or try `GET /logout` (now 404) |

Rehearse on the venue's network with: the live site logged in on a second tab, the repository, `npm test` ready to run, the critique-to-change table, the AI log, and a local fallback (`npm start` with the demo seed).
