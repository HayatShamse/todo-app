// Local Storage Keys
const STORAGE_KEY = "frontend-mentor-todos-v1";
const THEME_KEY = "frontend-mentor-todo-theme";

// Default Todos
const starterTodos = [
  {
    id: crypto.randomUUID(),
    text: "Complete online JavaScript course",
    completed: true,
  },
  {
    id: crypto.randomUUID(),
    text: "Jog around the park 3x",
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    text: "10 minutes meditation",
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    text: "Read for 1 hour",
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    text: "Pick up groceries",
    completed: false,
  },
  {
    id: crypto.randomUUID(),
    text: "Complete Todo App on Frontend Mentor",
    completed: false,
  },
];

// HTML Elements
const form = document.querySelector("#todoForm");
const input = document.querySelector("#todoInput");
const list = document.querySelector("#todoList");
const itemsLeft = document.querySelector("#itemsLeft");
const clearCompleted = document.querySelector("#clearCompleted");
const themeToggle = document.querySelector("#themeToggle");

// Application State
let todos = loadTodos();
let currentFilter = "all";
let draggedId = null;

// Load Todos
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return Array.isArray(saved) ? saved : starterTodos;
  } catch {
    return starterTodos;
  }
}

// Save Todos
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// Filter Todos
function getVisibleTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }

  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

// Create Todo Element
function createTodoElement(todo) {
  const item = document.createElement("li");

  item.className = `todo-item flex min-h-16 cursor-grab items-center gap-[22px] px-6 max-sm:min-h-[52px] max-sm:gap-3 max-sm:px-5${todo.completed ? " completed" : ""}`;

  item.draggable = true;
  item.dataset.id = todo.id;

  // Checkbox
  const check = document.createElement("button");

  check.type = "button";

  check.className =
    "check-button grid h-6 w-6 shrink-0 place-items-center rounded-full p-0 max-sm:h-5 max-sm:w-5";

  check.setAttribute(
    "aria-label",
    todo.completed ? "Mark as active" : "Mark as completed",
  );

  const checkIcon = document.createElement("img");

  checkIcon.src = "/images/icon-check.svg";
  checkIcon.alt = "";
  checkIcon.className = "h-[9px] w-[11px]";

  check.append(checkIcon);

  // Toggle Completed
  check.addEventListener("click", () => {
    todo.completed = !todo.completed;

    saveTodos();
    render();
  });

  // Todo Text
  const text = document.createElement("span");

  text.className =
    "todo-text min-w-0 flex-1 break-words text-[18px] leading-[1.35] max-sm:text-sm";

  text.textContent = todo.text;

  // Delete Button
  const deleteButton = document.createElement("button");

  deleteButton.type = "button";

  deleteButton.className =
    "delete-button h-[22px] w-[22px] shrink-0 p-0 max-sm:h-5 max-sm:w-5";

  deleteButton.setAttribute("aria-label", `Delete ${todo.text}`);

  const crossIcon = document.createElement("img");

  crossIcon.src = "/images/icon-cross.svg";
  crossIcon.alt = "";

  crossIcon.className =
    "block h-[18px] w-[18px] max-sm:h-[15px] max-sm:w-[15px]";

  deleteButton.append(crossIcon);

  // Delete Todo
  deleteButton.addEventListener("click", () => {
    todos = todos.filter((entry) => entry.id !== todo.id);

    saveTodos();
    render();
  });

  item.append(check, text, deleteButton);

  addDragAndDrop(item, todo);

  return item;
}

// Drag and Drop
function addDragAndDrop(item, todo) {
  item.addEventListener("dragstart", () => {
    draggedId = todo.id;

    item.classList.add("dragging");
  });

  item.addEventListener("dragend", () => {
    draggedId = null;

    item.classList.remove("dragging");

    document.querySelectorAll(".drag-over").forEach((element) => {
      element.classList.remove("drag-over");
    });
  });

  item.addEventListener("dragover", (event) => {
    event.preventDefault();

    if (todo.id !== draggedId) {
      item.classList.add("drag-over");
    }
  });

  item.addEventListener("dragleave", () => {
    item.classList.remove("drag-over");
  });

  item.addEventListener("drop", (event) => {
    event.preventDefault();

    item.classList.remove("drag-over");

    if (!draggedId || draggedId === todo.id) {
      return;
    }

    const fromIndex = todos.findIndex((entry) => entry.id === draggedId);

    const toIndex = todos.findIndex((entry) => entry.id === todo.id);

    const [movedTodo] = todos.splice(fromIndex, 1);

    todos.splice(toIndex, 0, movedTodo);

    saveTodos();
    render();
  });
}

// Render Todos
function render() {
  list.replaceChildren();

  getVisibleTodos().forEach((todo) => {
    list.append(createTodoElement(todo));
  });

  // Active Items Count
  const activeCount = todos.filter((todo) => !todo.completed).length;

  itemsLeft.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;

  // Update Filters
  document.querySelectorAll(".filter").forEach((button) => {
    const selected = button.dataset.filter === currentFilter;

    button.classList.toggle("active", selected);

    button.setAttribute("aria-pressed", String(selected));
  });
}

// Add New Todo
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) {
    input.focus();

    return;
  }

  todos.unshift({
    id: crypto.randomUUID(),

    text,

    completed: false,
  });

  input.value = "";

  saveTodos();
  render();
});

// Filter Buttons
document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    render();
  });
});

// Clear Completed Todos
clearCompleted.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);

  saveTodos();
  render();
});

// Apply Theme
function applyTheme(theme) {
  const isLight = theme === "light";

  document.body.classList.toggle("light", isLight);

  themeToggle.querySelector("img").src = isLight
    ? "/images/icon-moon.svg"
    : "/images/icon-sun.svg";

  themeToggle.setAttribute(
    "aria-label",
    isLight ? "Switch to dark theme" : "Switch to light theme",
  );

  localStorage.setItem(THEME_KEY, theme);
}

// Toggle Theme
themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});

// Initialize Application
applyTheme(localStorage.getItem(THEME_KEY) || "dark");

render();
