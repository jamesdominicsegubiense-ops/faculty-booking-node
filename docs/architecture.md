# Architecture

```
Browser ──HTTP──▶ app.js (session, CSRF, auth, body parsing)
                     │
                     ▼
              routes/*.js ───────▶ views/*.ejs ──▶ HTML back to the browser
                     │
                     ▼
        config/database.js (mysql2 pool) ──SQL (prepared statements)──▶ MySQL
                     ▲
              lib/validation.js (pure functions, no I/O)
```

Faculink has no separate "models" folder: each route file runs its own prepared SQL through `config/database.js`. The path is **browser → routes → MySQL**, and routes → views for rendering. (If your instructor requires a models layer, `routes/student.js` is the smallest file to extract first.)

## What belongs in each folder

- **`app.js`** builds and exports the Express app (middleware, sessions, routers, error handlers). **`server.js`** only starts listening on `process.env.PORT`.
- **`routes/`** — one file per area (`auth`, `index` for the public site and booking, `student`, `faculty`, `admin`). A route reads the request, checks the role, validates, queries, and renders or redirects.
- **`middleware/`** — `auth.js` (login and role guards, view locals) and `csrf.js` (token creation and checking for every POST).
- **`lib/`** — `validation.js`: pure functions for booking, registration, and CSV cells. Unit-tested without a database.
- **`config/`** — `database.js`: the connection pool; reads all settings from environment variables.
- **`views/`** — EJS templates, with `layout.ejs` and `partials/`. All user values are output with `<%= %>` (escaped).
- **`public/`** — static CSS, JS and images.
- **`db/`** — `schema.sql` (tables; drops and recreates), `seed.sql` (demo accounts, development only).
- **`tests/`** — Vitest unit and route tests; `setup/` rebuilds the test database; `helpers/` logs in and reads CSRF tokens.
- **`docs/`** — testing, deployment, and Round 2 records.
