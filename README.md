# Crainx (web app and landing page)

A daily task manager that tells you whether today keeps you on pace for your goals, and which tasks cause the gap.
Next.js 14 · TypeScript · Tailwind · PostgreSQL. The Android app lives in the separate `crainx-mobile` project and talks to this server's `/api/v1`.

## Run it on your computer (5 minutes)

You need **Node.js 20 or newer** (check with `node -v`; get it from nodejs.org).

```bash
npm install
npm run dev          # open http://localhost:3000
```

That's it. With no `DATABASE_URL` set, the app uses a small embedded Postgres stored in `./.data`, so nothing else is needed.
Create an account on the sign-in page. Password-reset and confirmation emails are printed in the terminal instead of being sent.

Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run check` | Typecheck + lint + all tests (run before every deploy) |
| `npm test` | Unit and integration tests (embedded in-memory database) |
| `npm run build && npm run start:local` | Production build, run locally |
| `BASE=http://localhost:3000 npm run smoke` | 48 live checks against a running server (sign-up, API, share card, security) |

## Put it online (Vercel + Neon, free to start)

Read **docs/DEPLOYMENT.md**. It walks through the database, Google sign-in, email, deploying, and connecting the Android app, assuming no prior experience.

## Where things are

```
src/
  app/                 Pages and routes (Next.js App Router)
    (app)/             Signed-in screens: today, goals, tasks, insights, settings
    welcome/           First-run setup for new accounts
    login/ forgot/ reset/   Auth screens
    api/auth/          Web auth (cookie session)
    api/v1/            JSON API for the mobile app (Bearer token)
    api/share|export|health
    actions.ts         Server actions used by the web UI
  components/          Landing components, and app/ for signed-in UI
  lib/                 Shared by browser and server: engine (pace maths), dates, types, validation
  server/              Server only
    db/                Connection + ordered migrations
    auth/              Sessions, passwords, Google, one-time tokens, rate limiting, email
    services/          The business rules (tasks, goals, account). Web and API both call these
    http/              Response/error helpers, CSRF check, auth guard
    demo/              Optional demo account
tests/                 Integration tests    scripts/smoke.sh   live checks
docs/                  DEPLOYMENT, ARCHITECTURE, API
```

Rules of the road: add a database change as a **new** entry in `src/server/db/migrations.ts` (never edit an old one); put business rules in `src/server/services`, not in routes or components; validate with `src/lib/validation.ts` so web and mobile agree.

## Security in brief

Passwords hashed with bcrypt · sessions are revocable (logout and "sign out everywhere" really end them) · login, sign-up and reset are rate-limited in the database · same-site checks on cookie writes · parameterised SQL scoped to the signed-in user everywhere · strict security headers and CSP in production · Google accounts link safely (a password planted on an unconfirmed email is removed when the real owner signs in with Google) · errors never expose internals.
