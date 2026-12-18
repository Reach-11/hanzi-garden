FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production HOME=/home/node

# The local server uses Node's built-in SQLite and TypeScript support.
COPY local/server.mjs ./local/
COPY app/api/progress/store.ts ./app/api/progress/
COPY drizzle/0000_progress.sql ./drizzle/
COPY shell.html ./
COPY public/ ./public/

USER node
RUN mkdir -m 700 /home/node/.hanzi-garden-hsk1

EXPOSE 3000
CMD ["node", "local/server.mjs", "--docker"]
