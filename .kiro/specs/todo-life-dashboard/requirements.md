# Requirements Document

## Introduction

The Todo List Life Dashboard is a client-side web application built with HTML, CSS, and vanilla JavaScript. It runs entirely in the browser with no backend, using LocalStorage for all persistence. The app serves as a personal productivity hub: a greeting panel with live clock, a Pomodoro-style focus timer, a full-featured to-do list, and a quick-link launcher. Users can toggle between light and dark themes and personalize the greeting with a custom name.

## Glossary

| Term | Definition |
|------|------------|
| Dashboard | The single-page web application described in this document |
| Task | A to-do item with a title, completion state, and creation timestamp |
| Focus Timer | A countdown timer based on the Pomodoro technique |
| Pomodoro | A configurable work interval (default 25 minutes) followed by a break |
| Quick Link | A user-defined shortcut button that opens a URL in a new browser tab |
| LocalStorage | The browser's `localStorage` Web Storage API used for client-side persistence |
| Theme | The visual color scheme of the Dashboard; either Light or Dark |
| Custom Name | A user-entered name displayed in the greeting instead of a generic salutation |
| Duplicate Task | A task whose title, after trimming whitespace, exactly matches an existing active task title (case-insensitive) |

## Requirements

### Requirement 1: Greeting Panel

**User Story:** As a user, I want to see the current time, date, and a personalized greeting when I open the Dashboard, so that I feel welcomed and immediately oriented to the time of day.

#### Acceptance Criteria

1.1 THE Dashboard SHALL display the current local time in HH:MM:SS format, updated every second.

1.2 THE Dashboard SHALL display the current local date in a human-readable format (e.g., "Friday, December 18, 2026").

1.3 WHEN the current local hour is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good Morning".

1.4 WHEN the current local hour is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good Afternoon".

1.5 WHEN the current local hour is between 18:00 and 20:59, THE Dashboard SHALL display the greeting "Good Evening".

1.6 WHEN the current local hour is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good Night".

1.7 WHEN a Custom Name has been saved, THE Dashboard SHALL append the Custom Name to the greeting (e.g., "Good Morning, Alex!").

1.8 WHEN no Custom Name has been saved, THE Dashboard SHALL display the greeting without a name suffix.

1.9 THE Dashboard SHALL provide an input field and a save button that allow the user to set or update the Custom Name.

1.10 WHEN the user saves a Custom Name, THE Dashboard SHALL persist the Custom Name in LocalStorage so that it survives page reloads.

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a configurable Pomodoro countdown timer with start, stop, and reset controls, so that I can structure focused work sessions and track my remaining time at a glance.

#### Acceptance Criteria

2.1 THE Focus Timer SHALL default to a 25-minute countdown duration on first use.

2.2 THE Focus Timer SHALL display the remaining time in MM:SS format.

2.3 WHEN the user clicks Start, THE Focus Timer SHALL begin counting down from the current remaining time.

2.4 WHEN the user clicks Stop, THE Focus Timer SHALL pause the countdown without resetting it.

2.5 WHEN the user clicks Reset, THE Focus Timer SHALL restore the countdown to the configured duration.

2.6 WHEN the countdown reaches 00:00, THE Focus Timer SHALL stop automatically and SHALL notify the user (e.g., via a browser notification or an audible beep).

2.7 THE Focus Timer SHALL provide an input that allows the user to set a custom duration in whole minutes (minimum 1 minute, maximum 120 minutes).

2.8 WHEN the user sets a custom duration, THE Focus Timer SHALL persist that duration in LocalStorage so that it is restored on page reload.

2.9 WHILE the Focus Timer is running, THE Dashboard SHALL update the displayed remaining time exactly once per second.

2.10 IF the user enters an invalid duration (non-numeric, less than 1, or greater than 120), THEN THE Focus Timer SHALL reject the input and retain the previous valid duration.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to manage a persistent list of tasks with the ability to add, edit, complete, delete, and sort them, so that I can track my work and stay organized across browser sessions.

#### Acceptance Criteria

3.1 THE To-Do List SHALL provide a text input and an Add button that allow the user to create a new Task.

3.2 WHEN the user submits a new Task, THE To-Do List SHALL trim leading and trailing whitespace from the title before saving.

3.3 IF the trimmed task title is empty, THEN THE To-Do List SHALL reject the submission and SHALL display an inline validation message.

3.4 IF the trimmed task title matches an existing active task title (case-insensitive), THEN THE To-Do List SHALL reject the submission as a Duplicate Task and SHALL display an inline duplicate-warning message.

3.5 WHEN a Task is created, THE To-Do List SHALL persist all tasks in LocalStorage.

3.6 THE To-Do List SHALL display each Task with its title, a checkbox to toggle completion, an Edit button, and a Delete button.

3.7 WHEN the user toggles a Task's checkbox, THE To-Do List SHALL update the task's completion state and SHALL persist the change in LocalStorage.

3.8 WHEN the user clicks Edit on a Task, THE To-Do List SHALL allow inline editing of the task title and SHALL save the updated title to LocalStorage on confirmation.

3.9 IF the user edits a task title to an empty string or to a title that duplicates another active task (case-insensitive), THEN THE To-Do List SHALL reject the edit and SHALL display an appropriate validation message.

3.10 WHEN the user clicks Delete on a Task, THE To-Do List SHALL remove the task permanently and SHALL update LocalStorage.

3.11 THE To-Do List SHALL provide sorting controls that allow the user to sort tasks by: (a) creation date ascending, (b) creation date descending, (c) alphabetical A–Z, (d) alphabetical Z–A, and (e) completed tasks last.

3.12 THE To-Do List SHALL persist the selected sort order in LocalStorage and SHALL restore it on page reload.

3.13 THE To-Do List SHALL restore all saved tasks from LocalStorage on page load and SHALL apply the saved sort order.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and launch my favorite website shortcuts from the Dashboard, so that I can reach frequently visited pages in one click without leaving my productivity hub.

#### Acceptance Criteria

4.1 THE Quick Links panel SHALL provide a form with a Label field and a URL field that allows the user to add a new Quick Link.

4.2 WHEN the user submits a Quick Link, THE Dashboard SHALL validate that the URL begins with "http://" or "https://" and SHALL reject invalid URLs with an inline error message.

4.3 WHEN a valid Quick Link is added, THE Dashboard SHALL display it as a labeled button in the Quick Links panel and SHALL persist all Quick Links in LocalStorage.

4.4 WHEN the user clicks a Quick Link button, THE Dashboard SHALL open the saved URL in a new browser tab.

4.5 THE Quick Links panel SHALL provide a Delete control on each Quick Link that removes it from the panel and from LocalStorage.

4.6 THE Dashboard SHALL restore all saved Quick Links from LocalStorage on page load.

---

### Requirement 5: Light / Dark Theme

**User Story:** As a user, I want to switch between a light and dark color scheme and have my preference remembered, so that the Dashboard is comfortable to use in any lighting environment.

#### Acceptance Criteria

5.1 THE Dashboard SHALL provide a visible toggle control (e.g., a button or switch) that switches between Light and Dark themes.

5.2 WHEN the user activates the Dark theme, THE Dashboard SHALL apply a dark background and light foreground to all UI components.

5.3 WHEN the user activates the Light theme, THE Dashboard SHALL apply a light background and dark foreground to all UI components.

5.4 WHEN the user switches the theme, THE Dashboard SHALL persist the selected theme in LocalStorage.

5.5 THE Dashboard SHALL restore the saved theme preference from LocalStorage on page load.

5.6 IF no theme preference has been saved, THEN THE Dashboard SHALL apply the Light theme by default.

---

### Requirement 6: File Structure and Code Quality

**User Story:** As a developer, I want the project to follow a strict single-file-per-type structure using only vanilla HTML, CSS, and JavaScript, so that the app is easy to open, maintain, and share without any build tooling.

#### Acceptance Criteria

6.1 THE Dashboard SHALL be deliverable as a single `index.html` file that references exactly one CSS file located at `css/style.css`.

6.2 THE Dashboard SHALL reference exactly one JavaScript file located at `js/app.js`.

6.3 THE Dashboard SHALL function correctly in the latest stable releases of Chrome, Firefox, Edge, and Safari without polyfills.

6.4 THE Dashboard SHALL require no build step, no package manager, and no server to run; opening `index.html` in a browser SHALL be sufficient to start the app.

6.5 THE Dashboard's JavaScript code SHALL use only vanilla JavaScript (no third-party libraries or frameworks).
