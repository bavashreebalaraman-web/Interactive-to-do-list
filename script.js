document.addEventListener("DOMContentLoaded", function () {

    const taskInput = document.getElementById("taskInput");
    const addBtn = document.getElementById("addBtn");
    const taskList = document.getElementById("taskList");

    const totalTasks = document.getElementById("totalTasks");
    const completedTasks = document.getElementById("completedTasks");
    const pendingTasks = document.getElementById("pendingTasks");

    const emptyMessage = document.getElementById("emptyMessage");
    const clearCompleted = document.getElementById("clearCompleted");

    const filterButtons = document.querySelectorAll(".filter-btn");

    // Load tasks from LocalStorage
    let tasks = [];

    try {
        const saved = JSON.parse(
            localStorage.getItem("todoTasks") ||
            localStorage.getItem("tasks") ||
            "[]"
        );

        if (Array.isArray(saved)) {
            tasks = saved
                .filter(task =>
                    task &&
                    typeof task.text === "string"
                )
                .map(task => ({
                    id: task.id || crypto.randomUUID(),
                    text: task.text,
                    completed: Boolean(task.completed)
                }));
        }
    } catch (error) {
        console.error("Error loading tasks:", error);
    }

    let currentFilter = "all";

    // Save tasks
    function saveTasks() {
        localStorage.setItem("todoTasks", JSON.stringify(tasks));
    }

    // Add task
    function addTask() {
        const text = taskInput.value.trim();

        if (text === "") {
            alert("Please enter a task!");
            return;
        }

        tasks.push({
            id: crypto.randomUUID(),
            text: text,
            completed: false
        });

        saveTasks();
        renderTasks();

        taskInput.value = "";
        taskInput.focus();
    }

    // Mark complete or incomplete
    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return {
                    ...task,
                    completed: !task.completed
                };
            }

            return task;
        });

        saveTasks();
        renderTasks();
    }

    // Delete task
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);

        saveTasks();
        renderTasks();
    }

    // Update statistics
    function updateStats() {
        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        totalTasks.textContent = total;
        completedTasks.textContent = completed;
        pendingTasks.textContent = pending;
    }

    // Display tasks according to filter
    function renderTasks() {
        taskList.innerHTML = "";

        let filteredTasks = tasks;

        if (currentFilter === "active") {
            filteredTasks = tasks.filter(
                task => !task.completed
            );
        }

        if (currentFilter === "completed") {
            filteredTasks = tasks.filter(
                task => task.completed
            );
        }

        filteredTasks.forEach(task => {

            const li = document.createElement("li");
            li.className = "task-item";

            if (task.completed) {
                li.classList.add("completed");
            }

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            checkbox.addEventListener("change", () => {
                toggleTask(task.id);
            });

            const span = document.createElement("span");
            span.textContent = task.text;

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {
                deleteTask(task.id);
            });

            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(deleteBtn);

            taskList.appendChild(li);
        });

        // Show message if no matching tasks
        if (filteredTasks.length === 0) {
            emptyMessage.style.display = "block";

            if (currentFilter === "active") {
                emptyMessage.textContent = "No active tasks!";
            } else if (currentFilter === "completed") {
                emptyMessage.textContent = "No completed tasks!";
            } else {
                emptyMessage.textContent = "No tasks found. Add a task!";
            }
        } else {
            emptyMessage.style.display = "none";
        }

        updateStats();
    }

    // Add task using button
    addBtn.addEventListener("click", addTask);

    // Add task using Enter
    taskInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            addTask();
        }
    });

    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener("click", function () {

            currentFilter = button.dataset.filter;

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            renderTasks();
        });
    });

    // Clear completed tasks
    clearCompleted.addEventListener("click", function () {
        tasks = tasks.filter(task => !task.completed);

        saveTasks();
        renderTasks();
    });

    // Display saved tasks on page load
    renderTasks();

});