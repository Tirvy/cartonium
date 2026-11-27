# Dockerfile

# glibc-based image so the embedded PostgreSQL binaries can run.
FROM node:20-slim

# ARGS for runtime configuration
ARG NUXT_BOT_TOKEN
ARG NUXT_BOT_LOGER_TOKEN
ARG NUXT_BOT_LUBA_TOKEN
ARG NUXT_BOT_LUBA_SPREADSHEET

# ARGS for docker build
ARG GOOGLE_CREDS_URL
ARG NITRO_PORT=3000

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends wget ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Getting gcreds
RUN if [ -n "$GOOGLE_CREDS_URL" ]; then wget -O creds.json "$(echo $GOOGLE_CREDS_URL | tr -d \')"; fi

# Install dependencies
COPY package.json package-lock.json ./
RUN NODE_OPTIONS=--max_old_space_size=950 npm ci

# Copy the rest of the application files
COPY . .

# Build the application
RUN NODE_OPTIONS=--max-old-space-size=950 npm run build

# Embedded Postgres refuses to run as root.
RUN groupadd -r cartonium \
    && useradd -r -g cartonium cartonium \
    && mkdir -p /app/.data \
    && chown -R cartonium:cartonium /app

ENV NODE_ENV=production
ENV NITRO_PORT=$NITRO_PORT
EXPOSE $NITRO_PORT

USER cartonium

CMD ["node", ".output/server/index.mjs"]
