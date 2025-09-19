# Stage 1: build deps & schema
FROM oven/bun:1.1.30-slim AS builder

WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile


COPY . .

RUN bun run drizzle-kit generate

ENTRYPOINT ["bun", "run", "drizzle-kit"]
# CMD ["push"]   # e.g., run migrations in prod
