# Pastebin

A small Next.js application for sharing text with optional time-based expiry or a maximum number of unique views.

## Features

- Create text pastes from a simple web form
- Expire a paste after 10 minutes, 1 hour, 1 day, 7 days, 30 days, or never
- Limit access by the number of unique visitors
- Copy paste content from the viewing page
- Store pastes and unique view records in PostgreSQL
- Expose health and paste API routes

## Tech Stack

- Next.js 16 with the App Router
- React 19
- PostgreSQL
- Drizzle ORM and Drizzle Kit
- TypeScript
- Tailwind CSS 4
- Zod

## Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

3. Configure `.env`:

```dotenv
DATABASE_URL=postgresql://user:password@localhost:5432/pastebin
VISITOR_HASH_SALT=a-long-random-secret-used-to-hash-visitors
```

- `DATABASE_URL` is required for application queries and Drizzle migrations.
- `VISITOR_HASH_SALT` is required to hash visitor identifiers consistently.

4. Create the database schema:

```bash
npx drizzle-kit migrate
```

Alternatively, apply `drizzle/0000_init.sql` directly with your PostgreSQL tooling.

5. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npx drizzle-kit migrate` | Apply database migrations |
| `npx drizzle-kit generate` | Generate a migration after schema changes |
| `npx drizzle-kit studio` | Open the Drizzle database UI |

## API

### Create a paste

```http
POST /api/pastes
Content-Type: application/json

{
  "content": "Text to share",
  "expiry": "1d",
  "maxViews": 5
}
```

Supported expiry values are `10m`, `1h`, `1d`, `7d`, `30d`, and `never`. `maxViews` may be a positive integer or `null` for unlimited unique views.

### Retrieve a paste

```http
GET /api/{slug}
```

Returns paste metadata and content while recording a unique view for the current visitor.

### Database health

```http
GET /api/health/db
```

## Production

Build and start the application:

```bash
npm run build
npm run start
```

In the deployment environment, provide `DATABASE_URL` and `VISITOR_HASH_SALT`, then apply the SQL migrations from `drizzle/` before starting the app.
