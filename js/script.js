let tasks = [];

/* ========== ELEMENTS ========== */
const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const filterStatus = document.getElementById("filterStatus");
const searchInput = document.getElementById("searchInput");
const darkToggle = document.getElementById("darkToggle");
const selectAll = document.getElementById("selectAll");
const fromDate = document.getElementById("fromDate");
const toDate = document.getElementById("toDate");
const searchBtn = document.getElementById("searchBtn");

/* ========== ADD TASK ========== */
document.getElementById("addBtn").onclick = () => {
  if (!taskInput.value || !dateInput.value) {
    alert("Isi task & tanggal");
    return;
  }

  tasks.push({
    id: Date.now(),
    text: taskInput.value,
    date: dateInput.value,
    status: "Pending",
    originalStatus: "Pending"
  });

  taskInput.value = "";
  dateInput.value = "";
  renderTasks();
};

/* ========== DARK MODE ========== */
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
  darkToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
};

/* ========== FILTER STATUS UI CONTROL ========== */
filterStatus.addEventListener("change", () => {
  if (filterStatus.value === "dateRange") {
    fromDate.style.display = "inline-block";
    toDate.style.display = "inline-block";
  } else {
    fromDate.style.display = "none";
    toDate.style.display = "none";
    fromDate.value = "";
    toDate.value = "";
  }
});

/* ========== FILTER LOGIC ========== */
function getFilteredTasks() {
  const keyword = searchInput.value.toLowerCase();
  const filter = filterStatus.value;
  const from = fromDate.value ? new Date(fromDate.value) : null;
  const to = toDate.value ? new Date(toDate.value) : null;

  return tasks.filter(task => {
    const matchText = task.text.toLowerCase().includes(keyword);

    const matchStatus =
      filter === "all" ||
      filter === "dateRange" ||
      task.status === filter;

    let matchDate = true;
    if (filter === "dateRange") {
      const taskDate = new Date(task.date);
      if (from && taskDate < from) matchDate = false;
      if (to && taskDate > to) matchDate = false;
    }

    return matchText && matchStatus && matchDate;
  });
}

/* ========== RENDER ========== */
function renderTasks() {
  taskList.innerHTML = "";
  const filtered = getFilteredTasks();

  if (filtered.length === 0) {
    taskList.innerHTML = `<p class="empty">No tasks found</p>`;
    updateStats();
    return;
  }

  filtered.forEach(task => {
    const changed = task.status !== task.originalStatus;

    const row = document.createElement("div");
    row.className = "task-row";
    row.innerHTML = `
      <span class="left-actions">
        <input type="checkbox" class="task-check" data-id="${task.id}">
        <button class="delete-icon" onclick="deleteTask(${task.id})">🗑</button>
      </span>

      <span>${task.text}</span>
      <span>${task.date}</span>

      <span>
        <select onchange="tempStatus(${task.id}, this.value)">
          <option ${task.status === "Pending" ? "selected" : ""}>Pending</option>
          <option ${task.status === "Completed" ? "selected" : ""}>Completed</option>
        </select>
      </span>

      <span>
        ${changed ? `<button class="save-btn" onclick="saveStatus(${task.id})">✔</button>` : ""}
      </span>
    `;
    taskList.appendChild(row);
  });

  updateStats();
}

/* ========== STATUS ========== */
function tempStatus(id, value) {
  tasks = tasks.map(t => t.id === id ? { ...t, status: value } : t);
  renderTasks();
}

function saveStatus(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, originalStatus: t.status } : t);
  renderTasks();
}

/* ========== DELETE ========== */
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
}

document.getElementById("deleteSelected").onclick = () => {
  const checkedIds = [...document.querySelectorAll(".task-check:checked")]
    .map(c => Number(c.dataset.id));

  tasks = tasks.filter(t => !checkedIds.includes(t.id));
  renderTasks();
};

selectAll.onclick = () => {
  document.querySelectorAll(".task-check")
    .forEach(c => c.checked = selectAll.checked);
};

/* ========== STATS ========== */
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.originalStatus === "Completed").length;
  const pending = total - completed;
  const progressValue = total ? Math.round((completed / total) * 100) : 0;

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;
  progress.textContent = progressValue + "%";
}

/* ========== EVENTS ========== */
searchBtn.addEventListener("click", renderTasks);
searchInput.addEventListener("input", renderTasks);

/* ========== INIT ========== */
renderTasks();
