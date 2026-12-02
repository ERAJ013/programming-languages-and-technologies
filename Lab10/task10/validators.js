/**
 * Модуль валидации для калькулятора бюджета
 */
export function validateTransactionInput(description, amountStr) {
    if (!description || description.trim() === "") {
        throw new Error("Ошибка: Описание транзакции не может быть пустым.");
    }

    if (!amountStr || amountStr.trim() === "") {
        throw new Error("Ошибка: Укажите сумму транзакции.");
    }

    const amount = Number(amountStr);
    if (!Number.isFinite(amount)) {
        throw new Error("Ошибка: Сумма должна быть числом.");
    }

    if (amount === 0) {
        throw new Error("Ошибка: Сумма не может быть равна нулю.");
    }

    return description.trim();
}