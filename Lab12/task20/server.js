
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_DURATION = 15 * 60 * 1000;

app.use(helmet());
app.use(express.json({ limit: "20kb" }));

// Учебные тестовые пользователи
const users = [
    {
        id: 1,
        username: "student",
        name: "Александр",
        role: "student",
        passwordHash: bcrypt.hashSync("Student123!", 10),
        sessionVersion: 0
    },
    {
        id: 2,
        username: "teacher",
        name: "Мария",
        role: "teacher",
        passwordHash: bcrypt.hashSync("Teacher123!", 10),
        sessionVersion: 0
    }
];

// Настройка сессии
app.use(session({
    name: "eduportal.sid",
    secret: process.env.SESSION_SECRET || "development-secret-change-before-deployment",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_DURATION
    }
}));

// Проверка действительности сессии
function requireAuth(req, res, next) {
    const user = users.find(
        item => item.id === req.session.userId
    );

    if (!user || user.sessionVersion !== req.session.sessionVersion) {
        return req.session.destroy(() => {
            res.clearCookie("eduportal.sid");
            res.status(401).json({
                message: "Сессия недействительна. Войдите повторно."
            });
        });
    }

    if (!req.session.expiresAt || Date.now() >= req.session.expiresAt) {
        return req.session.destroy(() => {
            res.clearCookie("eduportal.sid");
            res.status(401).json({
                message: "Время сессии истекло."
            });
        });
    }

    req.user = user;
    next();
}

// Проверка роли преподавателя
function requireTeacher(req, res, next) {
    if (req.user.role !== "teacher") {
        return res.status(403).json({
            message: "Доступ запрещён. Требуется роль преподавателя."
        });
    }

    next();
}

app.use(express.static(__dirname));

// Авторизация
app.post("/api/login", (req, res) => {
    const { username, password } = req.body || {};

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Заполните логин и пароль."
        });
    }

    const user = users.find(
        item => item.username === username.trim()
    );

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return res.status(401).json({
            message: "Неверный логин или пароль."
        });
    }

    req.session.regenerate(error => {
        if (error) {
            return res.status(500).json({
                message: "Ошибка создания сессии."
            });
        }

        req.session.userId = user.id;
        req.session.sessionVersion = user.sessionVersion;
        req.session.expiresAt = Date.now() + SESSION_DURATION;

        req.session.save(saveError => {
            if (saveError) {
                return res.status(500).json({
                    message: "Ошибка сохранения сессии."
                });
            }

            res.status(200).json({
                message: "Авторизация успешна.",
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name,
                    role: user.role
                },
                expiresAt: req.session.expiresAt
            });
        });
    });
});

// Профиль пользователя
app.get("/api/profile", requireAuth, (req, res) => {
    res.json({
        user: {
            id: req.user.id,
            username: req.user.username,
            name: req.user.name,
            role: req.user.role
        },
        expiresAt: req.session.expiresAt
    });
});

// Защищённый раздел преподавателя
app.get("/api/admin", requireAuth, requireTeacher, (req, res) => {
    res.json({
        message: "Защищённые данные преподавателя успешно получены."
    });
});

// Выход с текущего устройства
app.post("/api/logout", requireAuth, (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                message: "Не удалось завершить сессию."
            });
        }

        res.clearCookie("eduportal.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        res.json({
            message: "Вы успешно вышли из аккаунта."
        });
    });
});

// Выход со всех устройств
app.post("/api/logout-all", requireAuth, (req, res) => {
    const user = req.user;

    // Все ранее выданные сессии этого пользователя становятся недействительными
    user.sessionVersion++;

    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                message: "Ошибка завершения сессий."
            });
        }

        res.clearCookie("eduportal.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        res.json({
            message: "Все сессии пользователя завершены."
        });
    });
});

// Неизвестные API-маршруты
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API-маршрут не найден."
    });
});

// Обработка ошибок
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        message: "Внутренняя ошибка сервера."
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("EduPortal успешно запущен!");
    console.log(`Адрес: http://localhost:${PORT}`);
    console.log("--------------------------------");
});
