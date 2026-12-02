
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const profileSection = document.getElementById("profileSection");

const loginMessage = document.getElementById("loginMessage");
const profileMessage = document.getElementById("profileMessage");

const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

// Отображение сообщений
function showMessage(element, message, isError = true) {
    element.textContent = message;
    element.style.color = isError ? "#d93636" : "#219653";
}

// Показ личного кабинета
function showProfile(user) {
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("profileUsername").textContent = user.username;
    document.getElementById("profileRole").textContent = user.role;

    loginSection.classList.add("hidden");
    profileSection.classList.remove("hidden");
}

// Показ формы входа
function showLogin() {
    profileSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginForm.reset();
    showMessage(loginMessage, "");
    showMessage(profileMessage, "");
}

// Проверка текущей сессии
async function checkSession() {
    try {
        const response = await fetch("/api/profile", {
            method: "GET",
            credentials: "same-origin"
        });

        if (response.ok) {
            const data = await response.json();
            showProfile(data.user);
        } else {
            showLogin();
        }
    } catch (error) {
        showMessage(
            loginMessage,
            "Не удалось подключиться к серверу."
        );
    }
}

// Обработка входа
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    showMessage(loginMessage, "");

    loginButton.disabled = true;
    loginButton.textContent = "Выполняется вход...";

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                username: usernameInput.value.trim(),
                password: passwordInput.value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                loginMessage,
                data.message || "Ошибка входа."
            );
            return;
        }

        showProfile(data.user);
        loginForm.reset();

    } catch (error) {
        showMessage(
            loginMessage,
            "Ошибка соединения с сервером."
        );
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Войти в аккаунт";
    }
});

// Обработка выхода
logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Выход...";

    try {
        const response = await fetch("/api/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        if (!response.ok) {
            const data = await response.json();
            showMessage(
                profileMessage,
                data.message || "Не удалось завершить сессию."
            );
            return;
        }

        showLogin();
        showMessage(
            loginMessage,
            "Вы успешно вышли из аккаунта.",
            false
        );

    } catch (error) {
        showMessage(
            profileMessage,
            "Ошибка соединения с сервером."
        );
    } finally {
        logoutButton.disabled = false;
        logoutButton.textContent = "Выйти из аккаунта";
    }
});

// Проверяем сессию при загрузке страницы
document.addEventListener("DOMContentLoaded", checkSession);
