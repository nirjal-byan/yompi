<p align="center">
  <img src="apps/web/public/brand/yompi-mark.png" alt="YOMPI: a backpacking rabbit on a mountain at sunrise" width="160" />
</p>

<h1 align="center">YOMPI</h1>

<p align="center"><strong>Your Himalayan Buddy.</strong><br />Big mountains. Little hops.</p>

---

Big mountains. Little hops. 🐇⛰️

Meet YOMPI, a trekking buddy for Nepal. It's a backpack-wearing rabbit who has read every trail guide, hates surprise costs and will happily nag you to pack warmer socks.

Instead of a wall of tabs and spreadsheets, you explore Nepal like a game: an interactive map of the real country, with its mountains, trails, villages and gateway towns like Kathmandu and Pokhara. Hop into a region like Annapurna, Everest, Langtang, Manaslu or Mustang, and see what a trek really involves: how hard it is, how many days it takes, which permits you need, where to sleep and what it will cost for your group. Real trails, thoughtful stays and a budget that adds up.

**Where we are:** a working preview. The map, trek pages, itineraries, budget calculator, accounts and admin panel are built. Much of the content is still thin, and some stays and all trail condition reports are clearly labelled sample data. Nothing here is live trail advice.

YOMPI is a full-stack monorepo: Next.js, NestJS, PostgreSQL with PostGIS, and PixiJS for the map.

## What you can do

- **Explore the map:** terrain, trails, lakes, passes and towns, with the 8,000 m peaks highlighted and a fact box for each. Every trek with data on Yompi carries a magenta flag and a "Trek:" label, and the Treks chip shows only those. Layer chips filter by feature type.
- **Pick a trek:** filter by region, price and altitude, preview each one and compare up to three side by side.
- **Plan it:** a day-by-day itinerary starting from Kathmandu or Pokhara, where you sleep each night, permits, difficulty and a group budget calculator.
- **Check before you go:** stays and trail condition reports.
- **Keep it:** sign in with an email link and save treks to My adventures.

## Repository structure

- `apps/web` — Next.js frontend
- `apps/api` — NestJS backend
- `packages/database` — Prisma schema and database client
- `packages/shared` — shared TypeScript types and validation
- `packages/config` — shared configuration package
- `docker-compose.yml` — PostgreSQL + PostGIS service definition

See [AGENTS.md](./AGENTS.md) for folder structure and commit conventions.

## Prerequisites

Install the following before running the app:

- Node.js 20+ or 22+ recommended
- pnpm 12.21.0 (the repository is configured for this version)
- Docker Desktop or Docker Engine with Compose
- Git

### Windows / PowerShell setup

```powershell
node -v
pnpm -v
docker --version
docker compose version
```

If `pnpm` is not installed, run:

```powershell
corepack enable
corepack prepare pnpm@12.21.0 --activate
```

## Environment configuration

Copy the example environment file and adjust values if needed:

```powershell
Copy-Item .env.example .env
```

The repository includes a ready-to-copy `.env.example` file with the default local development values.

Key values:

- `DATABASE_URL` — Prisma/PostgreSQL connection string
- `API_PORT` — NestJS API port (default `3001`)
- `WEB_PORT` — Next.js port (`3000`, Next's default)
- `NEXT_PUBLIC_API_URL` — where the frontend reaches the API (`http://localhost:3001`)
- `POSTGRES_*` — documents the credentials used by the database container
- `ADMIN_EMAILS` — comma separated emails allowed into the admin panel
- `UPLOAD_DIR` — optional folder for uploaded trek photos (default `uploads/` at the repo root)

Where each `.env` is read:

| File | Read by |
| --- | --- |
| `.env` (repo root) | The API (loaded via `@nestjs/config`). This is the main config file. |
| `packages/database/.env` | The Prisma CLI (`pnpm db:*`). Contains only `DATABASE_URL`, which must match the root file. |

Real environment variables always override values from `.env` files.

Shared packages (`packages/*`) are compiled to `dist/` by `pnpm build`; `pnpm dev` builds them first automatically.

## Install dependencies

```powershell
pnpm install
```

## Start PostgreSQL + PostGIS

Make sure Docker Desktop is running first (`docker info` should succeed), then:

```powershell
docker compose up -d
```

Apply the migrations to a fresh database:

```powershell
pnpm db:migrate
```

## Email in development (sign-in links)

`docker compose up -d` also starts **Mailpit**, a local mail catcher. Sign-in emails are never delivered to real inboxes in development. Open http://localhost:8025 to read them. To use a real SMTP server, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` and `MAIL_FROM` in `.env`. Also set `WEB_URL` and `API_PUBLIC_URL` to your real URLs, because the link in the email points at the API.

## Load the map data (once)

The Explore map draws real geography from the database. After the migrations are applied, import it once:

```powershell
pnpm db:import-geo
```

This downloads the Nepal boundary (geoBoundaries, CC BY 4.0) and a curated set of trekking peaks, lakes, passes, cities, gateways and trails (OpenStreetMap, ODbL), and stores them with their source and licence. The lists of names live at the top of `packages/database/scripts/import-geo.mjs`; only coordinates, heights and geometry come from the data. Anything OpenStreetMap does not have is reported rather than invented. To re-import just some sections, set `GEO_ONLY`, e.g. `GEO_ONLY=lakes,passes pnpm db:import-geo`. It can take a few minutes because the public Overpass server is rate limited, and it is safe to re-run. Credit to these sources is shown on the map.

After importing, compute the trail elevation profiles (highest point, ascent and descent, and the chart data):

```powershell
pnpm db:build-profiles
```

This reads open elevation tiles for each trail, joins the OpenStreetMap ways into continuous sections, and stores a profile per section. Re-run it whenever trails are re-imported.

## Admin panel

Add and edit treks, permits, costs, itinerary days, stays and trail conditions at **/admin**, and upload a photo with its credit from a trek's edit page. Only the emails listed in `ADMIN_EMAILS` in `.env` can use it. Sign in with the normal email link (in development, open the link from Mailpit at http://localhost:8025), then use "Open the admin panel" on your adventures page. Every figure needs a source link and the date you checked it, and the server enforces that.

Production note: `ADMIN_EMAILS` and a real SMTP server must be configured on the server, otherwise nobody can sign in as admin (it fails closed).

## Durations, permits and costs (CSV import, optional)

These come from CSV files you fill in, and every row must have a source name, a source link and a verified date. See `packages/database/data/README.md` for the columns and rules, then:

```powershell
pnpm db:import-trek-data --dry-run   # validate only
pnpm db:import-trek-data             # validate, then import (all or nothing; never deletes)
pnpm db:import-trek-data --prune     # also delete rows that are not in the files
```

Nothing is imported if any row is invalid. The trail card shows each figure with its source and check date, plus a difficulty estimate computed from altitude, duration and high passes, with its working shown.

The map's terrain is not stored in the database. The browser downloads open elevation tiles (SRTM and GMTED2010 data, via the public AWS Terrain Tiles bucket) and shades them into relief with snow caps above the snow line. This means the map needs an internet connection to show terrain, and the visitor's browser contacts that bucket directly.

## Itineraries, stays and conditions

```powershell
pnpm db:import-itinerary                           # packages/database/data/itinerary.json
pnpm db:import-stays-conditions                    # data/stays.json and data/conditions.json
pnpm db:import-stays-conditions --remove-samples   # delete every sample row before launch
```

Run the imports after the treks are imported. Each accepts `--dry-run`. Importing overwrites matching rows, including edits made to them in the admin panel. Rows marked as sample data are invented examples and are labelled as such on the site.

## Uploaded photos

Uploads are stored on local disk, outside git, so back that folder up with the database. Hosts without a persistent disk need object storage instead: replace `apps/api/src/modules/trek-photos/photo-storage.ts`. The bundled trek photos in `apps/web/public/treks` come from Wikimedia Commons, and their credits are in `apps/web/src/features/treks/data/trek-images.ts`.

## Prisma commands

Generate Prisma client:

```powershell
pnpm db:generate
```

Create or apply migrations:

```powershell
pnpm db:migrate
```

Open Prisma Studio:

```powershell
pnpm db:studio
```

## Run development servers

Start both apps together:

```powershell
pnpm dev
```

Start the frontend only:

```powershell
pnpm --filter web dev
```

Start the backend only:

```powershell
pnpm --filter api dev
```

Verify everything is up:

- Frontend: http://localhost:3000
- API: http://localhost:3001/health (returns `{"status":"ok","database":"up"}`)
- Database: `docker exec yompi-postgres pg_isready -U yompi_admin -d yompi_db`

## Checks

```powershell
pnpm build                     # build web + api
pnpm lint                      # eslint (web) + oxlint (api)
pnpm test                      # unit tests for the web app and the API (Vitest)
pnpm --filter api test         # API unit tests only
pnpm --filter web test         # web unit tests only
pnpm --filter api test:e2e     # API e2e tests (Vitest + supertest)
```

## Database notes

- The Docker service uses the `postgis/postgis:16-3.4` image.
- Prisma uses PostgreSQL with the PostGIS extension enabled. The initial migration also installed `postgis_topology`, `postgis_tiger_geocoder` and `fuzzystrmatch`. The schema no longer declares them, but they stay in existing databases and do no harm.
- Geometry columns use `Unsupported("geometry(...)")`, so Prisma can't read or write them directly. Spatial queries will go through raw SQL (`$queryRaw`).
- The schema is defined in `packages/database/prisma/schema.prisma`.

## Data and credit

Map data comes from OpenStreetMap contributors (ODbL) and geoBoundaries (CC BY 4.0), with open elevation tiles for terrain. Trek, permit and itinerary figures come from agency guides and official issuers, each linked and dated on the site. Always confirm permits, prices and conditions locally before you travel.
