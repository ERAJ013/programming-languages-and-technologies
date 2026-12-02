/**
 * Модуль форматирования данных
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'KZT',
        maximumFractionDigits: 0
    }).format(amount);
}