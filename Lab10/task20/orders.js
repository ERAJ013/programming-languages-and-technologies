import { calculateOrderTotals } from "./pricing.js";

let currentOrder = [];
let orderStatus = "Создание заказа";

export function addDishToOrder(dish) {
    const existing = currentOrder.find(item => item.id === dish.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        currentOrder.push({ ...dish, quantity: 1 });
    }
    return getOrderData();
}

export function removeDishFromOrder(dishId) {
    currentOrder = currentOrder.filter(item => item.id !== dishId);
    return getOrderData();
}

export function getOrderData() {
    const totals = calculateOrderTotals(currentOrder);
    return {
        items: [...currentOrder],
        ...totals,
        status: orderStatus
    };
}

export function updateOrderStatus(newStatus) {
    orderStatus = newStatus;
    return orderStatus;
}

export function clearOrder() {
    currentOrder = [];
    orderStatus = "Заказ завершен";
    return getOrderData();
}