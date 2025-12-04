FROM node:20-bookworm-slim AS base
WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Build application (client + server bundle)
COPY . .
RUN npm run build

FROM node:20-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production

# Only install production dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Bring over compiled output and required assets
COPY --from=base /app/dist ./dist
COPY --from=base /app/fixtures ./fixtures
COPY --from=base /app/corpus ./corpus
COPY --from=base /app/attached_assets ./attached_assets

# Expose the API port
EXPOSE 5000

CMD ["node", "dist/index.js"]
