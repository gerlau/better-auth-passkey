# Better Auth Passkey Starter

This repository is a small Next.js App Router project that demonstrates how to use `better-auth` with a local SQLite database, passkeys, and time-based two-factor authentication (TOTP).

The app includes a basic onboarding flow for creating an account with email and password, signing in with either password or passkey, and managing authentication settings after login. It is useful as a starter or reference project for experimenting with Better Auth features in a local development environment.

## Project Overview

The application centers on a simple auth flow:

- `/` checks the current session and redirects to `/dashboard` when the user is signed in or `/authentication` when signed out.
- `/authentication` provides sign up and sign in forms, plus passkey sign-in for existing users.
- `/dashboard` lets authenticated users inspect their session, register and delete passkeys, and enable or disable TOTP-based two-factor authentication.
- `/twofactor` handles TOTP verification when Better Auth requires a second factor during sign-in.
- `/api/auth/[...all]` exposes the Better Auth Next.js route handler.

Implemented features in the current codebase:

- Email and password authentication
- Passkey registration and passkey sign-in
- TOTP-based two-factor authentication
- Session-based route redirection
- Local SQLite persistence through `better-sqlite3`

## Tech Stack

- Language: TypeScript
- Framework: Next.js 16 with the App Router
- UI: React 19, Tailwind CSS, app-local JSX styling in some pages
- Authentication: `better-auth`, `@better-auth/passkey`, Better Auth Next.js cookies integration, Better Auth two-factor plugin
- Database: SQLite via `better-sqlite3`
- Tooling: ESLint, PostCSS

## Getting Started

### Prerequisites

- Node.js
- npm

### Install dependencies

```bash
npm install
```

### Environment variables

This project reads the following variables from `.env`:

```env
BETTER_AUTH_SECRET=replace-with-a-random-secret
BETTER_AUTH_URL=http://localhost:3000
```

Notes:

- `BETTER_AUTH_SECRET` is required by Better Auth.
- `BETTER_AUTH_URL` should match the URL where the app is running locally.

### Run locally

```bash
npm run dev
```

Then open `http://localhost:3000`.

### Build for production

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

### Local data storage

- The app opens a SQLite database file at `./sqlite.db`.
- Better Auth migration SQL files are stored in `better-auth_migrations/`.

## File Structure

```text
.
|-- app/
|   |-- api/auth/[...all]/route.ts
|   |-- authentication/page.tsx
|   |-- dashboard/page.tsx
|   |-- twofactor/page.tsx
|   |-- globals.css
|   |-- layout.tsx
|   `-- page.tsx
|-- better-auth_migrations/
|-- lib/
|   |-- auth-client.ts
|   `-- auth.ts
|-- public/
|-- .env
|-- package.json
|-- sqlite.db
`-- README.md
```

Important files and directories:

- `app/page.tsx`: Server component that checks the current session and redirects the user.
- `app/authentication/page.tsx`: Client-side sign up and sign in UI, including passkey sign-in.
- `app/dashboard/page.tsx`: Authenticated dashboard for session info, passkey management, and 2FA management.
- `app/twofactor/page.tsx`: TOTP verification screen used during two-factor sign-in.
- `app/api/auth/[...all]/route.ts`: Better Auth API handler for Next.js.
- `lib/auth.ts`: Better Auth server configuration, including SQLite, passkey support, and two-factor support.
- `lib/auth-client.ts`: Browser client used by the UI to call Better Auth APIs.
- `better-auth_migrations/`: SQL migrations that create the Better Auth tables for users, sessions, passkeys, and two-factor records.
- `sqlite.db`: Local SQLite database used by the app in development.
- `package.json`: Project scripts and dependencies.

## Scripts

Scripts defined in `package.json`:

- `npm run dev`: Start the Next.js development server
- `npm run build`: Create a production build
- `npm run start`: Start the production server
- `npm run lint`: Run ESLint

## Authentication Notes

From the current implementation:

- Better Auth is configured with `emailAndPassword`, `passkey()`, `twoFactor()`, and `nextCookies()`.
- The passkey client is enabled in `lib/auth-client.ts`.
- When two-factor authentication is required during sign-in, the client redirects the user to `/twofactor`.
- The dashboard generates a QR image by pointing an `<img>` tag at `https://api.qrserver.com/v1/create-qr-code/` using the TOTP URI returned by Better Auth.

## Development Flow

For a quick local smoke test:

1. Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in `.env`.
2. Run `npm install`.
3. Start the app with `npm run dev`.
4. Open `http://localhost:3000`.
5. Create an account in `/authentication`.
6. After sign-in, use `/dashboard` to add a passkey and enable two-factor authentication.
