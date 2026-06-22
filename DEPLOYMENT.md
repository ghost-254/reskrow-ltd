# Deployment Guide

Your local app works because it reads `.env.local`. **That file is never deployed.**
On your host (Vercel/Netlify/etc.) you must add every variable below in the
project's **Environment Variables** settings, or the server-side features break:

- Sign-in fails with `Unexpected token '<'` (the session API returns an HTML error page)
- You get bounced back to the home page when trying to list a property
- Emails don't send

## Required environment variables

Copy these into your host's Environment Variables (Production + Preview):

```
# Auth / session
AUTH_COOKIE_NAME=reskrow-session
AUTH_COOKIE_SIGNATURE_KEY_CURRENT=<your current key>
AUTH_COOKIE_SIGNATURE_KEY_PREVIOUS=<your previous key>
USE_SECURE_COOKIES=true                 # MUST be true in production (HTTPS)

# Firebase client (public)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=reskrow-realestate
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=...

# Firebase admin (server-only — keep secret)
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@reskrow-realestate.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY=...                 # see the note below ⚠️

# App
NEXT_PUBLIC_BASE_URL=https://your-production-domain.com   # used for email logo + links

# SMTP (Nodemailer)
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=info@reskrow.com
SMTP_PASSWORD=...
SMTP_FROM_EMAIL=no-reply@reskrow.com
SMTP_FROM_NAME=Reskrow Real Estate
ADMIN_EMAIL=info@reskrow.com
```

## ⚠️ The `FIREBASE_PRIVATE_KEY` gotcha (most common deployment failure)

The private key contains newlines. Two ways to set it correctly:

**Option A (recommended on Vercel):** paste the key with **literal `\n`** sequences,
wrapped in double quotes, exactly as it appears in `.env.local`:

```
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

The app already converts `\n` → real newlines at runtime.

**Option B:** paste the key with **real line breaks** (no `\n`). This also works —
the code handles both.

If you see `error:0909006C:PEM routines` or `Failed to parse private key` in your
server logs, the key formatting is wrong — re-paste using Option A.

## ⚠️ Node.js version — must be 22 or newer

`firebase-admin@14` requires **Node ≥ 22**. If your host runs Node 20 you'll see:

```
npm warn EBADENGINE Unsupported engine { package: 'firebase-admin@14.0.0', required: { node: '>=22' }, current: { node: 'v20.x' } }
```

The repo already declares this via `engines.node` in `package.json` and a `.nvmrc`,
but some hosts need it set explicitly:

- **Vercel:** Project → Settings → **Node.js Version** → select **22.x**, then redeploy.
- **Netlify / Render:** the `.nvmrc` (set to `22`) is picked up automatically.

## Checklist after setting variables

1. Set the **Node.js version to 22.x** on the host.
2. Set **all** variables above on the host.
3. Set `USE_SECURE_COOKIES=true` and `NEXT_PUBLIC_BASE_URL` to your real domain.
4. **Redeploy** (env var + Node version changes require a new deployment).
5. Add your production domain to Firebase Console → Authentication → Settings →
   **Authorized domains**, or sign-in will be rejected.
6. Deploy Firestore rules: `node scripts/deploy-rules.cjs` (or via Firebase CLI).

Once these are set and you redeploy, sign-in, property listing, and emails will all work.
