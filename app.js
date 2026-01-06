// ===============================
//  NOTES APP + REMINDER SYSTEM
// ===============================

// Toast message for mobile notification
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Request desktop notification permission
if ("Notification" in window) {
  Notification.requestPermission();
}

// Saved todos
let todos = JSON.parse(localStorage.getItem("todos")) || [];

// Save todos
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// UI elements
const input = document.querySelector(".input-box");
const addBtn = document.querySelector("#btn");
const list = document.querySelector(".list");

// ===============================
//  ADD TODO
// ===============================
addBtn.addEventListener("click", () => {
  const text = input.value.trim();
  if (!text) return showToast("Please enter something!");

  const todo = {
    id: Date.now(),
    text,
    reminderTime: null,
    repeat: false,
    repeatDuration: 0
  };

  todos.push(todo);
  saveTodos();
  input.value = "";
  render();
});

// ===============================
//  RENDER LIST
// ===============================
function render() {
  list.innerHTML = "";

  todos.forEach(todo => {
    const item = document.createElement("li");
    item.className = "item";

    const p = document.createElement("p");
    p.textContent = todo.text;

    // Reminder button
    const reminderBtn = document.createElement("button");
    reminderBtn.textContent = todo.reminderTime ? "⏳ Set" : "⏰ Reminder";

    reminderBtn.addEventListener("click", () => {
      const minutes = prompt("Remind me in (minutes):", "");

      if (minutes === null) return;
      const mins = Number(minutes);

      if (isNaN(mins) || mins <= 0) return showToast("Enter valid minutes!");

      todo.reminderTime = Date.now() + mins * 60 * 1000;
      saveTodos();
      render();

      showToast("Reminder set!");
    });

    // Repeat button
    const repeatBtn = document.createElement("button");
    repeatBtn.textContent = todo.repeat ? "Repeating" : "Repeat";

    repeatBtn.addEventListener("click", () => {
      if (todo.repeat) {
        // Stop repeating
        todo.repeat = false;
        todo.repeatDuration = 0;
        todo.reminderTime = null;
        repeatBtn.textContent = "Repeat";
        saveTodos();
        render();
        return;
      }

      const durationInput = prompt("Repeat every (minutes):", todo.repeatDuration || "");
      if (durationInput === null) return;

      const mins = Number(durationInput);
      if (isNaN(mins) || mins <= 0) {
        showToast("Enter valid minutes!");
        return;
      }

      todo.repeat = true;
      todo.repeatDuration = mins;
      repeatBtn.textContent = "Repeating";

      if (!todo.reminderTime) {
        todo.reminderTime = Date.now() + mins * 60 * 1000;
      }

      saveTodos();
      render();
    });

    // Delete
    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";

    delBtn.addEventListener("click", () => {
      todos = todos.filter(t => t.id !== todo.id);
      saveTodos();
      render();
    });

    item.append(p, reminderBtn, repeatBtn, delBtn);
    list.appendChild(item);
  });
}

// ===============================
//  CHECK REMINDERS EVERY SECOND
// ===============================
setInterval(() => {
  const now = Date.now();

  todos.forEach(todo => {
    if (!todo.reminderTime) return;

    if (now >= todo.reminderTime) {
      // Show notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Reminder", { body: todo.text });
      } else {
        showToast("🔔 " + todo.text);
      }

      if (todo.repeat) {
        // Repeat in minutes
        todo.reminderTime = now + todo.repeatDuration * 60 * 1000;
      } else {
        // Stop reminder
        todo.reminderTime = null;
      }

      saveTodos();
      render();
    }
  });
}, 1000);

// Initial load
render();
