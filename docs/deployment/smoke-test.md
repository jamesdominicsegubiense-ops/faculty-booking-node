# Smoke test of the deployed site

Live URL: `<https://…>` — date `<date, time>` — tester `<name>`. Replace the placeholders with the **real** output. The commands and expected results are fixed by Laboratory 16.

## curl checks
```
curl -i https://<your-app>/health
curl -i https://<your-app>/my-bookings
```
| Check | Expected | Actual (paste) |
| --- | --- | --- |
| `/health` | 200 and `{"status":"ok"}` | |
| `/my-bookings` (anonymous) | 302 or 303 with `Location: /login` | |

## Browser checks (one screenshot each in `docs/deployment/`)
| # | Check | Expected | Result | Screenshot |
| --- | --- | --- | --- | --- |
| 1 | Register a fresh student account | Account created; no error page | | smoke-1.png |
| 2 | Log in | Lands on the home page for that role | | smoke-2.png |
| 3 | Book a consultation with a faculty slot | "Request submitted!" message | | smoke-3.png |
| 4 | Log in as faculty and approve that booking | The student sees "Approved" in My Bookings | | smoke-4.png |
| 5 | Log out, then open /my-bookings | Redirected to /login | | smoke-5.png |

## Local rehearsal already done (not the live site)
Run on 2026-12-20 with `NODE_ENV=production` after `npm ci --omit=dev`: `GET /health` → `200 {"status":"ok"}`; `GET /my-bookings` → `302 Location: /login`. Output is saved in `docs/deployment/audit.txt`. Secure cookies need HTTPS, so the login checks (1–5) can only be proven on the real HTTPS URL.
