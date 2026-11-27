# Cartonis - a site for your boardgame club to organize games and events

AI / contributor docs: [AGENTS.md](AGENTS.md) · [CODE_MAP.md](CODE_MAP.md) · [docs/](docs/) · env: [docs/env.md](docs/env.md)

## Setup

Install dependencies:

```bash
npm install
```

Copy the env template and fill in the Telegram values:

```bash
cp .env.dist .env
```

### Database

No database server needs to be installed. On startup the app launches an
embedded PostgreSQL instance (data in `.data/pg`, port `5433`) and applies
`db/schema.sql` automatically.

To use an external PostgreSQL instead, set `DATABASE_URL` in `.env`. If the URL
is unreachable the app logs a warning and falls back to the embedded database.

Reset the local database by deleting `.data/pg` while the server is stopped.

Create an email/password user (for admin access or local testing):

```bash
npm run db:create-user -- --email admin@example.com --password secret --name "Admin"
```

## Development Server

Start the development server on `http://localhost:80` (`nuxt.config.ts` binds port 80 for Telegram Login; use admin privileges on Windows if needed):

```bash
npm run dev
```

## Production

Build the application:

```bash
npm run build
node .output/server/index.mjs
```

Set `NUXT_SESSION_PASSWORD` (32+ characters) in production. The embedded
database expects `db/schema.sql` to be present next to the project root (run
from the project directory, as above).

Preview locally:

```bash
npm run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

Docker (optional; the embedded database needs a glibc-based image):

```bash
docker build . -t cartonis -f Dockerfile
docker run -p 80:3000 --env-file .env -d cartonis

# build Docker locally (mac)
sh execs/docker-builder.sh
```

## i18n

Translations use nuxt-translation-manager. To edit/add translations edit file "i18n/locales/translations.csv". I'm using the vscode extension to do it easier.

To use translation texts in pages use

```
{{ $t('greet.hello_world') }}
```

```javascript
```

And remember! If you use translations inside `<script>` - make them computable so they change when user switches locale.
