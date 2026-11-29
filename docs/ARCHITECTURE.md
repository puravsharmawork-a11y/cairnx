# Architecture

One Next.js app and one PostgreSQL database. The website and the mobile API share the same business code.

```
 Browser ──cookie──►  Server actions ─┐
                                      ├─► services/ (rules + validation) ─► db/ (SQL, migrations)
 Android app ─Bearer─► /api/v1/*  ────┘                  ▲
                                                         └── lib/engine.ts (pace maths, unit tested)
```

**Layers.** `lib/` has no server code (safe in the browser). `server/services` holds the rules and returns `{ ok, data }` or `{ ok:false, error, status }`. Server actions and `/api/v1` routes are thin: authenticate, call a service, shape the response.

**Sessions.** A signed token carries the user id and a session id. The session row can be revoked, so logout is real. Web stores the token in an HttpOnly cookie; the app stores it in the phone's secure storage and sends it as `Authorization: Bearer`. Cookie writes are protected by a same-site check; Bearer calls carry no ambient cookie, so they are exempt.

**Derived data** (pace, streak, points per day) is computed on read and never stored, so it cannot drift. Move to a daily roll-up table if one user ever has tens of thousands of tasks.

**Errors.** Services never throw for expected problems. Routes are wrapped by `route()`: unexpected errors become a clean 500 with a reference id, details go to the server log only. Server actions return `{ error }` and the UI shows it.

**Migrations.** `server/db/migrations.ts` is append-only and idempotent; applied on first request and recorded in `schema_migrations`.

**Known limits.** Time zone is stored per user and updated at sign-in and setup. No push notifications yet. No account-level email change flow. Rate limits are per-IP and per-account in the database.
