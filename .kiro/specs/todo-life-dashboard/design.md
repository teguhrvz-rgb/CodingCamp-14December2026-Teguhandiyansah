# Design Document

## Overview

The Todo List Life Dashboard is a single-page web app delivered as three files: `index.html`, `css/style.css`, and `js/app.js`. There is no build step, no server, and no third-party dependency. All state is kept in `localStorage` and rendered through direct DOM manipulation. The app is organized into four functional modules — Greeting, Focus Timer, To-Do List, and Quick Links — plus a global Theme module that wraps them all.

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State storage | `localStorage` JSON blobs per module | Simple, synchronous, no server needed |
| Rendering | DOM manipulation via vanilla JS | No framework needed for this scale |
| Module boundary | One IIFE / object per feature in `app.js` | Keeps single-file constraint without coupling |
| Theme | CSS custom properties + `data-theme` on `<body>` | Zero-JS theme switching after initial load |
| Duplicate detection | Case-insensitive `.trim()` compare | Consistent with how users mentally identify tasks |
| Timer precision | `setInterval` at 1 000 ms with drift correction | Sufficient for a minute-level timer |

## Architecture

```mermaid
graph TD
  HTML[index.html] --> CSS[css/style.css]
  HTML --> JS[js/app.js]
  JS --> GreetingModule
  JS --> TimerModule
  JS --> TodoModule
  JS --> QuickLinksModule
  JS --> ThemeModule
  GreetingModule --> LS[(localStorage)]
  TimerModule --> LS
  TodoModule --> LS
  QuickLinksModule --> LS
  ThemeModule --> LS
```

The five modules are plain JavaScript objects initialized after `DOMContentLoaded`. They share no mutable state; each reads and writes its own `localStorage` key.

## File Structure

```
index.html
css/
  style.css        ← only CSS file
js/
  app.js           ← only JS file
```

## Components and Interfaces

### ThemeModule

Manages the `data-theme` attribute on `<body>` and the `localStorage` key `"theme"`.

```
ThemeModule.init()          → reads saved theme, applies it, wires toggle button
ThemeModule.toggle()        → flips between "light" and "dark", persists choice
ThemeModule.apply(theme)    → sets body[data-theme], updates toggle icon/label
```

**localStorage key:** `"theme"` — value `"light"` | `"dark"`

---

### GreetingModule

Renders live clock, date, greeting text, and custom name.

```
GreetingModule.init()           → reads saved name, starts clock tick
GreetingModule.tick()           → called every 1 000 ms; updates time, date, greeting
GreetingModule.getGreeting(h)   → pure function; returns greeting string for hour h
GreetingModule.saveName(name)   → trims, persists to localStorage, re-renders
```

**localStorage key:** `"userName"` — value: string

Greeting hour boundaries:

| Hour range | Greeting |
|------------|----------|
| 05 – 11 | Good Morning |
| 12 – 17 | Good Afternoon |
| 18 – 20 | Good Evening |
| 21 – 04 | Good Night |

---

### TimerModule

Manages a countdown timer with configurable duration.

```
TimerModule.init()              → reads saved duration, renders display, wires buttons
TimerModule.start()             → starts setInterval, disables Start, enables Stop
TimerModule.stop()              → clears interval, disables Stop, enables Start
TimerModule.reset()             → stops, restores remaining to configured duration
TimerModule.setDuration(min)    → validates (1–120), persists, resets timer
TimerModule.tick()              → decrements remaining; calls onComplete() at 0
TimerModule.onComplete()        → calls stop(), fires Notification API or beep
TimerModule.formatTime(s)       → pure; returns "MM:SS" string for s seconds
```

**localStorage key:** `"timerDuration"` — value: integer (minutes, 1–120)

**Drift correction:** Each tick records `Date.now()` and adjusts `remaining` by elapsed wall-clock seconds rather than a fixed 1-second decrement.

---

### TodoModule

Full CRUD task list with sorting and duplicate prevention.

```
TodoModule.init()               → loads tasks, renders list, wires form & sort controls
TodoModule.addTask(title)       → validates, checks duplicate, creates task object, saves, renders
TodoModule.editTask(id, title)  → validates, checks duplicate (excluding self), saves, renders
TodoModule.toggleTask(id)       → flips completed flag, saves, renders
TodoModule.deleteTask(id)       → removes from array, saves, renders
TodoModule.render()             → applies current sort, re-renders task list DOM
TodoModule.validate(title, excludeId?) → returns { ok, error }
TodoModule.save()               → writes tasks array + sortOrder to localStorage
TodoModule.load()               → reads from localStorage, populates tasks array
```

**localStorage key:** `"tasks"` — value: JSON array of Task objects
**localStorage key:** `"taskSort"` — value: `"date-asc"` | `"date-desc"` | `"alpha-asc"` | `"alpha-desc"` | `"completed-last"`

#### Task Object Schema

```json
{
  "id": "uuid-v4-string",
  "title": "string (trimmed)",
  "completed": false,
  "createdAt": 1700000000000
}
```

#### Sort Comparators

| Sort key | Logic |
|----------|-------|
| `date-asc` | `a.createdAt - b.createdAt` |
| `date-desc` | `b.createdAt - a.createdAt` |
| `alpha-asc` | `a.title.localeCompare(b.title)` |
| `alpha-desc` | `b.title.localeCompare(a.title)` |
| `completed-last` | `a.completed - b.completed` (false sorts before true) |

#### Duplicate Detection

Before adding or editing, `validate()` iterates the tasks array and compares `task.title.trim().toLowerCase()` against the candidate title (trimmed, lowercased). For edits, it skips the task being edited (`excludeId`).

---

### QuickLinksModule

User-defined URL shortcuts rendered as buttons.

```
QuickLinksModule.init()             → loads links, renders panel, wires add form
QuickLinksModule.addLink(label, url)→ validates URL scheme, adds to array, saves, renders
QuickLinksModule.deleteLink(id)     → removes from array, saves, renders
QuickLinksModule.validateUrl(url)   → returns true if url starts with http:// or https://
QuickLinksModule.render()           → clears panel, re-renders all link buttons
QuickLinksModule.save()             → writes links array to localStorage
QuickLinksModule.load()             → reads from localStorage
```

**localStorage key:** `"quickLinks"` — value: JSON array of Link objects

#### Link Object Schema

```json
{
  "id": "uuid-v4-string",
  "label": "string",
  "url": "string (http/https)"
}
```

---

## Data Models

All `localStorage` values are JSON strings. Keys and default values:

| Key | Default | Type |
|-----|---------|------|
| `"theme"` | `"light"` | `"light"` \| `"dark"` |
| `"userName"` | `""` | string |
| `"timerDuration"` | `25` | integer 1–120 |
| `"tasks"` | `[]` | Task[] |
| `"taskSort"` | `"date-asc"` | sort key string |
| `"quickLinks"` | `[]` | Link[] |

**ID generation:** A lightweight `crypto.randomUUID()` call (supported in all target browsers) is used to generate task and link IDs. Fallback: timestamp + Math.random() string for environments where `crypto.randomUUID` is unavailable.

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| Empty task title | Inline `<span class="error">` below input; submission blocked |
| Duplicate task title | Same inline span with duplicate-specific message |
| Invalid timer duration | Input border turns red; previous value retained; no save |
| Invalid Quick Link URL | Inline error below URL field; link not added |
| `localStorage` quota exceeded | `try/catch` around every `setItem`; toast notification with message |
| `localStorage` parse error | Default value used; corrupted key overwritten with default on next save |

---

## UI Layout

```mermaid
graph TD
  subgraph Dashboard
    Header["🌙/☀️ Theme Toggle · App Title"]
    Greeting["Greeting Panel\n(Time · Date · Greeting · Name Input)"]
    Middle["Focus Timer  |  Quick Links"]
    Todo["To-Do List\n(Add Form · Sort Controls · Task List)"]
  end
  Header --> Greeting --> Middle --> Todo
```

The layout uses CSS Grid / Flexbox. On wide screens the Focus Timer and Quick Links sit side-by-side. On narrow screens they stack.

---

## Theming

CSS custom properties are declared on `:root` and overridden under `[data-theme="dark"]`:

```css
:root {
  --bg: #f5f5f5;
  --surface: #ffffff;
  --text: #1a1a1a;
  --accent: #4f46e5;
  --border: #e0e0e0;
}
[data-theme="dark"] {
  --bg: #121212;
  --surface: #1e1e1e;
  --text: #e0e0e0;
  --accent: #818cf8;
  --border: #333333;
}
```

All components reference only these variables, so the toggle is instantaneous with no JavaScript loop.

---

## Testing Strategy

Because this project has no build step and no test runner, automated unit tests are out of scope. The following manual test plan covers every acceptance criterion:

| Area | Scenario | Expected |
|------|----------|----------|
| Greeting | Open at 09:00 | "Good Morning" shown |
| Greeting | Save name "Alex" | Greeting shows "Good Morning, Alex!" after reload |
| Timer | Default load | Displays "25:00" |
| Timer | Set duration 0 | Input rejected; 25 stays |
| Timer | Start → Stop → reset | Counts down, pauses, restores |
| Timer | Countdown reaches 0 | Stops; notification fires |
| Todo | Add "" | Inline error shown |
| Todo | Add "Buy milk" twice | Second rejected as duplicate |
| Todo | Edit to existing title | Rejected as duplicate |
| Todo | Sort A-Z | Tasks in alphabetical order |
| Todo | Reload | Tasks and sort order restored |
| Quick Links | Add without https | Rejected with inline error |
| Quick Links | Click button | URL opens in new tab |
| Theme | Toggle to dark | All backgrounds/foregrounds switch |
| Theme | Reload | Dark theme persists |

---

## Correctness Properties

The following properties describe invariants that hold across all valid inputs. Because the UI rendering logic is tightly coupled to the DOM and browser APIs, the most suitable verification approach is exploratory manual testing combined with browser DevTools console assertions. These properties serve as a checklist during manual review and future refactoring.

### Property 1: Greeting is always defined

For every integer hour h in [0, 23], `GreetingModule.getGreeting(h)` returns exactly one of {"Good Morning", "Good Afternoon", "Good Evening", "Good Night"}.

_**Validates: Requirements 1.3, 1.4, 1.5, 1.6**_

### Property 2: Timer format round-trip

For every integer s in [0, 7200], `TimerModule.formatTime(s)` returns a string of the form `"MM:SS"` where MM and SS are zero-padded integers and the total seconds encoded equals s.

_**Validates: Requirements 2.2**_

### Property 3: Duplicate detection is symmetric and case-insensitive

For any two task titles t1 and t2 where `t1.trim().toLowerCase() === t2.trim().toLowerCase()`, `TodoModule.validate(t2)` returns `{ ok: false }` when t1 already exists in the task list.

_**Validates: Requirements 3.4, 3.9**_

### Property 4: Sort completeness

After `TodoModule.render()` for any sort key, the rendered list contains exactly the same tasks as the internal array (no task is lost or duplicated).

_**Validates: Requirements 3.11**_

### Property 5: LocalStorage persistence round-trip

For every module, calling `save()` then `load()` on a fresh state produces an array/value equal to the original (structural equality).

_**Validates: Requirements 1.10, 2.8, 3.5, 3.12, 4.3, 5.4**_
