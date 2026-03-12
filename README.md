# 🍅 Pomodoro Timer

A clean, minimal pomodoro timer web app with a circular progress ring, session tracking, and sound notifications.

## Features

- **25-minute work sessions** with 5-minute breaks (configurable)
- **Circular progress ring** with smooth animation and color-coded states (red for work, green for break)
- **Start / Pause / Reset** controls
- **Session counter** — tracks completed pomodoros and total focus minutes
- **Sound notification** — pleasant chime when a session ends (Web Audio API, no external files)
- **Auto-start breaks** — break timer begins automatically after a work session
- **Settings panel** — adjust work and break durations
- **Responsive design** — works on desktop and mobile
- **Dark theme** — easy on the eyes during long focus sessions
- **Tab title updates** — see remaining time in your browser tab

## Usage

Open `index.html` in any modern browser. No build tools or dependencies required.

1. Click **Start** to begin a 25-minute focus session
2. The progress ring fills as time passes
3. When the timer ends, you'll hear a notification chime
4. A 5-minute break starts automatically
5. After the break, click Start again for another session

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- No frameworks, no dependencies, no build step

## Customization

Click **Settings** below the stats to adjust work and break durations.

---

*Built by [Project Foundry](https://github.com/WARLAB01) ⚡*
