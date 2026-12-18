# Hanzi Garden

Study Mandarin with Pinyin, Khmer and English. The HSK 1 course includes 15 lessons, audio, writing practice and quizzes.

The app uses the Next.js App Router, React, TypeScript and SQLite. Docker runs the complete app on your computer.

## Update an existing installation

From the repository root in CMD, with Docker Desktop running, use

```bat
git pull --ff-only origin main
docker compose up --build -d --wait
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/). This replaces the old server while keeping the same Docker volume, student profile and browser cache. Wait for any pending changes to save before updating. Keep your original project name if you previously set one with `-p`.

## Run on Windows with Docker Desktop

1. Install [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) if needed. Open it and wait for the Linux engine to start.
2. [Download the project ZIP](https://github.com/Reach-11/hanzi-garden/archive/refs/heads/main.zip) and extract it, or use your existing Git checkout.
3. Double-click **Start-Hanzi-Garden-Docker.cmd** in the top folder. It builds the image, waits for the app and opens [http://127.0.0.1:3000/](http://127.0.0.1:3000/).

The first build downloads Node.js 24 and installs the locked dependencies inside Docker. Later builds can reuse that layer. You can keep Node.js 20 on Windows. The final container contains the standalone Next.js server, course assets and SQLite support.

## Run with a terminal

From the folder containing `compose.yaml`, run the following command. You can close the terminal once the service is healthy.

```sh
docker compose up --build -d --wait
```

Use **[http://127.0.0.1:3000/](http://127.0.0.1:3000/)** in your browser. The app checks that exact address, so using `localhost` can give a 403 error. The port is published only on the local computer. All browsers on this PC share one study profile.

| Task | Command |
| --- | --- |
| Check the service | `docker compose ps` |
| See recent logs | `docker compose logs --tail 30 garden` |
| Stop studying | `docker compose stop` |
| Start again | `docker compose up -d --wait` |
| Rebuild after pulling changes | `docker compose up --build -d --wait` |

### If port 3000 is in use

In Windows Command Prompt, use the same port for the browser and the container. Compose applies the setting to both.

```bat
set "HANZI_PORT=3100"
docker compose up --build -d --wait
```

Open [http://127.0.0.1:3100/](http://127.0.0.1:3100/). The setting applies to the current CMD window.

### Saved progress

Answer a question and wait for **Saved on this computer** before stopping. The Docker volume `hanzi-garden_progress` holds `progress.sqlite`. It survives rebuilds and `docker compose down`. Avoid `docker compose down -v` because that removes the volume and its saved progress.

A fresh Docker installation uses a separate database from an earlier native Windows installation or online account. Anyone who can open this local server shares the same profile. Keep it on your PC.

## Development

The [project guide](hanzi-garden-hsk1/README.md) covers the routes, TypeScript components, tests, database and course credits. The original standalone Node.js app is available in [the previous revision](https://github.com/Reach-11/hanzi-garden/tree/b9203ab93926e98f53f0945e0107ecb78136f38d).
