# Mobile API (`/api/v1`)

Base: your `APP_URL`. JSON in, JSON out. Success: `{ "ok": true, ... }`. Failure: `{ "ok": false, "error": "readable message" }` with an HTTP status (400 invalid, 401 sign in, 404 not found, 409 conflict, 429 slow down, 500 server). Send `Authorization: Bearer <token>` on everything except sign-in.

| Method and path | Body | Returns |
|---|---|---|
| POST `/auth/login` | `{email,password,tz?}` | `{token,user}` |
| POST `/auth/signup` | `{name,email,password,tz?}` | `{token,user}` |
| POST `/auth/google` | `{idToken,tz?}` | `{token,user}` |
| POST `/auth/logout` | | `{}` |
| GET `/me`, PATCH `/me`, DELETE `/me` | `{name?,dailyMin?,tz?,onboarded?}` | `{user}` |
| GET `/summary` | | verdict, today's points, streak, 7-day strip, goals with pace, tasks due today |
| GET `/tasks?status=open\|done\|all` | | `{tasks}` |
| POST `/tasks` | `{title,goalId?,priority?1-4,weight?1-5,due?}` | `{data:task}` |
| PATCH `/tasks/:id`, DELETE `/tasks/:id` | same as create | |
| POST `/tasks/:id/toggle` | `{done}` | `{data:task}` |
| GET `/goals`, POST `/goals` | `{title,kind:"tasks"\|"measured",target,startValue?,unit?,deadline,color}` | |
| PATCH `/goals/:id`, DELETE `/goals/:id` | | |
| POST `/goals/:id/progress` | `{value}` | (measured goals) |
