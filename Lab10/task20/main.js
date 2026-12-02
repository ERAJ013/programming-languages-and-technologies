import { getMenu, findMenuItem } from "./modules/menu.js";
import { addDishToOrder, removeDishFromOrder, updateOrderStatus, clearOrder } from "./modules/orders.js";

const menuListEl = document.querySelector("#menuList");
const orderListEl = document.querySelector("#orderList");
const subtotalEl = document.querySelector("#subtotal");
const discountEl = document.querySelector("#discount");
const totalEl = document.querySelector("#total");
const checkoutBtn = document.querySelector("#checkoutBtn");
const orderStatusEl = document.querySelector("#orderStatus");

// Инициализация интерфейса меню
function renderMenu() {
    const menu = getMenu();
    menuListEl.innerHTML = "";

    menu.forEach(dish => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "menu-item";
        itemDiv.innerHTML = `
            <div>
                <strong>${dish.name}</strong><br>
                <small>${dish.price} ₸</small>
            </div>
            <button class="add-btn" data-id="${dish.id}">Добавить</button>
        `;
        menuListEl.appendChild(itemDiv);
    });

    // Обработка кликов по кнопкам меню через addEventListener
    menuListEl.querySelectorAll(".add-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = Number(e.target.dataset.id);
            const dish = findMenuItem(id);
            if (dish) {
                const orderData = addDishToOrder(dish);
                updateUI(orderData);
            }
        });
    });
}

// Обновление интерфейса заказа
function updateUI(orderData) {
    orderListEl.innerHTML = "";

    if (orderData.items.length === 0) {
        orderListEl.innerHTML = `<li class="empty-msg">Корзина пуста</li>`;
        checkoutBtn.disabled = true;
    } else {
        checkoutBtn.disabled = false;
        orderData.items.forEach(item => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span>${item.name} (x${item.quantity})</span>
                <span>${item.price * item.quantity} ₸ 
                    <button class="remove-btn" data-id="${item.id}" style="background:#ef4444; color:white; padding:2px 6px; margin-left:5px;">×</button>
                </span>
            `;
            orderListEl.appendChild(li);
        });

        // Слушатели для удаления элементов из заказа
        orderListEl.querySelectorAll(".remove-btn").forEach(delBtn => {
            delBtn.addEventListener("click", (e) => {
                const id = Number(e.target.dataset.id);
                const updatedData = removeDishFromOrder(id);
                updateUI(updatedData);
            });
        });
    }

    subtotalEl.textContent = `${orderData.subtotal} ₸`;
    discountEl.textContent = `${orderData.discount} ₸`;
    totalEl.textContent = `${orderData.total} ₸`;
    orderStatusEl.textContent = `Статус: ${orderData.status}`;
}

// Событие оформления заказа
checkoutBtn.addEventListener("click", () => {
    updateOrderStatus("Готовится на кухне 👨‍🍳");
    const finalData = clearOrder();
    updateUI(finalData);
    checkoutBtn.disabled = true;
    orderStatusEl.textContent = "Статус: Заказ успешно оформлен и передан на кухню!";
});

// Запуск при загрузке
renderMenu();