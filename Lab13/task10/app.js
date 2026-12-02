const STORAGE_KEY = "var8_orders_queue";

class OrderQueueFIFO {
    constructor(initialItems = []) {
        this.items = [...initialItems];
    }

    enqueue(order) {
        this.items.push(order);
    }

    dequeue() {
        if (this.isEmpty()) return null;
        return this.items.shift();
    }

    findByNumber(number) {
        const target = number.trim().toLowerCase();
        const index = this.items.findIndex((item) => item.number.toLowerCase() === target);
        if (index === -1) return null;
        return { order: this.items[index], position: index + 1 };
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    getAll() {
        return [...this.items];
    }
}

function loadOrders() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return [
            { number: "ORD-101", customer: "Алия — Наушники" },
            { number: "ORD-102", customer: "Дамир — Клавиатура" },
            { number: "ORD-103", customer: "Тимур — Коврик для мыши" }
        ];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

const queue = new OrderQueueFIFO(loadOrders());

function saveOrders() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue.getAll()));
}

function showStatus(msg) {
    const box = document.getElementById("statusBox");
    box.textContent = msg;
    box.classList.add("visible");
}

function addOrder() {
    const numInput = document.getElementById("orderNumber");
    const custInput = document.getElementById("orderCustomer");

    const number = numInput.value.trim();
    const customer = custInput.value.trim();

    if (!number || !customer) {
        showStatus("Ошибка: укажите и номер заказа, и описание/клиента.");
        return;
    }

    const duplicate = queue.getAll().some((o) => o.number.toLowerCase() === number.toLowerCase());
    if (duplicate) {
        showStatus(`Ошибка: заказ с номером «${number}» уже есть в очереди.`);
        return;
    }

    queue.enqueue({ number, customer });
    saveOrders();

    numInput.value = "";
    custInput.value = "";
    renderQueue();
    buildReport();
    showStatus(`Заказ «${number}» добавлен в конец очереди (FIFO).`);
}

function serveFirstOrder() {
    if (queue.isEmpty()) {
        showStatus("Очередь пуста: выдавать нечего.");
        return;
    }

    const served = queue.dequeue();
    saveOrders();
    renderQueue();
    buildReport();
    showStatus(`Выдан первый заказ: «${served.number}» (${served.customer}).`);
}

function searchOrder() {
    const input = document.getElementById("searchOrderInput");
    const resultBox = document.getElementById("searchResult");
    const query = input.value.trim();

    if (!query) {
        resultBox.textContent = "Введите номер заказа для поиска.";
        resultBox.classList.add("visible");
        return;
    }

    if (queue.isEmpty()) {
        resultBox.textContent = "Очередь пуста, поиск не выполнен.";
        resultBox.classList.add("visible");
        return;
    }

    const found = queue.findByNumber(query);
    if (!found) {
        resultBox.textContent = `Заказ с номером «${query}» в очереди не найден.`;
        resultBox.classList.add("visible");
        return;
    }

    resultBox.textContent = `Найден заказ «${found.order.number}» (${found.order.customer}) — позиция в очереди: ${found.position} из ${queue.size()}.`;
    resultBox.classList.add("visible");
}

function buildReport() {
    const reportBox = document.getElementById("reportBox");
    const items = queue.getAll();

    if (items.length === 0) {
        reportBox.textContent = "Отчёт по очереди:\nОставшихся заказов нет (0). Все заказы обработаны.";
        return;
    }

    const lines = [
        "Отчёт по оставшимся заказам:",
        `Всего в очереди: ${items.length}`,
        `Следующий на выдачу: ${items[0].number} (${items[0].customer})`,
        "Список по порядку (FIFO):"
    ];

    items.forEach((order, idx) => {
        lines.push(`  ${idx + 1}. ${order.number} — ${order.customer}`);
    });

    reportBox.textContent = lines.join("\n");
}

function renderQueue() {
    const listEl = document.getElementById("ordersQueueList");
    const emptyEl = document.getElementById("emptyQueueText");
    const badgeEl = document.getElementById("queueCount");
    const items = queue.getAll();

    badgeEl.textContent = `В очереди: ${items.length}`;
    listEl.innerHTML = "";

    if (items.length === 0) {
        emptyEl.style.display = "block";
        return;
    }

    emptyEl.style.display = "none";

    items.forEach((order, idx) => {
        const li = document.createElement("li");

        const info = document.createElement("span");
        info.innerHTML = `<span class="order-tag">${idx + 1}. ${order.number}</span> — ${order.customer}`;

        li.appendChild(info);

        if (idx === 0) {
            const tag = document.createElement("span");
            tag.className = "first-label";
            tag.textContent = "Следующий (FIFO)";
            li.appendChild(tag);
        }

        listEl.appendChild(li);
    });
}

document.getElementById("addOrderBtn").addEventListener("click", addOrder);
document.getElementById("serveOrderBtn").addEventListener("click", serveFirstOrder);
document.getElementById("findOrderBtn").addEventListener("click", searchOrder);
document.getElementById("searchOrderInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchOrder();
});
document.getElementById("reportBtn").addEventListener("click", () => {
    buildReport();
    showStatus("Отчёт об оставшихся заказах обновлён.");
});

renderQueue();
buildReport();