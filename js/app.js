/* ============================================================
   Todo List Life Dashboard — js/app.js
   Vanilla JavaScript only. No imports, no frameworks.
   ============================================================ */

/* ----------------------------------------------------------
   safeGetItem
   localStorage read guard: parses JSON safely and falls back
   to defaultValue when the key is absent or the value is not
   valid JSON.
   @param {string} key
   @param {*} defaultValue
   @returns {*} parsed value, or defaultValue on any failure
   ---------------------------------------------------------- */
function safeGetItem(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    console.error('safeGetItem: failed to read/parse localStorage key "' + key + '":', e);
    return defaultValue;
  }
}

/* ----------------------------------------------------------
   safeGetString
   localStorage plain-string read guard: returns the stored
   string value, or defaultValue when the key is absent or
   any error occurs (e.g. storage access denied).
   @param {string} key
   @param {string} defaultValue
   @returns {string} stored string, or defaultValue on any failure
   ---------------------------------------------------------- */
function safeGetString(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? raw : defaultValue;
  } catch (e) {
    console.error('safeGetString: failed to read localStorage key "' + key + '":', e);
    return defaultValue;
  }
}

/* ----------------------------------------------------------
   showToast
   Displays a brief notification message at the bottom of
   the screen and auto-removes it after 4 000 ms.
   @param {string} message  - The text to display.
   @param {string} [type]   - "error" | "success" | "default"
   ---------------------------------------------------------- */
function showToast(message, type) {
  type = type || 'default';

  // Get or create the container that holds all toasts
  var container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  // Build the toast element
  var toast = document.createElement('div');
  toast.className = 'toast';
  if (type === 'error')   toast.classList.add('toast-error');
  if (type === 'success') toast.classList.add('toast-success');
  toast.textContent = message;

  container.appendChild(toast);

  // Auto-remove after 4 000 ms
  setTimeout(function () {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 4000);
}

/* ----------------------------------------------------------
   safeSetItem
   Wraps localStorage.setItem with a try/catch so that quota
   or access errors surface as toast notifications rather than
   uncaught exceptions.
   @param {string} key
   @param {string} value
   ---------------------------------------------------------- */
function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
       err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
       err.code === 22 ||
       err.code === 1014)
    ) {
      showToast('Storage full — changes could not be saved.', 'error');
    } else {
      showToast((err && err.message) ? err.message : 'An error occurred while saving data.', 'error');
    }
  }
}

/* ----------------------------------------------------------
   ThemeModule
   Manages data-theme on <body> and localStorage key "theme".
   ---------------------------------------------------------- */
const ThemeModule = {
  /**
   * Reads saved theme from localStorage, defaults to "light",
   * applies it, and wires the toggle button.
   */
  init() {
    const theme = safeGetString('theme', 'light');
    ThemeModule.apply(theme);

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        ThemeModule.toggle();
      });
    }
  },

  /**
   * Flips the current theme between "light" and "dark"
   * and persists the new value to localStorage.
   */
  toggle() {
    const current = document.body.getAttribute('data-theme') || 'light';
    const newTheme = current === 'dark' ? 'light' : 'dark';
    safeSetItem('theme', newTheme);
    ThemeModule.apply(newTheme);
  },

  /**
   * Sets body[data-theme] to the given theme string
   * and updates the toggle button icon/label.
   * @param {string} theme - "light" | "dark"
   */
  apply(theme) {
    document.body.setAttribute('data-theme', theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
    }
  },
};

/* ----------------------------------------------------------
   GreetingModule
   Renders live clock, date, greeting text, and custom name.
   ---------------------------------------------------------- */
const GreetingModule = {
  /**
   * Reads saved name from localStorage, starts the 1-second
   * clock interval, and performs an initial tick().
   */
  init() {
    GreetingModule._name = safeGetString('userName', '');

    const saveBtn = document.getElementById('name-save');
    const nameInput = document.getElementById('name-input');

    if (nameInput) {
      nameInput.value = GreetingModule._name;
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        GreetingModule.saveName(nameInput ? nameInput.value : '');
      });
    }

    if (nameInput) {
      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          GreetingModule.saveName(nameInput.value);
        }
      });
    }

    GreetingModule.tick();
    setInterval(function () { GreetingModule.tick(); }, 1000);
  },

  /**
   * Called every 1 000 ms. Updates the time (HH:MM:SS),
   * date (human-readable), and greeting text in the DOM.
   */
  tick() {
    const now = new Date();

    // 1. Update time element — HH:MM:SS, 24-hour, zero-padded
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const timeEl = document.getElementById('time');
    if (timeEl) timeEl.textContent = `${hh}:${mm}:${ss}`;

    // 2. Update date element — human-readable
    const dateEl = document.getElementById('date');
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }

    // 3. Update greeting element
    const greeting = GreetingModule.getGreeting(now.getHours());
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
      greetingEl.textContent = GreetingModule._name
        ? `${greeting}, ${GreetingModule._name}!`
        : greeting;
    }
  },

  /**
   * Pure function. Returns the appropriate greeting string
   * for the given hour (0–23).
   * @param {number} h - integer hour in [0, 23]
   * @returns {string} "Good Morning" | "Good Afternoon" | "Good Evening" | "Good Night"
   */
  getGreeting(h) {
    if (h >= 5 && h <= 11) return 'Good Morning';
    if (h >= 12 && h <= 17) return 'Good Afternoon';
    if (h >= 18 && h <= 20) return 'Good Evening';
    return 'Good Night';
  },

  /**
   * Trims the given name, writes it to localStorage["userName"],
   * and re-renders the greeting suffix.
   * @param {string} name
   */
  saveName(name) {
    const trimmedName = name.trim();
    GreetingModule._name = trimmedName;
    safeSetItem('userName', trimmedName);
    GreetingModule.tick();
  },
};

/* ----------------------------------------------------------
   TimerModule
   Countdown timer with configurable duration (1–120 min).
   ---------------------------------------------------------- */
const TimerModule = {
  _intervalId: null,
  _lastTick: null,
  /**
   * Reads localStorage["timerDuration"] (default 25), renders
   * the initial MM:SS display, and wires the Start/Stop/Reset
   * buttons and the duration input.
   */
  init() {
    const savedDuration = parseInt(safeGetString('timerDuration', '25')) || 25;
    TimerModule._duration = savedDuration;
    TimerModule._remaining = savedDuration * 60;

    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = TimerModule.formatTime(TimerModule._remaining);
    }

    const durationInput = document.getElementById('timer-duration');
    if (durationInput) {
      durationInput.value = TimerModule._duration;
      durationInput.addEventListener('change', function () {
        TimerModule.setDuration(durationInput.value);
      });
    }

    const startBtn = document.getElementById('timer-start');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        TimerModule.start();
      });
    }

    const stopBtn = document.getElementById('timer-stop');
    if (stopBtn) {
      stopBtn.addEventListener('click', function () {
        TimerModule.stop();
      });
    }

    const resetBtn = document.getElementById('timer-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        TimerModule.reset();
      });
    }
  },

  /**
   * Starts the setInterval, disables the Start button,
   * and enables the Stop button.
   */
  start() {
    if (TimerModule._intervalId !== null) return;
    TimerModule._lastTick = null;
    TimerModule._intervalId = setInterval(function () { TimerModule.tick(); }, 1000);
    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = true;
    if (stopBtn)  stopBtn.disabled  = false;
  },

  /**
   * Clears the interval, disables the Stop button,
   * and enables the Start button.
   */
  stop() {
    clearInterval(TimerModule._intervalId);
    TimerModule._intervalId = null;
    TimerModule._lastTick   = null;
    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = false;
    if (stopBtn)  stopBtn.disabled  = true;
  },

  /**
   * Stops the timer and restores remaining time
   * to the configured duration.
   */
  reset() {
    TimerModule.stop();
    TimerModule._remaining = TimerModule._duration * 60;
    const display = document.getElementById('timer-display');
    if (display) display.textContent = TimerModule.formatTime(TimerModule._remaining);
  },

  /**
   * Validates the given minutes (1–120), persists to
   * localStorage["timerDuration"], and resets the timer.
   * Rejects the input if out of range.
   * @param {number} min
   */
  setDuration(min) {
    const durationInput = document.getElementById('timer-duration');
    const parsed = parseInt(min, 10);

    if (isNaN(parsed) || parsed < 1 || parsed > 120) {
      // Invalid: mark input with error class, retain previous duration
      if (durationInput) {
        durationInput.classList.add('input-error');
      }
      return;
    }

    // Valid: clear any error, persist, update state and display
    if (durationInput) {
      durationInput.classList.remove('input-error');
    }

    TimerModule._duration = parsed;
    safeSetItem('timerDuration', parsed);
    TimerModule._remaining = parsed * 60;

    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = TimerModule.formatTime(TimerModule._remaining);
    }
  },

  /**
   * Called by the internal setInterval. Applies drift-corrected
   * decrement via Date.now() and calls onComplete() when
   * remaining reaches 0.
   */
  tick() {
    let elapsed;
    if (TimerModule._lastTick === null) {
      // First tick: initialise the reference timestamp and decrement by 1
      TimerModule._lastTick = Date.now();
      elapsed = 1;
    } else {
      // Subsequent ticks: measure real wall-clock seconds since last tick
      const now = Date.now();
      elapsed = Math.round((now - TimerModule._lastTick) / 1000);
      TimerModule._lastTick = now;
    }

    // Decrement and clamp to zero
    TimerModule._remaining = Math.max(0, TimerModule._remaining - elapsed);

    // Update the display
    const displayEl = document.getElementById('timer-display');
    if (displayEl) {
      displayEl.textContent = TimerModule.formatTime(TimerModule._remaining);
    }

    // Fire completion handler if the countdown is done
    if (TimerModule._remaining === 0) {
      TimerModule.onComplete();
    }
  },

  /**
   * Called when the countdown reaches 0. Stops the timer
   * and fires a Notification API alert (or beep fallback).
   */
  onComplete() {
    TimerModule.stop();

    const playBeep = function () {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1);
    };

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Focus session complete!', { body: 'Time to take a break!', icon: '' });
      } else if (Notification.permission === 'default') {
        Notification.requestPermission().then(function (permission) {
          if (permission === 'granted') {
            new Notification('Focus session complete!', { body: 'Time to take a break!', icon: '' });
          } else {
            playBeep();
          }
        });
      } else {
        // permission === 'denied'
        playBeep();
      }
    } else {
      playBeep();
    }
  },

  /**
   * Pure function. Returns a zero-padded "MM:SS" string
   * for the given total seconds.
   * @param {number} s - integer seconds in [0, 7200]
   * @returns {string} e.g. "25:00", "01:07"
   */
  formatTime(s) {
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  },
};

/* ----------------------------------------------------------
   TodoModule
   Full CRUD task list with sorting and duplicate prevention.
   ---------------------------------------------------------- */
const TodoModule = {
  _tasks: [],
  _sortOrder: 'date-asc',

  /**
   * Calls load(), wires the add form (Enter key + button),
   * wires the sort select, and renders the initial task list.
   */
  init() {
    TodoModule.load();

    // Wire add form — covers both Enter-in-input and button click via native form submit
    const form = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (todoInput) TodoModule.addTask(todoInput.value);
      });
    }

    // Wire sort select
    const sortSelect = document.getElementById('todo-sort');
    if (sortSelect) {
      sortSelect.value = TodoModule._sortOrder;
      sortSelect.addEventListener('change', function () {
        TodoModule._sortOrder = sortSelect.value;
        TodoModule.save();
        TodoModule.render();
      });
    }

    TodoModule.render();
  },

  /**
   * Trims the title, calls validate(), generates a UUID,
   * appends a new task object, saves, and renders.
   * @param {string} title
   */
  addTask(title) {
    const trimmed = title.trim();

    const result = TodoModule.validate(trimmed);
    const errorEl = document.getElementById('todo-error');
    if (!result.ok) {
      if (errorEl) errorEl.textContent = result.error;
      return;
    }

    if (errorEl) errorEl.textContent = '';

    const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);

    const task = { id, title: trimmed, completed: false, createdAt: Date.now() };
    TodoModule._tasks.push(task);

    TodoModule.save();
    TodoModule.render();

    const inputEl = document.getElementById('todo-input');
    if (inputEl) inputEl.value = '';

    // Return focus to the add input so the user can type another task
    if (inputEl) inputEl.focus();
  },

  /**
   * Inline edit flow: replaces the task-title span with a text input
   * pre-filled with currentTitle, adds Confirm (✓) and Cancel (✗) buttons.
   * On confirm: validates (with excludeId), updates _tasks, saves, renders.
   * On cancel: renders to restore normal view.
   * @param {string} id - UUID of the task to edit
   * @param {string} currentTitle - the task's current title
   */
  editTask(id, currentTitle) {
    // 1. Find the <li> for this task
    const li = document.querySelector('[data-id="' + id + '"]');
    if (!li) return;

    // 2. Find the .task-title span
    const titleSpan = li.querySelector('.task-title');
    if (!titleSpan) return;

    // 3. Replace span content with an inline input
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.value = currentTitle;
    input.maxLength = 200;
    input.setAttribute('aria-label', 'Edit task title');

    // Inline error span
    const inlineError = document.createElement('span');
    inlineError.className = 'error-msg';
    inlineError.setAttribute('role', 'alert');

    titleSpan.textContent = '';
    titleSpan.appendChild(input);
    titleSpan.appendChild(inlineError);

    // 4. Swap action buttons: hide existing actions, insert Confirm + Cancel
    const actionsDiv = li.querySelector('.task-actions');
    const originalHTML = actionsDiv ? actionsDiv.innerHTML : '';

    if (actionsDiv) {
      actionsDiv.innerHTML = '';

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'btn-icon confirm';
      confirmBtn.setAttribute('aria-label', 'Confirm edit');
      confirmBtn.textContent = '✓';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-icon cancel';
      cancelBtn.setAttribute('aria-label', 'Cancel edit');
      cancelBtn.textContent = '✗';

      actionsDiv.appendChild(confirmBtn);
      actionsDiv.appendChild(cancelBtn);

      // Helper: after render, return focus to this task's edit button (or #todo-input)
      const focusEditBtn = function () {
        const editBtn = document.querySelector('[data-id="' + id + '"] .btn-icon.edit');
        if (editBtn) {
          editBtn.focus();
        } else {
          const inp = document.getElementById('todo-input');
          if (inp) inp.focus();
        }
      };

      // 5. On confirm
      const doConfirm = function () {
        const newTitle = input.value;
        const result = TodoModule.validate(newTitle.trim(), id);
        if (!result.ok) {
          inlineError.textContent = result.error;
          input.classList.add('input-error');
          input.focus();
          return;
        }
        // Update the task
        const task = TodoModule._tasks.find(function (t) { return t.id === id; });
        if (task) {
          task.title = newTitle.trim();
        }
        TodoModule.save();
        TodoModule.render();
        focusEditBtn();
      };

      // 6. On cancel
      const doCancel = function () {
        TodoModule.render();
        focusEditBtn();
      };

      confirmBtn.addEventListener('click', doConfirm);
      cancelBtn.addEventListener('click', doCancel);
    }

    // 7. Keyboard handlers on the input
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const newTitle = input.value;
        const result = TodoModule.validate(newTitle.trim(), id);
        if (!result.ok) {
          inlineError.textContent = result.error;
          input.classList.add('input-error');
          return;
        }
        const task = TodoModule._tasks.find(function (t) { return t.id === id; });
        if (task) {
          task.title = newTitle.trim();
        }
        TodoModule.save();
        TodoModule.render();
        // Return focus to this task's edit button after confirming via keyboard
        const editBtn = document.querySelector('[data-id="' + id + '"] .btn-icon.edit');
        if (editBtn) {
          editBtn.focus();
        } else {
          const inp = document.getElementById('todo-input');
          if (inp) inp.focus();
        }
      } else if (e.key === 'Escape') {
        TodoModule.render();
        // Return focus to this task's edit button after cancelling via keyboard
        const editBtn = document.querySelector('[data-id="' + id + '"] .btn-icon.edit');
        if (editBtn) {
          editBtn.focus();
        } else {
          const inp = document.getElementById('todo-input');
          if (inp) inp.focus();
        }
      }
    });

    // Auto-focus and select all text
    input.focus();
    input.select();
  },

  /**
   * Flips the completed flag on the specified task,
   * saves, and renders.
   * @param {string} id
   */
  toggleTask(id) {
    const task = TodoModule._tasks.find(function (t) { return t.id === id; });
    if (task) {
      task.completed = !task.completed;
      TodoModule.save();
      TodoModule.render();
    }
  },

  /**
   * Removes the specified task from the array, saves, and renders.
   * After removal, focus moves to the next task's edit button, or
   * to #todo-input if no tasks remain.
   * @param {string} id
   */
  deleteTask(id) {
    // Find the next sibling <li> before mutating the DOM
    const currentLi = document.querySelector('[data-id="' + id + '"]');
    const nextLi = currentLi ? currentLi.nextElementSibling : null;
    const nextId = nextLi ? nextLi.getAttribute('data-id') : null;

    TodoModule._tasks = TodoModule._tasks.filter(t => t.id !== id);
    TodoModule.save();
    TodoModule.render();

    // Restore focus
    let focused = false;
    if (nextId) {
      const nextEditBtn = document.querySelector('[data-id="' + nextId + '"] .btn-icon.edit');
      if (nextEditBtn) {
        nextEditBtn.focus();
        focused = true;
      }
    }
    if (!focused) {
      const inputEl = document.getElementById('todo-input');
      if (inputEl) inputEl.focus();
    }
  },

  /**
   * Applies the current sort comparator, clears the list DOM,
   * and injects task rows (checkbox, title, edit button, delete button).
   */
  render() {
    const listEl = document.getElementById('todo-list');
    if (!listEl) return;

    // Build a sorted copy without mutating the source array
    const sorted = TodoModule._tasks.slice().sort(function (a, b) {
      switch (TodoModule._sortOrder) {
        case 'date-desc':      return b.createdAt - a.createdAt;
        case 'alpha-asc':      return a.title.localeCompare(b.title);
        case 'alpha-desc':     return b.title.localeCompare(a.title);
        case 'completed-last': return (a.completed ? 1 : 0) - (b.completed ? 1 : 0);
        default:               return a.createdAt - b.createdAt; // 'date-asc'
      }
    });

    listEl.innerHTML = '';

    if (sorted.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No tasks yet. Add one above!';
      listEl.appendChild(empty);
      return;
    }

    sorted.forEach(function (task) {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');
      li.setAttribute('data-id', task.id);

      // Checkbox
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', 'Mark task complete');
      checkbox.addEventListener('change', function () {
        TodoModule.toggleTask(task.id);
      });

      // Title span
      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-title';
      titleSpan.textContent = task.title;

      // Action buttons wrapper
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      // Edit button
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-icon edit';
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.textContent = '✏️';
      editBtn.addEventListener('click', function () {
        TodoModule.editTask(task.id, task.title);
      });

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-icon delete';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.textContent = '🗑️';
      deleteBtn.addEventListener('click', function () {
        TodoModule.deleteTask(task.id);
      });

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(titleSpan);
      li.appendChild(actionsDiv);
      listEl.appendChild(li);
    });
  },

  /**
   * Returns { ok: boolean, error: string } after checking for
   * empty string and duplicate titles (case-insensitive).
   * @param {string} title
   * @param {string} [excludeId] - UUID of the task being edited (skipped in duplicate check)
   * @returns {{ ok: boolean, error: string }}
   */
  validate(title, excludeId) {
    if (title.trim() === '') {
      return { ok: false, error: 'Task title cannot be empty.' };
    }

    const normalized = title.trim().toLowerCase();
    for (const task of TodoModule._tasks) {
      if (task.id === excludeId) continue;
      if (task.title.trim().toLowerCase() === normalized) {
        return { ok: false, error: 'A task with this title already exists.' };
      }
    }

    return { ok: true, error: '' };
  },

  /**
   * Serializes the tasks array and current sort order
   * to localStorage["tasks"] and localStorage["taskSort"].
   */
  save() {
    safeSetItem('tasks', JSON.stringify(TodoModule._tasks));
    safeSetItem('taskSort', TodoModule._sortOrder);
  },

  /**
   * Reads and deserializes tasks and sort order from localStorage.
   * Falls back to [] and "date-asc" on missing or corrupt data.
   */
  load() {
    TodoModule._tasks = safeGetItem('tasks', []);
    TodoModule._sortOrder = safeGetString('taskSort', 'date-asc');
  },
};

/* ----------------------------------------------------------
   QuickLinksModule
   User-defined URL shortcuts rendered as buttons.
   ---------------------------------------------------------- */
const QuickLinksModule = {
  _links: [],

  /**
   * Calls load(), wires the add form (label + URL fields,
   * Enter key on the URL input), and renders saved links.
   */
  init() {
    QuickLinksModule.load();

    // Wire add form — covers Enter in either field and button click via native form submit
    const form = document.getElementById('link-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const labelEl = document.getElementById('link-label');
        const urlEl   = document.getElementById('link-url');
        if (labelEl && urlEl) {
          QuickLinksModule.addLink(labelEl.value, urlEl.value);
        }
      });
    }

    QuickLinksModule.render();
  },

  /**
   * Validates the URL scheme, generates a UUID, appends
   * a new link object, saves, and renders.
   * @param {string} label
   * @param {string} url
   */
  addLink(label, url) {
    const errorEl = document.getElementById('link-error');

    if (!QuickLinksModule.validateUrl(url)) {
      if (errorEl) errorEl.textContent = 'URL must start with http:// or https://';
      return;
    }

    if (errorEl) errorEl.textContent = '';

    const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);

    const link = { id, label: label.trim() || url, url };
    QuickLinksModule._links.push(link);

    QuickLinksModule.save();
    QuickLinksModule.render();

    const labelInput = document.getElementById('link-label');
    const urlInput   = document.getElementById('link-url');
    if (labelInput) labelInput.value = '';
    if (urlInput)   urlInput.value   = '';

    // Return focus to the label field so the user can add another link
    if (labelInput) labelInput.focus();
  },

  /**
   * Removes the specified link from the array, saves, and renders.
   * @param {string} id
   */
  deleteLink(id) {
    QuickLinksModule._links = QuickLinksModule._links.filter(l => l.id !== id);
    QuickLinksModule.save();
    QuickLinksModule.render();
  },

  /**
   * Clears the Quick Links panel and re-renders every link
   * as a labeled button (opens URL in new tab) with a delete control.
   */
  render() {
    const container = document.getElementById('links-container');
    if (!container) return;

    container.innerHTML = '';

    if (QuickLinksModule._links.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No quick links yet. Add one above!';
      container.appendChild(empty);
      return;
    }

    QuickLinksModule._links.forEach(function (link) {
      const wrapper = document.createElement('div');
      wrapper.className = 'quick-link-item';

      const linkBtn = document.createElement('button');
      linkBtn.type = 'button';
      linkBtn.className = 'quick-link-btn';
      linkBtn.textContent = link.label;
      linkBtn.addEventListener('click', function () {
        window.open(link.url, '_blank', 'noopener,noreferrer');
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'quick-link-delete btn-icon btn-danger';
      deleteBtn.setAttribute('aria-label', 'Delete link');
      deleteBtn.textContent = '🗑️';
      deleteBtn.addEventListener('click', function () {
        QuickLinksModule.deleteLink(link.id);
      });

      wrapper.appendChild(linkBtn);
      wrapper.appendChild(deleteBtn);
      container.appendChild(wrapper);
    });
  },

  /**
   * Returns true only if the URL starts with "http://" or "https://".
   * @param {string} url
   * @returns {boolean}
   */
  validateUrl(url) {
    return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'));
  },

  /**
   * Serializes the links array to localStorage["quickLinks"].
   */
  save() {
    safeSetItem('quickLinks', JSON.stringify(QuickLinksModule._links));
  },

  /**
   * Reads and deserializes the links array from localStorage["quickLinks"].
   * Falls back to [] on missing or corrupt data.
   */
  load() {
    QuickLinksModule._links = safeGetItem('quickLinks', []);
  },
};

/* ----------------------------------------------------------
   Bootstrap — initialize all modules after DOM is ready.
   Order: Theme first (applies visual theme before paint),
   then Greeting, Timer, Todo, QuickLinks.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  ThemeModule.init();
  GreetingModule.init();
  TimerModule.init();
  TodoModule.init();
  QuickLinksModule.init();
});
