FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 GARDEN_STANDALONE=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json next.config.ts ./
COPY app/ ./app/
COPY components/ ./components/
COPY data/ ./data/
COPY lib/ ./lib/
COPY public/ ./public/
RUN npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOME=/home/node NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone/ ./
COPY --from=build /app/.next/static/ ./.next/static/
COPY --from=build /app/public/ ./public/

USER node
RUN mkdir -m 700 /home/node/.hanzi-garden-hsk1
EXPOSE 3000
CMD ["node", "server.js"]
