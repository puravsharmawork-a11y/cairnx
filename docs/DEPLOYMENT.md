# Deploying Crainx, step by step

You will set up: a database (Neon), the website (Vercel), Google sign-in, and email. Total cost to start: ₹0.
Vercel's free *Hobby* plan is for non-commercial use. If you charge money, use a paid plan or another host.

Do the steps in order. Keep a text file open to paste values into.

## 1. Put the code on GitHub
1. Create a free account at github.com and a new **private** repository named `crainx`.
2. In the web app folder run:
   ```bash
   git init && git add . && git commit -m "Crainx"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/crainx.git
   git push -u origin main
   ```
   (`.env` files and `.data` are ignored, so no secrets are uploaded.)

## 2. Database (Neon)
1. Sign up at neon.tech, create a project, choose a region near your users (for India: Singapore).
2. Copy the **connection string** (starts with `postgresql://`). This is `DATABASE_URL`.
   Tables are created automatically the first time the app runs. There is nothing to import.

## 3. Secret key
Run `openssl rand -base64 32` (on Windows use Git Bash, or any 32+ random characters). This is `AUTH_SECRET`.

## 4. Deploy on Vercel
1. Sign up at vercel.com with GitHub, click **Add New → Project**, pick `crainx`.
2. Under **Environment Variables** add: `DATABASE_URL`, `AUTH_SECRET`, `ENABLE_DEMO` = `false`.
3. Click **Deploy**. When it finishes you get an address such as `https://crainx-abc.vercel.app`.
4. Add one more variable: `APP_URL` = that address (no trailing slash), then **Deployments → Redeploy**.
5. Open `/api/health`. You should see `{"ok":true}`.

(Using your own domain? Add it in Vercel → Settings → Domains, then change `APP_URL` to it.)

## 5. Google sign-in
1. Go to console.cloud.google.com, create a project, open **APIs & Services → OAuth consent screen**: choose *External*, fill the app name, support email, and add your email as a test user. When you are ready for everyone, click **Publish app**.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
3. Add **Authorized redirect URI**: `https://YOUR-ADDRESS/api/auth/google/callback` (add `http://localhost:3000/api/auth/google/callback` too if you want it locally).
4. Copy the Client ID and Client secret into Vercel as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then redeploy.
5. Test: open `/login`. "Continue with Google" appears only when both values are set.

## 6. Email (password reset and confirmation)
1. Sign up at resend.com, add and verify your domain (it gives you DNS records to paste at your domain provider).
2. Create an API key. In Vercel set `RESEND_API_KEY` and `EMAIL_FROM` (for example `Crainx <hello@yourdomain.com>`), then redeploy.
3. Test: use "Forgot your password?" with your own address.
Until this is done, sign-in with email and Google work, but reset and confirmation emails are not delivered.

## 7. Before you invite people (checklist)
- [ ] `/api/health` returns ok · [ ] you can sign up, finish setup, add a goal and a task, and sign out
- [ ] Google sign-in works with a second Google account · [ ] reset email arrives
- [ ] `ENABLE_DEMO` is `false` · [ ] `APP_URL` is the real address
- [ ] Add your own privacy policy and terms pages (required by Google once the app is published, and by law in many places)
- [ ] Neon: turn on automatic backups / know how to restore (Neon dashboard → Branches/Backups)

## 8. Updating later
Push to GitHub and Vercel redeploys. Database changes are applied automatically at start-up from `src/server/db/migrations.ts`.

## Troubleshooting
| You see | Cause and fix |
|---|---|
| Site shows "That didn't load" | Check Vercel → Logs. Usually a wrong `DATABASE_URL` |
| `AUTH_SECRET (32+ characters) is required` in logs | Variable missing or too short |
| Google says `redirect_uri_mismatch` | The redirect URI in Google must match `APP_URL` exactly |
| Google button is missing | Both Google variables must be set |
| Emails never arrive | Domain not verified in Resend, or `EMAIL_FROM` uses another domain |

## Other hosts
Any host that runs Node 20 works: `npm ci && npm run build && npm start`, with the same environment variables and a Postgres database. Run it behind HTTPS.
