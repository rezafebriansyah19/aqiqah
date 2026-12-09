FROM node:22.18.0-bookworm-slim

WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN npm ci

COPY apps/api apps/api
COPY packages/shared packages/shared
WORKDIR /app/apps/api
USER node
EXPOSE 4000
CMD ["node", "src/server.js"]
