
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Настройки безопасности HTTP
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'"]
        }
    }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Тестовый пользователь
const users = [
    {
        id: 1,
        username: "student",
        name: "Иван Иванов",
        email: "student@library.local",
        role: "Читатель",
        passwordHash: bcrypt.hashSync("Student123!", 10)
    }
];

// Настройки пользовательской сессии
app.use(session({
    name: "library.sid",
    secret: process.env.SESSION_SECRET || "development-secret-change-before-deployment",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 15 * 60 * 1000
    }
}));

// Функция проверки авторизации
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Необходимо войти в систему."
        });
    }

    next();
}

// Главная страница и статические файлы
app.use(express.static(__dirname));

// Защищённый маршрут входа
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body || {};

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            message: "Заполните все поля."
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

    // Защита от фиксации идентификатора сессии
    req.session.regenerate((error) => {
        if (error) {
            return res.status(500).json({
                message: "Не удалось создать сессию."
            });
        }

        req.session.userId = user.id;

        req.session.save((saveError) => {
            if (saveError) {
                return res.status(500).json({
                    message: "Не удалось сохранить сессию."
                });
            }

            return res.status(200).json({
                message: "Вход выполнен успешно.",
                user: {
                    username: user.username,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        });
    });
});

// Защищённый профиль пользователя
app.get("/api/profile", requireAuth, (req, res) => {
    const user = users.find(
        item => item.id === req.session.userId
    );

    if (!user) {
        return req.session.destroy(() => {
            res.clearCookie("library.sid");
            res.status(401).json({
                message: "Сессия недействительна."
            });
        });
    }

    res.status(200).json({
        user: {
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// Выход из аккаунта
app.post("/api/logout", requireAuth, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Не удалось завершить сессию."
            });
        }

        res.clearCookie("library.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        return res.status(200).json({
            message: "Вы успешно вышли из аккаунта."
        });
    });
});

// Обработка неизвестных API-маршрутов
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API-маршрут не найден."
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Электронная библиотека запущена: http://localhost:${PORT}`);
});
