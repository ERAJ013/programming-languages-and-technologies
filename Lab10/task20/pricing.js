export function calculateOrderTotals(items) {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Правило столовой: при заказе на сумму свыше 2500 ₸ предоставляется скидка 10%
    let discount = 0;
    if (subtotal > 2500) {
        discount = subtotal * 0.10;
    }

    const total = subtotal - discount;

    return {
        subtotal: Math.round(subtotal),
        discount: Math.round(discount),
        total: Math.round(total)
    };
}