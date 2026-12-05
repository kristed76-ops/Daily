(() => {
  const STORAGE_KEYS = {
    theme: "daily_theme_v1",
    todos: "daily_todos_v1",
    notes: "daily_notes_v1",
    pomodoros: "daily_pomodoros_v1",
    habits: "daily_habits_v1",
  };

  const DEFAULT_HABITS = [
    { id: "h-1", icon: "💧", name: "喝够 8 杯水", lastDoneDate: "", streak: 0 },
    { id: "h-2", icon: "🏃", name: "运动 20 分钟", lastDoneDate: "", streak: 0 },
    { id: "h-3", icon: "📖", name: "阅读 15 分钟", lastDoneDate: "", streak: 0 },
    { id: "h-4", icon: "🌙", name: "23:30 前休息", lastDoneDate: "", streak: 0 },
  ];

  const DEFAULT_TODOS = [
    { id: "init-1", text: "上线我的第一个 GitHub Pages 网页", done: true },
    { id: "init-2", text: "体验 Branch 分支与 Pull Request 合并", done: false },
    { id: "init-3", text: "配置 GitHub Actions 云端自动化任务", done: false },
  ];

  const QUOTES = [
    { text: "把复杂的事情拆成今天能完成的一小步，就已经赢了一半。", author: "Daily 笔记" },
    { text: "完成的价值，永远大于停留在脑海里的完美。", author: "日常法则" },
    { text: "每一次 commit，都是你向前走过的一枚脚印。", author: "Git 哲学" },
    { text: "先让它跑起来，再让它变更好。", author: "工程习惯" },
    { text: "专注当下这 25 分钟，其余的交给下一个番茄。", author: "时间管理" },
  ];

  const TIMER_MODES = {
    focus: { label: "专注中", seconds: 25 * 60 },
    short: { label: "短休中", seconds: 5 * 60 },
    long: { label: "长休中", seconds: 15 * 60 },
  };

  // ---------- Theme ----------
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }

  const savedTheme =
    localStorage.getItem(STORAGE_KEYS.theme) ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // ---------- Clock & Greeting ----------
  const dateLabel = document.getElementById("dateLabel");
  const greeting = document.getElementById("greeting");
  const clockTime = document.getElementById("clockTime");
  const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

  function updateClock() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const w = WEEKDAYS[now.getDay()];
    dateLabel.textContent = `${y} 年 ${m} 月 ${d} 日 · ${w}`;

    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    clockTime.textContent = `${hh}:${mm}:${ss}`;

    const h = now.getHours();
    let hello = "你好";
    if (h < 6) hello = "夜深了";
    else if (h < 12) hello = "早安";
    else if (h < 14) hello = "中午好";
    else if (h < 18) hello = "下午好";
    else hello = "晚上好";
    greeting.textContent = `${hello}，Ehome`;
  }

  updateClock();
  setInterval(updateClock, 1000);

  // ---------- Todos ----------
  const todoForm = document.getElementById("todoForm");
  const todoInput = document.getElementById("todoInput");
  const todoList = document.getElementById("todoList");
  const todoStats = document.getElementById("todoStats");
  const todoProgress = document.getElementById("todoProgress");
  const clearDoneBtn = document.getElementById("clearDoneBtn");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let todos = loadTodos();
  let currentFilter = "all";

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.todos);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage parse error
    }
    return DEFAULT_TODOS.map((item) => ({ ...item }));
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos));
  }

  function renderTodos() {
    const doneCount = todos.filter((t) => t.done).length;
    const totalCount = todos.length;
    todoStats.textContent = `${doneCount} / ${totalCount} 已完成`;
    const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
    todoProgress.style.width = `${percent}%`;

    const visible = todos.filter((t) => {
      if (currentFilter === "active") return !t.done;
      if (currentFilter === "done") return t.done;
      return true;
    });

    todoList.innerHTML = "";
    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "todo-empty";
      empty.textContent = currentFilter === "done" ? "还没有已完成的任务" : "这里空空的，添加一条待办吧";
      todoList.appendChild(empty);
      return;
    }

    visible.forEach((item) => {
      const li = document.createElement("li");
      li.className = `todo-item${item.done ? " done" : ""}`;

      const check = document.createElement("button");
      check.type = "button";
      check.className = "todo-check";
      check.setAttribute("aria-label", item.done ? "标记为未完成" : "标记为已完成");
      check.textContent = item.done ? "✓" : "";
      check.addEventListener("click", () => {
        item.done = !item.done;
        saveTodos();
        renderTodos();
      });

      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = item.text;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "todo-delete";
      del.setAttribute("aria-label", "删除任务");
      del.textContent = "✕";
      del.addEventListener("click", () => {
        todos = todos.filter((t) => t.id !== item.id);
        saveTodos();
        renderTodos();
      });

      li.append(check, span, del);
      todoList.appendChild(li);
    });
  }

  todoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    todos.unshift({ id: String(Date.now()), text, done: false });
    todoInput.value = "";
    saveTodos();
    renderTodos();
  });

  clearDoneBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    saveTodos();
    renderTodos();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  renderTodos();

  // ---------- Pomodoro Timer ----------
  const timerRing = document.getElementById("timerRing");
  const timerText = document.getElementById("timerText");
  const timerStatus = document.getElementById("timerStatus");
  const timerStartBtn = document.getElementById("timerStartBtn");
  const timerResetBtn = document.getElementById("timerResetBtn");
  const pomodoroCountEl = document.getElementById("pomodoroCount");
  const modeBtns = document.querySelectorAll(".mode-btn");

  const RING_CIRCUMFERENCE = 2 * Math.PI * 78;
  timerRing.style.strokeDasharray = String(RING_CIRCUMFERENCE);

  let timerMode = "focus";
  let remaining = TIMER_MODES.focus.seconds;
  let timerInterval = null;

  function getTodayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  function loadPomodoroCount() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.pomodoros) || "{}");
      return data.date === getTodayKey() ? data.count || 0 : 0;
    } catch {
      return 0;
    }
  }

  let pomodoroCount = loadPomodoroCount();
  pomodoroCountEl.textContent = String(pomodoroCount);

  function incrementPomodoro() {
    pomodoroCount += 1;
    pomodoroCountEl.textContent = String(pomodoroCount);
    localStorage.setItem(
      STORAGE_KEYS.pomodoros,
      JSON.stringify({ date: getTodayKey(), count: pomodoroCount })
    );
  }

  function renderTimer() {
    const total = TIMER_MODES[timerMode].seconds;
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    timerText.textContent = `${mins}:${secs}`;

    const ratio = remaining / total;
    timerRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerStartBtn.textContent = timerMode === "focus" ? "开始专注" : "开始休息";
  }

  function setMode(mode) {
    stopTimer();
    timerMode = mode;
    remaining = TIMER_MODES[mode].seconds;
    timerStatus.textContent = "准备开始";
    timerStartBtn.textContent = mode === "focus" ? "开始专注" : "开始休息";
    modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    renderTimer();
  }

  timerStartBtn.addEventListener("click", () => {
    if (timerInterval) {
      stopTimer();
      timerStatus.textContent = "已暂停";
      return;
    }

    timerStatus.textContent = TIMER_MODES[timerMode].label;
    timerStartBtn.textContent = "暂停";
    timerInterval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = 0;
        renderTimer();
        stopTimer();
        timerStatus.textContent = timerMode === "focus" ? "专注完成！" : "休息结束！";
        if (timerMode === "focus") incrementPomodoro();
        return;
      }
      renderTimer();
    }, 1000);
  });

  timerResetBtn.addEventListener("click", () => setMode(timerMode));
  modeBtns.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));
  renderTimer();

  // ---------- Quotes & Cloud Daily Bot ----------
  const quoteText = document.getElementById("quoteText");
  const quoteAuthor = document.getElementById("quoteAuthor");
  const nextQuoteBtn = document.getElementById("nextQuoteBtn");
  const botMeta = document.getElementById("botMeta");
  const botExtra = document.getElementById("botExtra");
  const yearProgressLabel = document.getElementById("yearProgressLabel");
  const yearProgressPct = document.getElementById("yearProgressPct");
  const yearProgressFill = document.getElementById("yearProgressFill");
  const dailyTip = document.getElementById("dailyTip");

  let quoteIndex = new Date().getDate() % QUOTES.length;

  function renderQuote(customQuote) {
    const q = customQuote || QUOTES[quoteIndex];
    quoteText.textContent = `“${q.text}”`;
    quoteAuthor.textContent = `—— ${q.author}`;
  }

  nextQuoteBtn.addEventListener("click", () => {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
    renderQuote();
  });

  renderQuote();

  fetch("./data/daily.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return;
      if (data.quote && data.quote.text) {
        renderQuote(data.quote);
      }
      if (botMeta && data.updatedAt) {
        botMeta.textContent = `🤖 Actions 第 ${data.runCount || 1} 次更新 · ${data.date}`;
      }
      if (botExtra && typeof data.yearProgress === "number") {
        botExtra.hidden = false;
        yearProgressLabel.textContent = `${data.year} 年进度（第 ${data.dayOfYear} / ${data.daysInYear} 天）`;
        yearProgressPct.textContent = `${data.yearProgress}%`;
        yearProgressFill.style.width = `${data.yearProgress}%`;
        if (data.tip) {
          dailyTip.textContent = `💡 今日微行动：${data.tip}`;
        }
      }
    })
    .catch(() => {
      // Fallback gracefully when opened offline without a web server
    });

  // ---------- Daily Habits ----------
  const habitForm = document.getElementById("habitForm");
  const habitInput = document.getElementById("habitInput");
  const habitGrid = document.getElementById("habitGrid");
  const habitStats = document.getElementById("habitStats");

  function getDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function loadHabits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.habits);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage parse error
    }
    return DEFAULT_HABITS.map((h) => ({ ...h }));
  }

  let habits = loadHabits();

  function saveHabits() {
    localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
  }

  function renderHabits() {
    const today = getDateKey(new Date());
    const yesterday = getDateKey(new Date(Date.now() - 86400000));
    const doneCount = habits.filter((h) => h.lastDoneDate === today).length;

    if (habits.length > 0 && doneCount === habits.length) {
      habitStats.textContent = `今日已打卡 ${doneCount} / ${habits.length} · 今日全勤 🎉`;
    } else {
      habitStats.textContent = `今日已打卡 ${doneCount} / ${habits.length}`;
    }

    habitGrid.innerHTML = "";
    if (habits.length === 0) {
      const empty = document.createElement("p");
      empty.className = "todo-empty";
      empty.textContent = "还没有设置习惯，在右上角添加一个吧";
      habitGrid.appendChild(empty);
      return;
    }

    habits.forEach((habit) => {
      const isDone = habit.lastDoneDate === today;
      const activeStreak =
        habit.lastDoneDate === today || habit.lastDoneDate === yesterday
          ? habit.streak || 0
          : 0;

      const tile = document.createElement("div");
      tile.className = `habit-tile${isDone ? " done" : ""}`;
      tile.setAttribute("role", "button");
      tile.setAttribute("tabindex", "0");
      tile.setAttribute("aria-pressed", String(isDone));

      const icon = document.createElement("div");
      icon.className = "habit-icon";
      icon.textContent = isDone ? "✓" : habit.icon || "✨";

      const info = document.createElement("div");
      info.className = "habit-info";

      const name = document.createElement("div");
      name.className = "habit-name";
      name.textContent = habit.name;

      const streak = document.createElement("div");
      streak.className = "habit-streak";
      streak.textContent = isDone
        ? `已打卡 · 连续 ${activeStreak} 天`
        : activeStreak > 0
          ? `未打卡 · 已连续 ${activeStreak} 天`
          : "点击完成今日打卡";

      info.append(name, streak);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "habit-del";
      del.setAttribute("aria-label", `删除习惯 ${habit.name}`);
      del.textContent = "✕";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        habits = habits.filter((h) => h.id !== habit.id);
        saveHabits();
        renderHabits();
      });

      const toggleHabit = () => {
        const nowToday = getDateKey(new Date());
        const nowYesterday = getDateKey(new Date(Date.now() - 86400000));
        if (habit.lastDoneDate === nowToday) {
          habit.lastDoneDate = habit.prevDoneDate || "";
          habit.streak = Math.max(0, (habit.streak || 1) - 1);
        } else {
          habit.prevDoneDate = habit.lastDoneDate || "";
          habit.streak = habit.lastDoneDate === nowYesterday ? (habit.streak || 0) + 1 : 1;
          habit.lastDoneDate = nowToday;
        }
        saveHabits();
        renderHabits();
      };

      tile.addEventListener("click", toggleHabit);
      tile.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleHabit();
        }
      });

      tile.append(icon, info, del);
      habitGrid.appendChild(tile);
    });
  }

  habitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = habitInput.value.trim();
    if (!text) return;
    habits.push({
      id: `h-${Date.now()}`,
      icon: "✨",
      name: text,
      lastDoneDate: "",
      streak: 0,
    });
    habitInput.value = "";
    saveHabits();
    renderHabits();
  });

  renderHabits();

  // ---------- Quick Notes ----------
  const notesArea = document.getElementById("notesArea");
  const notesMeta = document.getElementById("notesMeta");
  const clearNotesBtn = document.getElementById("clearNotesBtn");

  notesArea.value = localStorage.getItem(STORAGE_KEYS.notes) || "";

  function updateNotesMeta(statusText = "自动保存") {
    notesMeta.textContent = `${notesArea.value.length} 字 · ${statusText}`;
  }

  notesArea.addEventListener("input", () => {
    localStorage.setItem(STORAGE_KEYS.notes, notesArea.value);
    updateNotesMeta("已保存");
  });

  clearNotesBtn.addEventListener("click", () => {
    if (!notesArea.value) return;
    notesArea.value = "";
    localStorage.removeItem(STORAGE_KEYS.notes);
    updateNotesMeta("已清空");
  });

  updateNotesMeta();
})();
