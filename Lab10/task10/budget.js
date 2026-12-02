/**
 * Модуль бизнес-логики бюджета
 */
let transactions = [];
let balance = 0;

export function addTransaction(description, amount) {
    const transaction = {
        id: Date.now(),
        description,
        amount
    };

    transactions.push(transaction);
    balance += amount;

    return {
        transaction,
        currentBalance: balance,
        allTransactions: [...transactions]
    };
}

export function getBalance() {
    return balance;
}

export function getTransactions() {
    return [...transactions];
}