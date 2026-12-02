/**
 * Модуль валидации входных данных калькулятора скидки
 */

export function isNotEmpty(value) {
    return value !== null && value.trim() !== "";
}

export function isValidNumber(value) {
    const num = Number(value);
    return Number.isFinite(num);
}

export function validateInputData(priceStr, discountStr) {
    if (!isNotEmpty(priceStr) || !isNotEmpty(discountStr)) {
        throw new Error("Ошибка: Одно или оба поля не заполнены.");
    }

    if (!isValidNumber(priceStr) || !isValidNumber(discountStr)) {
        throw new Error("Ошибка: Введите числовые значения.");
    }

    const price = Number(priceStr);
    const discount = Number(discountStr);

    if (price < 0) {
        throw new Error("Ошибка: Цена не может быть отрицательной.");
    }

    if (discount < 0 || discount > 100) {
        throw new Error("Ошибка: Скидка должна находиться в диапазоне от 0 до 100%.");
    }

    return { price, discount };
}