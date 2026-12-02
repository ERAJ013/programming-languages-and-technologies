
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginMessage = document.getElementById("loginMessage");
const taskMessage = document.getElementById("taskMessage");

const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");

const taskForm = document.getElementById("taskForm");
const tasksList = document.getElementById("tasksList");

let currentUser = null;

function showMessage(element, message, error = true) {
    element.textContent = message;
    element.style.color = error ? "#d93636" : "#219653";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(data.message || "Ошибка запроса.");
        error.status = response.status;
        throw error;
    }

    return data;
}

function showLogin() {
    currentUser = null;
    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
    loginForm.reset();
    tasksList.replaceChildren();
}

function showDashboard(user) {
    currentUser = user;
    document.getElementById("userName").textContent = user.name;

    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
}

async function loadTasks() {
    tasksList.textContent = "Загрузка задач...";

    try {
        const data = await apiRequest("/api/tasks");
        tasksList.replaceChildren();

        if (data.tasks.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "У вас пока нет задач. Добавьте первую!";
            tasksList.appendChild(empty);
        }

        data.tasks.forEach(task => {
            const item = document.createElement("article");
            item.className = "task-item";

            if (task.completed) {
                item.classList.add("completed");
            }

            const content = document.createElement("div");
            content.className = "task-content";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "Без описания";

            const status = document.createElement("p");
            status.textContent = task.completed ? "Выполнена" : "В процессе";

            content.append(title, description, status);

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const completeButton = document.createElement("button");
            completeButton.className = "btn btn-complete";
            completeButton.textContent = task.completed
                ? "Вернуть"
                : "Выполнить";

            completeButton.addEventListener("click", () => {
                updateTask(task.id, !task.completed);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "btn btn-delete";
            deleteButton.textContent = "Удалить";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actions.append(completeButton, deleteButton);
            item.append(content, actions);
            tasksList.appendChild(item);
        });

        document.getElementById("totalTasks").textContent = data.tasks.length;

        document.getElementById("completedTasks").textContent =
            data.tasks.filter(task => task.completed).length;

        document.getElementById("pendingTasks").textContent =
            data.tasks.filter(task => !task.completed).length;

    } catch (error) {
        if (error.status === 401) {
            showLogin();
            showMessage(loginMessage, "Сессия завершена. Войдите снова.");
            return;
        }

        tasksList.textContent = error.message;
    }
}

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    loginButton.disabled = true;
    loginButton.textContent = "Выполняется вход...";

    showMessage(loginMessage, "");

    try {
        const data = await apiRequest("/api/login", {
            method: "POST",
            body: JSON.stringify({
                username: document.getElementById("username").value.trim(),
                password: document.getElementById("password").value
            })
        });

        showDashboard(data.user);
        loginForm.reset();
        await loadTasks();

    } catch (error) {
        showMessage(loginMessage, error.message);
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Войти";
    }
});

taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();

    if (!title) {
        showMessage(taskMessage, "Введите название задачи.");
        return;
    }

    try {
        await apiRequest("/api/tasks", {
            method: "POST",
            body: JSON.stringify({ title, description })
        });

        taskForm.reset();
        showMessage(taskMessage, "Задача успешно добавлена.", false);
        await loadTasks();

    } catch (error) {
        showMessage(taskMessage, error.message);

        if (error.status === 401) {
            showLogin();
        }
    }
});

async function updateTask(id, completed) {
    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ completed })
        });

        await loadTasks();
    } catch (error) {
        showMessage(taskMessage, error.message);

        if (error.status === 401) {
            showLogin();
        }
    }
}

async function deleteTask(id) {
    if (!confirm("Вы действительно хотите удалить эту задачу?")) {
        return;
    }

    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: "DELETE"
        });

        await loadTasks();
    } catch (error) {
        showMessage(taskMessage, error.message);

        if (error.status === 401) {
            showLogin();
        }
    }
}

document.getElementById("refreshButton").addEventListener("click", loadTasks);

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
        await apiRequest("/api/logout", {
            method: "POST"
        });

        showLogin();
        showMessage(loginMessage, "Вы успешно вышли из аккаунта.", false);

    } catch (error) {
        showMessage(taskMessage, error.message);
    } finally {
        logoutButton.disabled = false;
    }
});

async function checkSession() {
    try {
        const data = await apiRequest("/api/profile");

        showDashboard(data.user);
        await loadTasks();

    } catch (error) {
        showLogin();
    }
}

checkSession();
