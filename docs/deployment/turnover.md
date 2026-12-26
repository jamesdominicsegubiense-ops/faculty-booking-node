# TURNOVER NOTE — Faculink   Written `<date>`

1. **Accounts** — who holds: hosting `<name / e-mail>`; managed database `<name>`; GitHub repository owner `jamesdominicsegubiense-ops`; domain (if any) `<none>`. To transfer each: add the next group's lead as owner/collaborator first, then remove yourself. *(Never write passwords here.)*
2. **Secrets** — live **only** in the host's environment settings: `SESSION_SECRET`, `DB_PASSWORD`. Rotate `SESSION_SECRET`: generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`, paste it into the host settings, redeploy (everyone is logged out once). Rotate `DB_PASSWORD`: change it in the database console, then in the host settings, then redeploy.
3. **When it fails** — check in this order: (a) the host's status page; (b) the app logs; (c) `https://<url>/health` should say `{"status":"ok"}`; (d) the database connection (wrong `DB_HOST`, password, or TLS — set `DB_SSL=true` if the database requires it). Login that works then logs you out again = `NODE_ENV=production` missing. 403 on every form = sessions not persisting (check the `sessions` table and `SESSION_SECRET`).
4. **Backups** — command: `mysqldump -h <host> -P <port> -u <user> -p <dbname> > backup-$(date +%F).sql`. Stored: `<where>`. Last restore tested: `<date or "never — do this first">`.
5. **Known issues** — see the README section "Known issues".
6. **Next steps** — (1) add login rate limiting (DEF-015); (2) fix the UTC "today" date (DEF-014); (3) force a password change on first login for admin-created faculty (DEF-016).
