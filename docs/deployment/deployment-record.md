# Deployment record

## Host check (Laboratory 16, step 6) — answer each before committing to a host
| Check | Answer |
| --- | --- |
| Free use lasts until Week 18 | |
| Managed MySQL, or a database the host can reach | |
| Sign-up works without a credit card the group lacks | |
| Sleeps when idle? (cold start length) | |
| Readable logs | |
| Automatic HTTPS | |

## DEPLOYMENT 1
Date `<date, time>`  By `<name>`
Commit `<hash>` (main)
Target `<host> / <app name>`
Changes first release (Labs 14–16 work)
Schema applied db/schema.sql
Smoke /health 200 · login OK · booking OK · faculty approval OK · logout redirect OK
Rollback `<the host's command or steps to return to the previous release>`

(Copy the block for every later deployment: DEPLOYMENT 2, 3, …)
