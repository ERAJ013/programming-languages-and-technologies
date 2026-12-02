const STORAGE_KEY = "var16_task_scheduler";

class FIFOQueue {
    constructor(items = []) {
        this.items = [...items];
    }

    enqueue(item) {
        this.items.push(item);
    }

    dequeue() {
        if (this.isEmpty()) return null;
        return this.items.shift();
    }

    isEmpty() {
        return this.items.length === 0;
    }

    getAll() {
        return [...this.items];
    }
}

const DEFAULT_DATA = {
    urgent: ["Исправить критический баг на сервере", "Проверить оплату заказа"],
    normal: ["Обновить документацию", "Написать юнит-тесты", "Прибраться в репозитории"],
    done: []
};

function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    try {
        const parsed = JSON.parse(raw);
        return {
            urgent: Array.isArray(parsed.urgent) ? parsed.urgent : [],
            normal: Array.isArray(parsed.normal) ? parsed.normal : [],
            done: Array.isArray(parsed.done) ? parsed.done : []
        };
    } catch {
        return structuredClone(DEFAULT_DATA);
    }
}

let state = loadState();
let urgentQueue = new FIFOQueue(state.urgent);
let normalQueue = new FIFOQueue(state.normal);
let completedTasks = [...state.done];

function saveState() {
    state = {
        urgent: urgentQueue.getAll(),
        normal: normalQueue.getAll(),
        done: [...completedTasks]
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showStatus(msg) {
    const box = document.getElementById("statusBox");
    box.textContent = msg;
    box.classList.add("visible");
}

function addTask() {
    const titleInput = document.getElementById("taskTitle");
    const prioritySelect = document.getElementById("taskPriority");

    const title = titleInput.value.trim();
    const priority = prioritySelect.value;

    if (!title) {
        showStatus("Ошибка: введите название задачи.");
        return;
    }

    if (priority === "urgent") {
        urgentQueue.enqueue(title);
    } else {
        normalQueue.enqueue(title);
    }

    saveState();
    titleInput.value = "";
    renderAll();

    const label = priority === "urgent" ? "срочную" : "обычную";
    showStatus(`Задача «${title}» добавлена в ${label} очередь (FIFO).`);
}

function runNextTask() {
    if (!urgentQueue.isEmpty()) {
        const task = urgentQueue.dequeue();
        completedTasks.unshift({ title: task, priority: "urgent" });
        saveState();
        renderAll();
        showStatus(`Выполнена СРОЧНАЯ задача: «${task}».`);
        return;
    }

    if (!normalQueue.isEmpty()) {
        const task = normalQueue.dequeue();
        completedTasks.unshift({ title: task, priority: "normal" });
        saveState();
        renderAll();
        showStatus(`Срочных задач нет. Выполнена ОБЫЧНАЯ задача: «${task}».`);
        return;
    }

    showStatus("Обе очереди пусты: выполнять нечего.");
}

function resetDemo() {
    urgentQueue = new FIFOQueue(DEFAULT_DATA.urgent);
    normalQueue = new FIFOQueue(DEFAULT_DATA.normal);
    completedTasks = [];
    saveState();
    renderAll();
    showStatus("Демо-очереди восстановлены.");
}

function renderQueueList(listEl, emptyEl, countEl, items, isUrgent) {
    countEl.textContent = String(items.length);
    listEl.innerHTML = "";

    if (items.length === 0) {
        emptyEl.style.display = "block";
        return;
    }

    emptyEl.style.display = "none";

    items.forEach((title, idx) => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = `${idx + 1}. ${title}`;
        li.appendChild(span);

        if (idx === 0) {
            const tag = document.createElement("span");
            tag.className = "next-tag";
            tag.textContent = isUrgent ? "1-й приоритет" : "Следующая (FIFO)";
            li.appendChild(tag);
        }

        listEl.appendChild(li);
    });
}

function renderDoneList() {
    const listEl = document.getElementById("doneList");
    const emptyEl = document.getElementById("emptyDone");
    const countEl = document.getElementById("doneCount");

    countEl.textContent = String(completedTasks.length);
    listEl.innerHTML = "";

    if (completedTasks.length === 0) {
        emptyEl.style.display = "block";
        return;
    }

    emptyEl.style.display = "none";

    completedTasks.forEach((entry) => {
        const li = document.createElement("li");

        const titleSpan = document.createElement("span");
        titleSpan.textContent = entry.title;

        const prioSpan = document.createElement("span");
        prioSpan.className = entry.priority === "urgent" ? "tag-u" : "tag-n";
        prioSpan.textContent = entry.priority === "urgent" ? "Срочная" : "Обычная";

        li.appendChild(titleSpan);
        li.appendChild(prioSpan);
        listEl.appendChild(li);
    });
}

function renderAll() {
    renderQueueList(
        document.getElementById("urgentList"),
        document.getElementById("emptyUrgent"),
        document.getElementById("urgentCount"),
        urgentQueue.getAll(),
        true
    );
    renderQueueList(
        document.getElementById("normalList"),
        document.getElementById("emptyNormal"),
        document.getElementById("normalCount"),
        normalQueue.getAll(),
        false
    );
    renderDoneList();
}

document.getElementById("addTaskBtn").addEventListener("click", addTask);
document.getElementById("taskTitle").addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
});
document.getElementById("runNextBtn").addEventListener("click", runNextTask);
document.getElementById("resetDemoBtn").addEventListener("click", resetDemo);

renderAll();