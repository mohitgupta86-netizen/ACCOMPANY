# ACCOMPANY

A mobile-friendly, voice-first demo that helps senior citizens plan an outing with a fictional companion. This is a hackathon prototype: it creates local demo bookings only, takes no payment, and does not provide medical care.

See [PROJECT_GUIDE.md](PROJECT_GUIDE.md) for step-by-step run instructions, the submission checklist, architecture diagrams, and a plain-language file guide.

## Start the app

Run the full app with Docker Compose:

```sh
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000). No API keys, backend service, or `.env` file are required.

For local frontend development, install Node.js 20 or newer and run:

```sh
npm install
npm run dev
```

## Demo journey

1. Choose English or हिन्दी, then speak, type, or choose an outing shortcut.
2. Add the date, companion language, destination, meeting time and place, duration, and any assistance notes.
3. Review the details, compare the three fictional companions, and select one.
4. Confirm the demo booking explicitly, advance its status with the labelled controls, then optionally leave a rating.

The sample companion profiles and ₹200/hour rate are illustrative. Booking and language preferences are stored in browser local storage on the current device.

## Voice and fallback behavior

The app uses browser speech recognition and speech synthesis when the browser exposes them. Recognition behavior and Hindi or mixed-language accuracy depend on the browser, operating system, and selected language. Text entry and touch controls remain available. External Wispr Flow dictation may fill the text input when the user has it available; the app does not claim or use a Wispr API integration.

The prototype does not connect to real companions, perform identity or safety screening, process payment, send notifications, geocode addresses, or make bookings with service providers. Never treat a fictional profile or demo status as a real-world service confirmation.

## Run in Docker

Docker Compose builds the Vite app in a Node container stage and serves the generated static site with Nginx. The host port is `3000`; the container listens on port `80`.
