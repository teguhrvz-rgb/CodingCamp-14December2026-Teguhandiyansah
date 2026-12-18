# Life Dashboard

A personal productivity dashboard built with pure HTML, CSS, and vanilla JavaScript — no frameworks, no build tools, no dependencies. Open `index.html` directly in any modern browser and it works.

---

## Features

| Panel | What it does |
|---|---|
| **Greeting** | Displays a live clock, today's date, and a time-aware greeting (Good Morning / Afternoon / Evening). Remembers your name across sessions. |
| **Focus Timer** | Pomodoro-style countdown timer. Configurable from 1 – 120 minutes. Plays an audio chime on completion and sends a browser notification if permission is granted. |
| **Quick Links** | Save and launch frequently visited URLs with a single click. Links persist in `localStorage` and can be deleted at any time. |
| **To-Do List** | Add, complete, edit, and delete tasks. Sort by date added, alphabetical order, or completion status. All tasks persist in `localStorage`. |
| **Theme Toggle** | Switch between light and dark mode. Preference is saved and restored on next visit. |

---

## Getting Started

1. Clone or download the repository.
2. Open `index.html` in Chrome, Firefox, Edge, or Safari.

No server required. No `npm install`. No build step.

---

## Project Structure

```
├── index.html        # Single-page markup
├── css/
│   └── style.css     # All styles, including light/dark themes and toast animations
└── js/
    └── app.js        # All application logic, organised into self-contained modules
```

---

## Technical Notes

- **Storage**: All user data (`tasks`, `quickLinks`, `theme`, `userName`, `timerDuration`) is stored in `localStorage`. Read calls are JSON-parse-guarded with per-key defaults; write calls are quota-guarded with a toast notification on failure.
- **Keyboard accessibility**: `Enter` submits forms, `Escape` cancels an active inline task edit, and focus returns to the input after every add or delete action.
- **No external dependencies**: The app uses only standard Web APIs (`localStorage`, `Notification`, `AudioContext`, `crypto.randomUUID` with a fallback).
- **Cross-browser**: Tested against Chrome, Firefox, Edge, and Safari. Safari-specific fallbacks are in place for `webkitAudioContext`.

---

## Author

Teguhandiyansah — CodingCamp, December 2026
