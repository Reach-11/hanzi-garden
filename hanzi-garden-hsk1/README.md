# Hanzi Garden · HSK 1

Learn Mandarin using Khmer, English, Pinyin and audio. The 15 lessons contain 200 flashcards, 197 character demonstrations and 390 scored questions. The course opens at Lesson 2 with Lesson 1 available for review.

## Start with Docker Desktop

Open the repository's top folder and double-click **Start-Hanzi-Garden-Docker.cmd**.
Alternatively, run `docker compose up --build -d --wait` from the folder containing
`compose.yaml` and open [http://127.0.0.1:3000/](http://127.0.0.1:3000/).
Docker supplies Node.js 24 and stores progress in its own volume.
See the [Docker instructions](../README.md) for details.

## Start on Windows 11 without Docker

1. Install [Node.js 24](https://nodejs.org/en/download) with npm. Reopen your terminal after installation.
2. Extract the whole ZIP. Open the folder that contains this README and `package.json`.
3. Double-click **Start-Hanzi-Garden.cmd**. Keep the terminal window open while studying.
4. Visit [http://127.0.0.1:3000/](http://127.0.0.1:3000/) if the browser does not open automatically. Press **Ctrl+C** in the terminal to stop.

You can also open PowerShell in the project folder and run these commands. The same commands work on macOS and Linux.

```powershell
node --version
node local/server.mjs
```

`npm start` and `npm run dev` start the same server. The local app uses only built-in Node.js modules. Skip `npm install`. The dependencies in the lockfile support the separate hosted build.

**ចាប់ផ្តើមរៀន** ដំឡើង Node.js 24 រួចពន្លាឯកសារ ZIP។ ចុចពីរដងលើ **Start-Hanzi-Garden.cmd** ហើយបើក **http://127.0.0.1:3000/** ។ ជ្រើស **ខ្មែរ** → **Pinyin** → **មូលដ្ឋាន** ដើម្បីស្ដាប់ និងហាត់សំឡេង។ វឌ្ឍនភាពនេះរក្សាទុកក្នុងកុំព្យូទ័ររបស់អ្នក។

## Check your first session

- Select **Pinyin → Basics** and tap **b ≈ ប៉**, **p ≈ ផ** and **Hear both**. Try **Test your ear** for unscored practice.
- In **Flashcards**, tap the Khmer cue to hear individual syllables. **Grammar**, **Sentences** and **Chat** share examples for the current lesson.
- Answer one scored question. Wait for **Saved on this computer**, restart the server and open the same address. Go to **Review** to repeat incorrect answers.
- For **Speak**, allow microphone access in your browser. Recordings are temporary. The included MP3 examples work without a microphone or internet connection.

## Save and back up your work

The local server uses a single profile for browsers on this PC. It listens only at 127.0.0.1. Keep this server on your own computer. Anyone on that computer who can reach the running server can use the local profile.

| System | Where progress lives |
| --- | --- |
| Windows | `%USERPROFILE%\.hanzi-garden-hsk1\progress.sqlite` |
| macOS and Linux | `~/.hanzi-garden-hsk1/progress.sqlite` |
| Private online course | Its own authenticated database, shared across signed-in devices |

The local profile starts fresh. The app also caches changes in your browser. To back up the local profile, wait for saving to finish, stop the server and copy the SQLite file to a private location. To restore it, close the server and browser tabs, preserve a copy of the current database and put your backup at the path above. Open a fresh browser profile if you see a stale local cache. Cloud progress, personal recordings, credentials and the original book PDFs are excluded from the source.

## Put the extracted release on GitHub

This step is optional for studying. It is only for the original ZIP, before editing files. If the repository has already been populated, use the clone instructions below.

1. Install [Git for Windows](https://git-scm.com/download/win) and [GitHub CLI](https://cli.github.com/). Open a new terminal.
2. Double-click **Publish-to-GitHub.cmd** or run `node local/publish.mjs` from this folder. If prompted by GitHub, sign in as **Reach-11** in the browser. Keep credentials and sign-in codes private.
3. The helper checks the original file hashes, creates **Reach-11/hanzi-garden-hsk1** privately when needed, and verifies the uploaded commit. It stops for another account, a public destination or an existing history. It will never force-push. If interrupted, confirm the repository's status before retrying.
4. After success, the extracted folder is your Git working copy. For future edits, use normal Git commands. Check `git status` and stage only the files you want to share.

The ZIP-only file `local/release-files.json` lists checksums for the first upload. The local app and tests work without it.

## Clone an existing private copy

With Git, GitHub CLI and Node.js 24 installed, sign in if needed. Start from a folder that does not already contain the project.

```powershell
gh auth login
gh repo clone Reach-11/hanzi-garden-hsk1
cd hanzi-garden-hsk1
npm start
```

To run it again later, open that folder and use `npm start`. If PowerShell blocks npm.ps1, use `npm.cmd start` or `node local/server.mjs`. If port 3000 is occupied, use the following in PowerShell and open the address the server prints.

```powershell
$env:HANZI_PORT = "3100"
node local/server.mjs
```

## Edit and test

Change a file, save it and refresh the page. Restart the server after editing the HTML shell or backend. To verify your changes, run `npm test`. Tests use a temporary local database and leave your study profile untouched.

| Files | Purpose |
| --- | --- |
| `local/server.mjs` | Local Node HTTP server and SQLite adapter |
| `shell.html`, `public/app.js`, `public/style.css` | Page shell, interactions and layout |
| `public/content.js`, `public/course.js` | Lessons, flashcards and quizzes |
| `public/pinyin.js`, `public/phonetics.js`, `public/audio/` | Sound chart, Khmer reading cues and audio |
| `public/khmer.js`, `public/learn.js`, `public/dialogues.js` | Khmer interface, dictionary, grammar and speaking activities |
| `public/strokes.js` | Character paths and writing data |
| `public/sync.js`, `app/api/progress/store.ts`, `drizzle/` | Progress merging, storage logic and schema |
| `app/`, `worker/`, `scripts/`, `vite.config.ts` | Original hosted app routes and build tooling |
| `tests/` | Local HTTP, learning and sync checks |

### Hosted version

The original hosted version uses a managed Worker, a D1 binding named DB, and a verified user identity provided by its hosting service. The hosting project ID and live data are deliberately excluded. Keep the local HTTP server private. An internet deployment must authenticate the user and supply a verified identity before calling the hosted progress handler. Changes pushed to GitHub do not automatically update the existing private site.

### Materials and credits

The study sequence follows the learner's HSK Standard Course 1 Student Book, Workbook and Character Book. The practice dialogues, sentence tasks, quizzes, Khmer sound guides and explanations were prepared for this app. Khmer cues approximate Mandarin sounds. Listen to the recordings for tones. The MP3s are study examples based on the Pinyin sound collection, separate from textbook audio. See **Study sources** in the app and `public/licenses/` for third-party notices for audio, stroke data, fonts and icons. The garden illustration was AI-generated. Keep this personal course private.
