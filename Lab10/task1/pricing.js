import { validateInputData } from "./validators.js";

/**
 * Расчет суммы скидки и конечной стоимости товара
 */
export function calculateDiscount(priceStr, discountStr) {
    // Вызов функции проверки (импорт из validators.js)
    const { price, discount } = validateInputData(priceStr, discountStr);

    const discountAmount = (price * discount) / 100;
    const finalPrice = price - discountAmount;

    return {
        originalPrice: price,
        discountPercent: discount,
        discountAmount: Number(discountAmount.toFixed(2)),
        finalPrice: Number(finalPrice.toFixed(2))
    };
}

/**
 * Функция форматирования результата для вывода
 */
export function formatResultString(data) {
    return `Цена: ${data.originalPrice} | Скидка: ${data.discountPercent}% | Экономия: ${data.discountAmount} | Итог: ${data.finalPrice}`;
}