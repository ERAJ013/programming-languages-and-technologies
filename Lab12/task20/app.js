
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

let timerInterval = null;

function showMessage(element, message, error = true) {
    element.textContent = message;
    element.style.color = error ? "#d93636" : "#219653";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: {
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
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

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function showLogin(message = "") {
    stopTimer();

    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    document.getElementById("password").value = "";

    showMessage(loginMessage, message);
}

function startTimer(expiresAt) {
    stopTimer();

    const timerElement = document.getElementById("sessionTimer");

    function updateTimer() {
        const remaining = Math.max(
            0,
            Math.floor((expiresAt - Date.now()) / 1000)
        );

        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;

        timerElement.textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

        if (remaining <= 0) {
            stopTimer();
            handleSessionExpired();
        }
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

async function handleSessionExpired() {
    showLogin("Время сессии истекло. Войдите повторно.");

    try {
        await apiRequest("/api/logout", {
            method: "POST"
        });
    } catch (error) {
        // Серверная сессия уже могла завершиться.
    }
}

function showDashboard(user, expiresAt) {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    document.getElementById("userName").textContent = user.name;
    document.getElementById("userRole").textContent =
        "Ваша роль: " + user.role;

    const isTeacher = user.role === "teacher";

    document.getElementById("studentContent")
        .classList.toggle("hidden", isTeacher);

    document.getElementById("teacherContent")
        .classList.toggle("hidden", !isTeacher);

    document.getElementById("adminSection")
        .classList.toggle("hidden", !isTeacher);

    startTimer(expiresAt);
}

async function checkSession() {
    try {
        const data = await apiRequest("/api/profile");

        showDashboard(data.user, data.expiresAt);
    } catch (error) {
        showLogin();
    }
}

// Вход
loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    loginButton.disabled = true;
    loginButton.textContent = "Вход...";

    try {
        const data = await apiRequest("/api/login", {
            method: "POST",
            body: JSON.stringify({
                username: document.getElementById("username").value.trim(),
                password: document.getElementById("password").value
            })
        });

        loginForm.reset();

        showDashboard(data.user, data.expiresAt);

    } catch (error) {
        showMessage(loginMessage, error.message);
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Войти";
    }
});

// Загрузка защищённых данных преподавателя
document.getElementById("adminButton").addEventListener("click", async () => {
    const message = document.getElementById("adminMessage");
    const dataContainer = document.getElementById("adminData");

    try {
        const data = await apiRequest("/api/admin");

        showMessage(message, "Доступ разрешён.", false);

        dataContainer.textContent = data.message;

    } catch (error) {
        showMessage(message, error.message);

        if (error.status === 401) {
            showLogin("Сессия завершена. Войдите снова.");
        }
    }
});

// Выход с текущего устройства
document.getElementById("logoutButton").addEventListener("click", async () => {
    try {
        await apiRequest("/api/logout", {
            method: "POST"
        });

        showLogin("Вы успешно вышли из аккаунта.");

    } catch (error) {
        showMessage(
            document.getElementById("securityMessage"),
            error.message
        );
    }
});

// Выход со всех устройств
document.getElementById("logoutAllButton").addEventListener("click", async () => {
    const confirmation = confirm(
        "Вы действительно хотите завершить все сессии аккаунта?"
    );

    if (!confirmation) return;

    try {
        await apiRequest("/api/logout-all", {
            method: "POST"
        });

        showLogin("Все активные сессии завершены.");
    } catch (error) {
        showMessage(
            document.getElementById("securityMessage"),
            error.message
        );
    }
});

// Проверка сессии после загрузки страницы
checkSession();
