const STORAGE_KEY = "var3_book_catalog";

let books = loadCatalog();

function loadCatalog() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return ["Мастер и Маргарита", "Преступление и наказание", "1984"];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCatalog() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function showStatus(msg) {
    const box = document.getElementById("statusBox");
    box.textContent = msg;
    box.classList.add("visible");
}

function addBook() {
    const input = document.getElementById("bookTitle");
    const title = input.value.trim();

    if (!title) {
        showStatus("Ошибка: название книги не может быть пустым.");
        return;
    }

    const exists = books.some((item) => item.toLowerCase() === title.toLowerCase());
    if (exists) {
        showStatus(`Книга «${title}» уже есть в каталоге.`);
        return;
    }

    books.push(title);
    saveCatalog();
    input.value = "";
    renderCatalog();
    showStatus(`Добавлена книга: «${title}».`);
}

function removeBook(titleToDelete) {
    const index = books.findIndex((item) => item.toLowerCase() === titleToDelete.toLowerCase());
    if (index === -1) {
        showStatus(`Ошибка: книга «${titleToDelete}» не найдена.`);
        return;
    }

    const [removed] = books.splice(index, 1);
    saveCatalog();
    renderCatalog();
    showStatus(`Удалена книга: «${removed}».`);
}

function renderCatalog() {
    const listEl = document.getElementById("catalogList");
    const emptyEl = document.getElementById("emptyText");
    const badgeEl = document.getElementById("totalBadge");
    const query = document.getElementById("searchQuery").value.trim().toLowerCase();

    listEl.innerHTML = "";

    const matched = books.filter((title) => title.toLowerCase().includes(query));
    badgeEl.textContent = `Найдено: ${matched.length} / Всего: ${books.length}`;

    if (books.length === 0) {
        emptyEl.textContent = "Каталог пуст.";
        emptyEl.style.display = "block";
        return;
    }

    if (matched.length === 0) {
        emptyEl.textContent = `По запросу «${query}» ничего не найдено.`;
        emptyEl.style.display = "block";
        return;
    }

    emptyEl.style.display = "none";

    matched.forEach((title) => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = title;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "del-btn";
        delBtn.textContent = "Удалить";
        delBtn.addEventListener("click", () => removeBook(title));

        li.appendChild(span);
        li.appendChild(delBtn);
        listEl.appendChild(li);
    });
}

document.getElementById("addBtn").addEventListener("click", addBook);
document.getElementById("bookTitle").addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBook();
});
document.getElementById("searchQuery").addEventListener("input", renderCatalog);
document.getElementById("clearSearchBtn").addEventListener("click", () => {
    document.getElementById("searchQuery").value = "";
    renderCatalog();
    showStatus("Поиск сброшен.");
});

renderCatalog();