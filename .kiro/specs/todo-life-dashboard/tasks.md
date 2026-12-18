# Implementation Plan: Todo List Life Dashboard

## Overview

Build the complete Todo List Life Dashboard as three files (`index.html`, `css/style.css`, `js/app.js`). Work proceeds in three waves: scaffold the HTML/CSS/JS shells first, then implement each of the five modules in parallel, then add cross-cutting error guards and browser compatibility verification.

## Tasks

- [x] 1. Project scaffolding
  - [x] 1.1 Create `index.html` with semantic HTML skeleton: `<header>`, greeting section, timer section, todo section, quick-links section, and theme toggle button
    _Requirements: 6.1_
  - [x] 1.2 Create `css/style.css` with CSS custom properties for light theme, `[data-theme="dark"]` overrides, base typography, layout grid, and responsive breakpoints
    _Requirements: 5.2, 5.3, 6.1_
  - [x] 1.3 Create `js/app.js` with module stubs (ThemeModule, GreetingModule, TimerModule, TodoModule, QuickLinksModule) initialized on `DOMContentLoaded`
    _Requirements: 6.2, 6.5_

- [x] 2. ThemeModule
  - [x] 2.1 Implement `ThemeModule.apply(theme)` — sets `body[data-theme]` and updates toggle button label/icon
    _Requirements: 5.2, 5.3_
  - [x] 2.2 Implement `ThemeModule.init()` — reads `localStorage["theme"]`, defaults to `"light"`, calls `apply()`
    _Requirements: 5.5, 5.6_
  - [x] 2.3 Implement `ThemeModule.toggle()` — flips theme, persists to `localStorage["theme"]`
    _Requirements: 5.1, 5.4_

- [x] 3. GreetingModule
  - [x] 3.1 Implement `GreetingModule.getGreeting(h)` — pure function returning the correct string for hour h (0-23), covering all four time ranges
    _Requirements: 1.3, 1.4, 1.5, 1.6_
  - [x] 3.2 Implement `GreetingModule.tick()` — updates time (HH:MM:SS), date (human-readable), and greeting text in the DOM every second
    _Requirements: 1.1, 1.2, 1.7, 1.8_
  - [x] 3.3 Implement `GreetingModule.saveName(name)` — trims input, writes to `localStorage["userName"]`, re-renders greeting suffix
    _Requirements: 1.9, 1.10_
  - [x] 3.4 Implement `GreetingModule.init()` — reads saved name, calls `tick()`, starts `setInterval(tick, 1000)`
    _Requirements: 1.1, 1.7, 1.8_

- [x] 4. TimerModule
  - [x] 4.1 Implement `TimerModule.formatTime(s)` — pure function returning zero-padded `"MM:SS"` for any integer s in [0, 7200]
    _Requirements: 2.2_
  - [x] 4.2 Implement `TimerModule.setDuration(min)` — validates range 1–120, persists to `localStorage["timerDuration"]`, resets remaining, updates display
    _Requirements: 2.7, 2.8, 2.10_
  - [x] 4.3 Implement `TimerModule.tick()` — drift-corrected decrement using `Date.now()`; calls `onComplete()` when remaining hits 0
    _Requirements: 2.9_
  - [x] 4.4 Implement `TimerModule.onComplete()` — stops timer, fires `Notification` API alert (or beep fallback)
    _Requirements: 2.6_
  - [x] 4.5 Implement `TimerModule.start()`, `stop()`, `reset()` — manage `setInterval`, button states, and remaining time
    _Requirements: 2.3, 2.4, 2.5_
  - [x] 4.6 Implement `TimerModule.init()` — reads `localStorage["timerDuration"]` (default 25), renders initial display, wires buttons and duration input
    _Requirements: 2.1, 2.8_

- [x] 5. TodoModule
  - [x] 5.1 Implement `TodoModule.validate(title, excludeId?)` — returns `{ ok, error }` for empty-string and duplicate-title cases
    _Requirements: 3.3, 3.4, 3.9_
  - [x] 5.2 Implement `TodoModule.save()` and `TodoModule.load()` — serialize/deserialize task array and sort order to/from `localStorage`
    _Requirements: 3.5, 3.12, 3.13_
  - [x] 5.3 Implement `TodoModule.addTask(title)` — trims title, calls validate, generates ID via `crypto.randomUUID()`, appends task object, saves, renders
    _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 5.4 Implement `TodoModule.render()` — applies current sort comparator, clears list DOM, injects task rows with checkbox, edit button, delete button
    _Requirements: 3.6, 3.11_
  - [x] 5.5 Implement `TodoModule.toggleTask(id)` — flips `completed`, saves, renders
    _Requirements: 3.7_
  - [x] 5.6 Implement `TodoModule.editTask(id, title)` — inline edit flow: show text input in row, on confirm call validate (with excludeId), save, render
    _Requirements: 3.8, 3.9_
  - [x] 5.7 Implement `TodoModule.deleteTask(id)` — removes task from array, saves, renders
    _Requirements: 3.10_
  - [x] 5.8 Wire sort controls — on change persist sort key to `localStorage["taskSort"]`, re-render
    _Requirements: 3.11, 3.12_
  - [x] 5.9 Implement `TodoModule.init()` — calls load, wires add form (Enter key + button), wires sort select, renders
    _Requirements: 3.1, 3.13_

- [x] 6. QuickLinksModule
  - [x] 6.1 Implement `QuickLinksModule.validateUrl(url)` — returns true only if URL starts with `http://` or `https://`
    _Requirements: 4.2_
  - [x] 6.2 Implement `QuickLinksModule.save()` and `QuickLinksModule.load()` — serialize/deserialize links array to/from `localStorage["quickLinks"]`
    _Requirements: 4.3, 4.6_
  - [x] 6.3 Implement `QuickLinksModule.addLink(label, url)` — validates URL, generates ID, appends link object, saves, renders
    _Requirements: 4.1, 4.2, 4.3_
  - [x] 6.4 Implement `QuickLinksModule.render()` — clears panel, renders each link as a `<button>` with delete icon; button click opens URL in new tab
    _Requirements: 4.4, 4.5_
  - [x] 6.5 Implement `QuickLinksModule.deleteLink(id)` — removes from array, saves, renders
    _Requirements: 4.5_
  - [x] 6.6 Implement `QuickLinksModule.init()` — calls load, wires add form, renders
    _Requirements: 4.6_

- [x] 7. Cross-cutting polish
  - [x] 7.1 Add `localStorage` write guard (`try/catch` on every `setItem`) with toast notification on quota error
    _Requirements: 6.3_
  - [x] 7.2 Add `localStorage` read guard — catch JSON parse errors and fall back to module defaults
    _Requirements: 6.3_
  - [x] 7.3 Verify the app opens and runs correctly from `index.html` in Chrome, Firefox, Edge, and Safari with no console errors
    _Requirements: 6.3, 6.4_
  - [x] 7.4 Add keyboard accessibility — `Enter` submits add forms, `Escape` cancels inline task edit, focus management after add/delete
    _Requirements: NFR-1_

## Notes

- Task 7.4 is optional (marked `*`) but recommended for accessibility.
- All modules in wave 1 are independent and can be developed in parallel.
- Open `index.html` directly in a browser to run — no server or build step needed.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "3.1", "3.2", "3.3", "3.4", "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "6.1", "6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 2, "tasks": ["7.1", "7.2", "7.3", "7.4"] }
  ]
}
```
