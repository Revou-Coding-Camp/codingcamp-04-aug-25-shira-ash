// FILTER dropdown
const btnFilter = document.getElementById("dropdownBtnFilter");
const dropdownFilter = document.getElementById("dropdownMenuFilter");

btnFilter.addEventListener("click", (e) => {
	e.stopPropagation();
	dropdownFilter.classList.toggle("show");
});

// SORT dropdown
const btnSort = document.getElementById("dropdownBtnSort");
const dropdownSort = document.getElementById("dropdownMenuSort");

btnSort.addEventListener("click", (e) => {
	e.stopPropagation();
	dropdownSort.classList.toggle("show");
});

// Close both when clicking outside
window.addEventListener("click", (e) => {
	if (!btnFilter.contains(e.target) && !dropdownFilter.contains(e.target)) {
		dropdownFilter.classList.remove("show");
	}
	if (!btnSort.contains(e.target) && !dropdownSort.contains(e.target)) {
		dropdownSort.classList.remove("show");
	}
});

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Notification Delete Task
function showDeleteModal(
	onConfirm,
	message = "Are you sure you want to delete this task?"
) {
	const modal = document.createElement("div");
	modal.classList.add("custom-modal-overlay");
	modal.innerHTML = `
		<div class="custom-modal">
			<p>${message}</p>
			<div class="modal-buttons">
				<button class="confirm-btn">Yes</button>
				<button class="cancel-btn">Cancel</button>
			</div>
		</div>
	`;
	document.body.appendChild(modal);

	modal.querySelector(".confirm-btn").addEventListener("click", () => {
		onConfirm();
		document.body.removeChild(modal);
	});
	modal.querySelector(".cancel-btn").addEventListener("click", () => {
		document.body.removeChild(modal);
	});
}

// Filter Tasks
const filterButton = document.querySelectorAll("#dropdownMenuFilter button");

filterButton.forEach((btn) => {
	btn.addEventListener("click", () => {
		const filter = btn.textContent.trim();
		filterTasks(filter);
		renderTasks();
		dropdownFilter.classList.remove("show");
	});
});

let currentFilter = "All";

function filterTasks(option) {
	currentFilter = option;
}

// Sorting Tasks
const sortButton = document.querySelectorAll("#dropdownMenuSort button");

sortButton.forEach((btn) => {
	btn.addEventListener("click", () => {
		const option = btn.textContent.trim();
		sortTask(option);
		renderTasks();
		dropdownSort.classList.remove("show");
	});
});

function sortTask(option) {
	if (option === "Newest") {
		tasks.sort((a, b) => {
			if (a.dueDate === "No due date") return 1;
			if (b.dueDate === "No due date") return -1;
			return new Date(b.dueDate) - new Date(a.dueDate);
		});
	} else if (option === "Oldest") {
		tasks.sort((a, b) => {
			if (a.dueDate === "No due date") return 1;
			if (b.dueDate === "No due date") return -1;
			return new Date(a.dueDate) - new Date(b.dueDate);
		});
	} else if (option === "A-Z") {
		tasks.sort((a, b) => a.text.localeCompare(b.text));
	} else if (option === "Z-A") {
		tasks.sort((a, b) => b.text.localeCompare(a.text));
	}
}

let searchKeyword = "";

// Search Task
const searchInput = document.querySelector(".input-search-task");

searchInput.addEventListener("input", () => {
	searchKeyword = searchInput.value.trim().toLowerCase();
	renderTasks();
});

// Add Task
const addTaskBtn = document.querySelector(".add-task-button");
const taskInput = document.querySelector(".input-task");
const dateInput = document.querySelector(".custom-date input");
const taskBody = document.querySelector(".task-body");
const deleteAllButton = document.querySelector(".delete-task-button");

const totalStatus = document.querySelector(".totaltask span");
const completedStatus = document.querySelector(".completed span");
const pendingStatus = document.querySelector(".pending span");
const progressStatus = document.querySelector(".progress span");
const progressBar = document.querySelector("#progressBar");

function saveTasks() {
	localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
	const total = tasks.length;
	const completed = tasks.filter((t) => t.completed).length;
	const pending = total - completed;
	const progress = total ? Math.round((completed / total) * 100) : 0;

	totalStatus.textContent = total;
	completedStatus.textContent = completed;
	pendingStatus.textContent = pending;
	progressStatus.textContent = `${progress}%`;
	progressBar.style.width = `${progress}%`;
}

function renderTasks() {
	taskBody.innerHTML = "";

	let filteredTasks = tasks.filter((task) => {
		if (currentFilter === "Completed") return task.completed;
		if (currentFilter === "Pending") return !task.completed;
		return true;
	});

	if (searchKeyword !== "") {
		filteredTasks = filteredTasks.filter((task) =>
			task.text.toLowerCase().includes(searchKeyword)
		);
	}

	if (filteredTasks.length === 0) {
		const span = document.createElement("span");
		span.textContent = "No task found";
		taskBody.appendChild(span);
		updateStats();
		return;
	}

	filteredTasks.forEach((task, index) => {
		const row = document.createElement("div");
		row.classList.add("task-row");

		// Task text
		const taskCell = document.createElement("div");
		taskCell.classList.add("task-text-inrow");
		taskCell.textContent = task.text;
		row.appendChild(taskCell);

		// Due date
		const dateCell = document.createElement("div");
		dateCell.classList.add("due-date");
		if (task.dueDate !== "No due date") {
			const [year, month, day] = task.dueDate.split("-");
			dateCell.textContent = `${day}-${month}-${year}`;
		} else {
			dateCell.textContent = "No due date";
		}
		row.appendChild(dateCell);

		// Status cell
		const statusCell = document.createElement("div");
		statusCell.textContent = task.completed ? "Completed" : "Pending";
		statusCell.classList.add("status");
		statusCell.classList.add(
			task.completed ? "completed-status" : "pending-status"
		);
		row.appendChild(statusCell);

		// Action buttons
		const actionCell = document.createElement("div");
		actionCell.classList.add("action-task-cell");

		// Toggle Complete/Pending Button
		const toggleBtn = document.createElement("button");
		toggleBtn.classList.add("mark-completed-pending");

		if (task.completed) {
			toggleBtn.classList.add("toggle-completed");
			toggleBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M418.9 0H93.1C80.2 0 69.8 10.4 69.8 23.3V512L256 325.8L442.2 512V23.3c0-12.9-10.4-23.3-23.3-23.3m-46.5 186.2H139.6v-46.5h232.7v46.5z"/></svg>`;
		} else {
			toggleBtn.classList.add("toggle-pending");
			toggleBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M432.9 0H107.1C94.3 0 83.8 10.4 83.8 23.3V512L270 325.8L456.2 512V23.3c0-12.9-10.4-23.3-23.3-23.3m-46.5 186.2h-93.1v93.1h-46.5v-93.1h-93.1v-46.5h93.1V46.5h46.5v93.1h93.1z"/></svg>`;
		}

		const tooltip = document.createElement("span");
		tooltip.classList.add("custom-tooltip");
		tooltip.innerText = task.completed
			? "Mark as Pending"
			: "Mark as Completed";
		toggleBtn.appendChild(tooltip);

		toggleBtn.addEventListener("click", () => {
			task.completed = !task.completed;
			saveTasks();
			renderTasks();
		});

		actionCell.appendChild(toggleBtn);

		// Delete Button
		const delBtn = document.createElement("button");
		delBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 24 24"><path fill="currentColor" d="M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zm3-4q.425 0 .713-.288T11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17m4 0q.425 0 .713-.288T15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17"/></svg>`;
		delBtn.classList.add("delete-single-task");

		const delTooltip = document.createElement("span");
		delTooltip.classList.add("custom-tooltip");
		delTooltip.innerText = "Delete Task";
		delBtn.appendChild(delTooltip);

		delBtn.addEventListener("click", () => {
			showDeleteModal(() => {
				tasks.splice(index, 1);
				saveTasks();
				renderTasks();
			});
		});

		actionCell.appendChild(delBtn);
		row.appendChild(actionCell);

		taskBody.appendChild(row);
	});

	updateStats();
}

function showToast(message) {
	const toast = document.createElement("div");
	toast.className = "toast";

	toast.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><path fill="currentColor" d="M512 64a448 448 0 1 1 0 896a448 448 0 0 1 0-896m-55.808 536.384l-99.52-99.584a38.4 38.4 0 1 0-54.336 54.336l126.72 126.72a38.27 38.27 0 0 0 54.336 0l262.4-262.464a38.4 38.4 0 1 0-54.272-54.336z"/></svg><span>${message}</span>`;

	document.body.appendChild(toast);

	setTimeout(() => {
		toast.classList.add("hide");
	}, 2000);

	toast.addEventListener("animationend", () => {
		if (toast.classList.contains("hide")) {
			toast.remove();
		}
	});
}

// Add new task
function addTaskFromInput() {
	const text = taskInput.value.trim();
	const date = dateInput.value ? dateInput.value : "No due date";

	if (!text) {
		alert("Please enter a task.");
		return;
	}

	tasks.push({
		text,
		dueDate: date,
		completed: false,
	});

	saveTasks();
	taskInput.value = "";
	dateInput.value = "";
	renderTasks();

	showToast("Successfully added task!");
}

addTaskBtn.addEventListener("click", addTaskFromInput);

taskInput.addEventListener("keydown", function (e) {
	if (e.key === "Enter") {
		e.preventDefault();
		addTaskFromInput();
	}
});

// Delete all tasks
deleteAllButton.addEventListener("click", () => {
	showDeleteModal(() => {
		tasks = [];
		saveTasks();
		renderTasks();
	}, "Are you sure you want to delete all tasks?");
});

renderTasks();
