
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());

app.use(express.json({ limit: "20kb" }));

app.use(session({
    name: "taskmanager.sid",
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

// Тестовые пользователи
const users = [
    {
        id: 1,
        username: "student1",
        name: "Александр",
        passwordHash: bcrypt.hashSync("Student123!", 10)
    },
    {
        id: 2,
        username: "student2",
        name: "Мария",
        passwordHash: bcrypt.hashSync("Student456!", 10)
    }
];

// Учебное хранилище задач
let tasks = [
    {
        id: 1,
        userId: 1,
        title: "Выполнить лабораторную работу",
        description: "Завершить лабораторную №12",
        completed: false
    },
    {
        id: 2,
        userId: 1,
        title: "Подготовиться к защите",
        description: "Повторить теоретический материал",
        completed: true
    },
    {
        id: 3,
        userId: 2,
        title: "Прочитать учебник",
        description: "Изучить новую тему",
        completed: false
    }
];

let nextTaskId = 4;

// Проверка авторизации
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Необходимо войти в аккаунт."
        });
    }

    next();
}

// Проверка принадлежности задачи пользователю
function findOwnedTask(req, res, next) {
    const taskId = Number(req.params.id);

    if (!Number.isSafeInteger(taskId) || taskId <= 0) {
        return res.status(400).json({
            message: "Некорректный идентификатор задачи."
        });
    }

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return res.status(404).json({
            message: "Задача не найдена."
        });
    }

    if (task.userId !== req.session.userId) {
        return res.status(403).json({
            message: "Доступ запрещён. Эта задача принадлежит другому пользователю."
        });
    }

    req.task = task;
    next();
}

// Статические файлы
app.use(express.static(__dirname));

// Вход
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

        req.session.save(saveError => {
            if (saveError) {
                return res.status(500).json({
                    message: "Не удалось сохранить сессию."
                });
            }

            res.status(200).json({
                message: "Вход выполнен успешно.",
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name
                }
            });
        });
    });
});

// Получение профиля
app.get("/api/profile", requireAuth, (req, res) => {
    const user = users.find(item => item.id === req.session.userId);

    if (!user) {
        return res.status(401).json({
            message: "Пользователь не найден."
        });
    }

    res.json({
        user: {
            id: user.id,
            username: user.username,
            name: user.name
        }
    });
});

// Получение только своих задач
app.get("/api/tasks", requireAuth, (req, res) => {
    const userTasks = tasks.filter(
        task => task.userId === req.session.userId
    );

    res.json({
        tasks: userTasks
    });
});

// Добавление собственной задачи
app.post("/api/tasks", requireAuth, (req, res) => {
    const { title, description = "" } = req.body || {};

    if (
        typeof title !== "string" ||
        typeof description !== "string" ||
        !title.trim() ||
        title.length > 120 ||
        description.length > 1000
    ) {
        return res.status(400).json({
            message: "Проверьте название и описание задачи."
        });
    }

    const newTask = {
        id: nextTaskId++,
        userId: req.session.userId,
        title: title.trim(),
        description: description.trim(),
        completed: false
    };

    tasks.push(newTask);

    res.status(201).json({
        message: "Задача успешно добавлена.",
        task: newTask
    });
});

// Изменение своей задачи
app.patch("/api/tasks/:id", requireAuth, findOwnedTask, (req, res) => {
    const { completed } = req.body || {};

    if (typeof completed !== "boolean") {
        return res.status(400).json({
            message: "Некорректный статус задачи."
        });
    }

    req.task.completed = completed;

    res.json({
        message: "Задача обновлена.",
        task: req.task
    });
});

// Удаление своей задачи
app.delete("/api/tasks/:id", requireAuth, findOwnedTask, (req, res) => {
    tasks = tasks.filter(task => task.id !== req.task.id);

    res.json({
        message: "Задача удалена."
    });
});

// Выход
app.post("/api/logout", requireAuth, (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                message: "Ошибка завершения сессии."
            });
        }

        res.clearCookie("taskmanager.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        res.json({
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

// Обработка внутренних ошибок
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        message: "Внутренняя ошибка сервера."
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("TaskManager успешно запущен!");
    console.log(`Адрес: http://localhost:${PORT}`);
    console.log("------------------------------------");
});
