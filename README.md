# QuickLink — URL Shortener with Analytics

A production-ready URL shortener built with Next.js 14, TypeScript, and Postgres. Authenticated users can shorten URLs with optional custom slugs, track click analytics, and manage their links.

**Live demo:** https://quicklink-vanillacc.vercel.app

**GitHub:** https://github.com/sykoramade/quicklink-vanillacc

## Test Account

For evaluation:
- **Email:** `test@quicklink.demo`
- **Password:** `quicklink123`

You can also create your own account at `/register`.

## Features

- **Authentication** — Email/password registration and sign-in with persistent sessions
- **URL Shortening** — Paste any URL to get a short link; optional custom slugs
- **Click Analytics** — Total click count per link and daily breakdown over the last 7 days
- **Link Management** — View, copy, and delete your links
- **Rate Limiting** — 60 link creations per hour per user
- **Security** — bcrypt password hashing, httpOnly JWT cookies, parameterized queries via Drizzle ORM

## Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 14 (App Router) | Required by PRD |
| Language | TypeScript | Required by PRD |
| Database | Neon Postgres (serverless) | Free tier, excellent Vercel integration |
| ORM | Drizzle ORM | Type-safe, migration support, works great with Neon |
| Auth | NextAuth.js v4 + Credentials | Stable, well-understood, httpOnly JWT cookies |
| Styling | Tailwind CSS | Responsive utility-first, no extra runtime |
| Deployment | Vercel | Required by PRD |

## Local Development

### Prerequisites

- Node.js 18+
- A Postgres database (Neon free tier recommended: https://neon.tech)

### Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/sykoramade/quicklink-vanillacc.git
   cd quicklink-vanillacc
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your values:

   ```env
   DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"
   NEXTAUTH_SECRET="your-secret-at-least-32-chars"
   NEXTAUTH_URL="http://localhost:3000"
   ```

   To generate `NEXTAUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```

4. **Run the database migration**

   ```bash
   # Using the SQL migration directly (recommended)
   psql "$DATABASE_URL" < migrations/0001_initial.sql
   
   # Or using drizzle-kit push (for development)
   npm run db:push
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000

### Available Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
npm test             # Run tests
npm run test:coverage # Run tests with coverage report
npm run db:push      # Push schema to database (development)
npm run db:studio    # Open Drizzle Studio (database GUI)
```

## Deploying to Vercel

1. **Push to GitHub** (already done if you cloned this repo)

2. **Create a new Vercel project**

   ```bash
   vercel --cwd . deploy
   ```

   Or connect via the Vercel dashboard at https://vercel.com/new

3. **Set environment variables in Vercel**

   In your Vercel project settings → Environment Variables, add:
   - `DATABASE_URL` — your Neon connection string
   - `NEXTAUTH_SECRET` — at least 32-character random string
   - `NEXTAUTH_URL` — your production URL (e.g., `https://quicklink-vanillacc.vercel.app`)

4. **Run the migration against your production database**

   ```bash
   psql "$DATABASE_URL" < migrations/0001_initial.sql
   ```

5. **Deploy**

   ```bash
   vercel --prod
   ```

## Database Schema

Three tables: `users`, `links`, `clicks`.

```sql
-- users: registered accounts
users (id, name, email, password [bcrypt], created_at)

-- links: shortened URLs (soft-deleted)
links (id, user_id, slug, original_url, created_at, deleted_at)

-- clicks: redirect events
clicks (id, link_id, clicked_at, ip_address, user_agent)
```

See `migrations/0001_initial.sql` for the full schema with indexes.

## Architecture Notes

- **Redirect handler** — `app/[slug]/route.ts` handles `/{slug}` requests. Click recording is non-blocking (fire-and-forget) to keep redirects fast.
- **Soft deletes** — Links are soft-deleted (setting `deleted_at`) to preserve click history. Deleted links return 404.
- **Rate limiting** — Implemented via database query counting link creations in the last hour. No external service required.
- **Auth** — NextAuth v4 with JWT strategy. Session stored in httpOnly cookie. User ID is embedded in the JWT token and resolved from `token.id` in the session callback.
- **Ownership checks** — All API routes verify `userId === session.user.id` before any write operation.

## Security

- Passwords hashed with bcrypt (12 rounds)
- SQL injection prevented via Drizzle ORM parameterized queries
- Sessions stored as httpOnly JWTs (not accessible to JavaScript)
- User data isolation enforced at API layer
- No secrets committed to the repository (see `.env.example` for required vars)
- CSRF protection provided by Next.js API routes (same-origin enforcement)
