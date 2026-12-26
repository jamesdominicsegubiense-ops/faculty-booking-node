# Testing

The old one-line checklist that used to be here was replaced. Everything is now in `docs/testing/`:

| File | What it is |
| --- | --- |
| `docs/testing/test-cases.md` | 28 manual test cases traced to requirements, with actual results and evidence |
| `docs/testing/defect-log.md` | 17 defects in the DEF format (every Critical and P1 fixed) |
| `docs/testing/triage.md` | Laboratory 14 triage exercise (15 defects, 16-hour window) |
| `docs/testing/test-run.txt` | `npm test` output, run twice (56 tests, 0 failures) |
| `docs/testing/mutation-check.md` | Three deliberate breaks, each caught by a test |
| `docs/testing/inspection-report.md` | Inspection report template + self-inspection |

Run the automated suite: `npm test` (needs the test database — see README "Testing").
