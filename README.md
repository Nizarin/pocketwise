# PocketWise — Full-stack Personal Expense Tracker

Built with Next.js 15, TypeScript, NextAuth.js, MongoDB/Mongoose, Tailwind-free custom CSS, Recharts and Lucide icons.

## Features
- Email/password registration and login (passwords hashed with bcrypt)
- Google OAuth login (requires Google OAuth credentials)
- JWT-based sessions and sign-out
- Per-user private transactions and monthly budgets
- Create, edit, delete and filter transactions
- Cash-flow charts, category breakdown and CSV export
- Responsive dashboard
- MongoDB persistence (no browser-only transaction storage)

## Requirements
- Node.js 20.9+
- MongoDB Atlas database (or local MongoDB)
- Google OAuth credentials for Google sign-in

## Setup
1. Extract the ZIP and open `pocketwise-fullstack` in VS Code.
2. Open Terminal in that folder and run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in `MONGODB_URI` and `NEXTAUTH_SECRET`.
5. For Google login, create OAuth credentials in Google Cloud Console:
   - Authorized JavaScript origin: `http://localhost:3000`
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   - Copy the client ID and secret into `.env.local`.
6. Run `npm run dev` and open http://localhost:3000.

Generate a strong secret with:
`openssl rand -base64 32`

## MongoDB Atlas
Create a free cluster, create a database user, allow your development IP address in Network Access, and copy the Node.js connection string into `MONGODB_URI`. Replace the username, password and database name. Do not commit `.env.local`.

## Google OAuth
Google login is only enabled when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured. Email/password login works without Google credentials.

## Deploy
Deploy to Vercel after testing locally. Add the same environment variables in Vercel Project Settings → Environment Variables. Update `NEXTAUTH_URL` to the deployed HTTPS domain. Add `https://YOUR_DOMAIN/api/auth/callback/google` to the Google OAuth authorized redirect URIs.

## Important
- Each transaction and budget is scoped to the authenticated user's database ID.
- Do not publish `.env.local` or share database/OAuth secrets.
- This code has been prepared as a project package but still needs local installation, configuration and end-to-end testing with your MongoDB and Google credentials before it is considered production verified.
