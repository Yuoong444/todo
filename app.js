const defaultTodos = [
  { id: 1, title: "고객사 오픈 일정 확인", dueDate: "2026-04-28", priority: "높음", done: false },
  { id: 2, title: "검수확인서 메일 발송", dueDate: "2026-04-29", priority: "보통", done: true },
  { id: 3, title: "SCC 유지보수 안내 문구 정리", dueDate: "2026-04-30", priority: "낮음", done: false }
];

let todos = JSON.parse(localStorage.getItem("todo-list") || "null") || defaultTodos;
let filter = "전체";
let deferredInstallPrompt = null;

const todoInput = document.getElementById("todoInput");
const dateInput = document.getElementById("dateInput");
const priorityInput = document.getElementById("priorityInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");
const installBtn = document.getElementById("installBtn");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const progressCount = document.getElementById("progressCount");

function saveTodos() {
  localStorage.setItem("todo-list", JSON.stringify(todos));
}

function applyTheme() {
  const savedTheme = localStorage.getItem("todo-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme ? savedTheme === "dark" : prefersDark;

  document.body.classList.toggle("dark", isDark);
  themeBtn.textContent = isDark ? "☀️ 라이트모드" : "🌙 다크모드";
}

function toggleTheme() {
  const isDark = !document.body.classList.contains("dark");
  document.body.classList.toggle("dark", isDark);
  localStorage.setItem("todo-theme", isDark ? "dark" : "light");
  themeBtn.textContent = isDark ? "☀️ 라이트모드" : "🌙 다크모드";
}

function getPriorityClass(priority) {
  if (priority === "높음") return "priority high";
  if (priority === "낮음") return "priority low";
  return "priority normal";
}

function render() {
  const keyword = searchInput.value.trim().toLowerCase();

  const filteredTodos = todos.filter((todo) => {
    const matchFilter =
      filter === "전체" ||
      (filter === "진행중" && !todo.done) ||
      (filter === "완료" && todo.done);

    const matchKeyword = todo.title.toLowerCase().includes(keyword);
    return matchFilter && matchKeyword;
  });

  const doneCount = todos.filter((todo) => todo.done).length;
  const progress = todos.length === 0 ? 0 : Math.round((doneCount / todos.length) * 100);

  progressText.textContent = progress + "%";
  progressBar.style.width = progress + "%";
  progressCount.textContent = `완료 ${doneCount}건 / 전체 ${todos.length}건`;

  todoList.innerHTML = "";

  if (filteredTodos.length === 0) {
    todoList.innerHTML = `<div class="empty">표시할 할일이 없습니다.</div>`;
    return;
  }

  filteredTodos.forEach((todo) => {
    const item = document.createElement("div");
    item.className = "todo-item";

    item.innerHTML = `
      <button class="check ${todo.done ? "done" : ""}" data-action="toggle" data-id="${todo.id}">
        ${todo.done ? "✓" : ""}
      </button>
      <div class="todo-text">
        <p class="todo-title ${todo.done ? "done" : ""}">${todo.title}</p>
        <div class="meta">
          <span>마감일: ${todo.dueDate}</span>
          <span class="${getPriorityClass(todo.priority)}">${todo.priority}</span>
        </div>
      </div>
      <button class="delete-btn" data-action="delete" data-id="${todo.id}">삭제</button>
    `;

    todoList.appendChild(item);
  });
}

function addTodo() {
  const title = todoInput.value.trim();
  if (!title) return;

  todos = [
    {
      id: Date.now(),
      title,
      dueDate: dateInput.value || "미지정",
      priority: priorityInput.value,
      done: false
    },
    ...todos
  ];

  todoInput.value = "";
  dateInput.value = "";
  priorityInput.value = "보통";

  saveTodos();
  render();
}

addBtn.addEventListener("click", addTodo);

todoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTodo();
});

todoList.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  const id = Number(event.target.dataset.id);

  if (action === "toggle") {
    todos = todos.map((todo) => todo.id === id ? { ...todo, done: !todo.done } : todo);
  }

  if (action === "delete") {
    todos = todos.filter((todo) => todo.id !== id);
  }

  saveTodos();
  render();
});

document.querySelectorAll(".filters button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    filter = button.dataset.filter;
    render();
  });
});

searchInput.addEventListener("input", render);
themeBtn.addEventListener("click", toggleTheme);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.classList.remove("hidden");
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.classList.add("hidden");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}

applyTheme();
render();
