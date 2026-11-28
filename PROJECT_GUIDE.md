# ACCOMPANY — project and submission guide

This guide explains how to run the demo, what to show, how the pieces fit together, and what is in the repository.

## 1. Run the app

### What you need

- Docker Desktop installed and running. On Windows, use Linux containers.
- An internet connection for the first Docker build to download the base images and npm packages.
- A browser. Voice recognition depends on the browser and device; typing and touch are always available.

### Start from GitHub

The working prototype is on the public `dev` branch:

```sh
git clone --branch dev https://github.com/mohitgupta86-netizen/ACCOMPANY.git accompany
cd accompany
docker compose up --build
```

On Windows PowerShell, if Git has a certificate error, use Windows' trusted certificate store for the clone:

```powershell
git -c http.sslBackend=schannel clone --branch dev https://github.com/mohitgupta86-netizen/ACCOMPANY.git accompany
Set-Location .\accompany
docker compose up --build
```

Keep the terminal open while the app is running. Open [http://localhost:3000](http://localhost:3000). Docker maps your computer's port `3000` to Nginx's port `80` inside the container.

To stop the app, press **Ctrl+C** in the terminal. If needed, run `docker compose down` from the project folder.

### Windows and OneDrive note

Clone the repository into a normal local folder such as `C:\Users\<your-name>\accompany`, outside OneDrive. In this project, Docker could not read the `Dockerfile` when the build context was inside a OneDrive folder. A fresh clone outside OneDrive fixed the build.

### Try the booking journey

1. Choose **हिन्दी** or **EN**.
2. Start a visit by voice, text, or an outing shortcut. For example: `कल सुबह बैंक जाना है। हिंदी बोलने वाला साथी चाहिए।`
3. Give the bank or branch, meeting time, pickup place, duration, and any assistance note as the app asks for them.
4. Review the summary. Select a fictional companion and explicitly confirm the demo booking.
5. Use the labelled controls to move through **Confirmed**, **Companion arrived**, **Outing in progress**, and **Completed**. Leave an optional rating.
6. Choose **Plan another visit** to start a fresh demo booking. The active language and booking are otherwise saved in that browser.

For a voice test, allow microphone access when the browser asks. If recognition is unavailable or inaccurate, type the same answers. Wispr Flow can dictate into the text box when available; this app does not connect to a Wispr API.

## 2. What to submit

The rules you shared ask for:

1. **Public GitHub code.** Include `docker-compose.yml`; the app must start without secrets and show its real screen. This project uses no environment variables, so it needs no `.env` file or `.env.example`.
2. **Demo video.** Upload a public or unlisted YouTube video of three minutes or less. Show the app running and complete one booking journey.
3. **Pitch deck PDF.** Include text about the problem and solution, target users and their potential number, service/model dependencies and fallback plan, and the launch plan.
4. **Live link (optional).** Host the app yourself if you want to offer one; it is not required.

### Important branch check before submission

The completed prototype is currently on `dev`. The repository's default branch is `main`. Before submitting, either merge `dev` into `main` or make sure the submission explicitly links to the `dev` branch. Otherwise a reviewer who opens or clones the default branch may not get this version.

### A simple three-minute demo outline

- **0:00–0:20:** Introduce the problem and ACCOMPANY.
- **0:20–1:20:** Show the Hindi booking request, the questions, and the summary updating.
- **1:20–2:10:** Show the three fictional companion cards, selection, and explicit confirmation.
- **2:10–2:45:** Advance the demo status and show the optional rating.
- **2:45–3:00:** State clearly that profiles, prices, and bookings are demo-only; mention the typing fallback.

For the pitch deck, do not invent a market-size number. Add a sourced estimate for the audience you choose, and name the first group or channel you plan to reach.

## 3. How the prototype works

### Functional picture

```mermaid
flowchart TD
    U[Senior user] --> I[Voice, typing, touch shortcuts, or external Wispr dictation]
    I --> T[Transcript text in the app]
    T --> P[Rule-based phrase and detail parser]
    P --> F[Conversation flow asks for the next missing detail]
    F <--> S[Booking and language saved in browser local storage]
    F --> R[Review and editable booking summary]
    R --> M[Sort three fictional companion profiles by language]
    M --> C[User selects and explicitly confirms]
    C --> L[Demo trip status, cancellation, optional rating]
    F --> O[Transcript on screen and browser speech playback]
    R --> O
    M --> O
    L --> O
```

In plain terms: the app receives words, fills known fields, asks one question for the next missing field, and shows the booking as it builds. It does not confirm a booking until the user explicitly confirms.

### Technical picture

```mermaid
flowchart LR
    DOCKER[Docker Compose] --> NODE[Node build stage: npm install and Vite build]
    NODE --> DIST[Static files in dist]
    DIST --> NGINX[Nginx runtime container]
    NGINX -->|host port 3000 to container port 80| BROWSER[User's browser]
    subgraph BrowserApp[App running in the browser]
      UI[React + TypeScript UI]
      SR[Browser speech recognition]
      PARSE[Rule-based conversation logic]
      STORE[localStorage]
      TTS[Browser speech synthesis]
      UI <--> SR
      UI --> PARSE
      PARSE <--> STORE
      PARSE --> UI
      UI --> TTS
    end
    BROWSER --> UI
```

The `Dockerfile` uses Node to build the React site, then copies the built files into Nginx. Docker Compose starts that Nginx container and exposes it on `localhost:3000`. There is no application server behind the page.

### What we used

- **React and TypeScript** for the screen and interaction logic.
- **Vite** to develop and build the static web app.
- **Browser speech recognition** for microphone input when supported; **browser speech synthesis** for spoken replies.
- **Rule-based parsing**, using known words and patterns for outing purpose, relative date, companion language, time, and other requested fields.
- **Browser local storage** for the selected interface language, current booking, and current conversation step.
- **Three fixed fictional companion profiles** and a demo rate of ₹200 per hour. Matching sorts profiles to prioritize the requested language.
- **Docker Compose and Nginx** to provide a one-command start and serve the built app.

### What we did not use

- **No LLM or AI model.** The app does not send a prompt to OpenAI, Google, or another model. The phrase parser is a small set of deterministic rules, not general-purpose language understanding. It handles expected demo phrases and asks for clarification when it cannot recognize one.
- **No Wispr Flow API.** Wispr Flow is an optional external way to dictate into the text field.
- **No backend, server database, or account system.** Booking data stays in local storage in that browser on that device.
- **No real companion search, booking provider, safety screening, payment, notification, or address lookup.** Profiles and status changes are fictional demo data. The service is non-medical.

Browser speech behavior and audio processing depend on the browser and device. If speech recognition is unavailable, the user can type or use touch controls. Do not describe the prototype as having universal Hindi, dialect, or accent recognition.

## 4. What each committed file does

| File | In simple terms |
| --- | --- |
| `src/App.tsx` | The main app: screens, conversation steps, phrase parsing, matching, demo status, speech controls, and local saving. |
| `src/main.tsx` | Starts React and loads the app's styles. |
| `src/styles.css` | Colors, layout, readable controls, and mobile styling. |
| `src/vite-env.d.ts` | TypeScript declarations needed for Vite and CSS imports. |
| `index.html` | The web page shell that React fills in. |
| `package.json` | Names the app, lists its libraries, and defines `dev` and `build` commands. |
| `package-lock.json` | Locks the exact npm dependency versions for repeatable installs. |
| `vite.config.ts` | Configures Vite to build the React app. |
| `tsconfig.json` | TypeScript settings for the app. |
| `tsconfig.node.json` | TypeScript settings reserved for Node-side configuration. |
| `Dockerfile` | Builds the app with Node, then serves it with Nginx. |
| `docker-compose.yml` | Starts the container and maps port `3000` on the computer to port `80` in the container. |
| `.dockerignore` | Keeps Git metadata, installed packages, and build output out of the Docker build context. |
| `.gitignore` | Keeps local dependencies, build files, and `.env` out of Git. |
| `README.md` | The short project overview and quick start. |
| `PROJECT_GUIDE.md` | This run, submission, architecture, and file guide. |

### Recent prototype commits on `dev`

- `abfad0a` — initial working prototype and Docker setup.
- `65d94a9` — fixed relative dates such as “कल”.
- `13be894` — made a new demo booking start a fresh flow.
- `b81d48a` — fixed recognition of Hindi companion-language answers.
