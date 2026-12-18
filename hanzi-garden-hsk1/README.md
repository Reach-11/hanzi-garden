# Hanzi Garden · HSK 1

Learn Mandarin using Khmer, English, Pinyin and audio. The 15 lessons contain 200 flashcards, 197 character demonstrations and 390 scored questions. The course opens at Lesson 2 with Lesson 1 available for review.

## Start with Docker Desktop

Open the repository's top folder and double-click **Start-Hanzi-Garden-Docker.cmd**.
Alternatively, run `docker compose up --build -d --wait` from the folder containing
`compose.yaml` and open [http://127.0.0.1:3000/](http://127.0.0.1:3000/).
Docker supplies Node.js 24 and stores progress in its own volume.
See the [Docker instructions](../README.md) for details.

**ចាប់ផ្តើមរៀន** ដំឡើង Docker Desktop រួចពន្លាឯកសារ ZIP។ ចុចពីរដងលើ **Start-Hanzi-Garden-Docker.cmd** ហើយបើក **http://127.0.0.1:3000/** ។ ជ្រើស **ខ្មែរ** → **Pinyin** → **មូលដ្ឋាន** ដើម្បីស្ដាប់ និងហាត់សំឡេង។ វឌ្ឍនភាពនេះរក្សាទុកក្នុងកុំព្យូទ័ររបស់អ្នក។

## Check your first session

- Select **Pinyin → Basics** and tap **b ≈ ប៉**, **p ≈ ផ** and **Hear both**. Try **Test your ear** for unscored practice.
- In **Flashcards**, tap the Khmer cue to hear individual syllables. **Grammar**, **Sentences** and **Chat** share examples for the current lesson.
- Answer one scored question. Wait for **Saved on this computer**, restart the server and open the same address. Go to **Review** to repeat incorrect answers.
- For **Speak**, allow microphone access in your browser. Recordings are temporary. The included MP3 examples work without a microphone or internet connection.

## Develop with Next.js and TypeScript

For native development install Node.js 24 and npm. From this folder, run

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Stop Docker first if it already uses port 3000. To choose another development port, use `npm run dev -- --port 3100` and open `http://127.0.0.1:3100/`. Use the numeric loopback address for the progress API.

| Route or folder | Responsibility |
| --- | --- |
| `app/page.tsx` at `/` | Study workspace, lesson navigation and final review |
| `/course`, `/review`, `/progress` | Course map, mistakes and bookmarks, history and completion |
| `app/api/progress` | GET and PUT route handlers, SQLite persistence and stale-write detection |
| `components/` | React controls, vocabulary, quizzes, dialogues, recording and stroke animation |
| `lib/course.ts` and `data/` | English and Khmer content, lesson IDs, syllables and scoring inputs |
| `lib/progress.ts` and `lib/sync.ts` | Per-item changes, offline queue and recovery across tabs |
| `public/` | Audio, fonts, artwork and third-party licenses |

The normal production build uses `npm run build` and `npm start`. The Docker build sets `GARDEN_STANDALONE=1` to produce a minimal server bundle. Both builds run the same Next.js routes. This version targets local use and needs no cloud credentials.

## Test

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser tests start their own production server at port 3479 and use a temporary database. The Node tests check the course, saved activities, storage migration, request validation and conflicting writes.

## Progress and backup

The database uses the same `progress` table and `local-student` row as the previous release. Keep the same origin to reuse the browser cache. The server returns HTTP 409 with the latest data if a second tab tries to save an old revision. The client merges pending changes and retries.

| Installation | SQLite location |
| --- | --- |
| Docker Compose | `/home/node/.hanzi-garden-hsk1/progress.sqlite` inside the `progress` volume |
| Windows native | `%USERPROFILE%\.hanzi-garden-hsk1\progress.sqlite` |
| macOS or Linux native | `~/.hanzi-garden-hsk1/progress.sqlite` |

For Docker, wait for **Saved on this computer**, stop the service and copy the database from the stopped container to the folder above the repository. Use a fresh backup name each time. Run these commands from the repository root.

```sh
docker compose stop
docker compose cp garden:/home/node/.hanzi-garden-hsk1/progress.sqlite ../garden-backup.sqlite
docker compose start
```

For native development you can use `HANZI_DATA_DIR` to choose a separate storage directory. Stop the app before copying a database. Keep backups private. The audio recorder holds clips in memory and discards them when you leave a card.

### Materials and credits

The study sequence follows the learner's HSK Standard Course 1 Student Book, Workbook and Character Book. The practice dialogues, sentence tasks, quizzes, Khmer sound guides and explanations were prepared for this app. Khmer cues approximate Mandarin sounds. Listen to the recordings for tones. The MP3s are study examples based on the Pinyin sound collection, separate from textbook audio. See **Study sources** in the app and `public/licenses/` for third-party notices for audio, stroke data, fonts and icons. The garden illustration was AI-generated. Keep your saved progress and database backups private.
