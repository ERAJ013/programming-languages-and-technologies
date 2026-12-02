import { addTransaction } from "./modules/budget.js";
import { formatCurrency } from "./modules/format.js";
import { validateTransactionInput } from "./modules/validators.js";

const descInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const addIncomeBtn = document.querySelector("#addIncomeBtn");
const addExpenseBtn = document.querySelector("#addExpenseBtn");
const balanceAmountSpan = document.querySelector("#balanceAmount");
const transactionsList = document.querySelector("#transactionsList");
const messageBox = document.querySelector("#messageBox");

function handleAddTransaction(isIncome) {
    messageBox.className = "";
    messageBox.style.display = "none";

    try {
        const rawDesc = descInput.value;
        const rawAmount = amountInput.value;

        // Проверка через validators.js
        const description = validateTransactionInput(rawDesc, rawAmount);
        
        let numericAmount = Number(rawAmount);
        // Если кнопка расхода, а пользователь ввел положительное число — делаем отрицательным
        if (!isIncome && numericAmount > 0) {
            numericAmount = -numericAmount;
        }
        // Если кнопка дохода, а введено отрицательное — делаем положительным
        if (isIncome && numericAmount < 0) {
            numericAmount = Math.abs(numericAmount);
        }

        // Вызываем бизнес-логику из budget.js
        const result = addTransaction(description, numericAmount);

        // Обновляем баланс
        balanceAmountSpan.textContent = formatCurrency(result.currentBalance);

        // Рендерим список транзакций в DOM
        renderTransactions(result.allTransactions);

        // Очищаем форму
        descInput.value = "";
        amountInput.value = "";
        
        messageBox.classList.add("success");
        messageBox.textContent = "Операция успешно добавлена!";
        messageBox.style.display = "block";

    } catch (error) {
        messageBox.classList.add("error");
        messageBox.textContent = error.message;
        messageBox.style.display = "block";
    }
}

function renderTransactions(items) {
    transactionsList.innerHTML = "";

    if (items.length === 0) {
        transactionsList.innerHTML = `<li class="empty-item">Операций пока нет</li>`;
        return;
    }

    items.forEach(item => {
        const li = document.createElement("li");
        const isIncome = item.amount > 0;
        li.className = isIncome ? "income" : "expense";
        
        li.innerHTML = `
            <span>${item.description}</span>
            <span>${isIncome ? "+" : ""}${formatCurrency(item.amount)}</span>
        `;
        transactionsList.appendChild(li);
    });
}

// Регистрация пользовательских событий через addEventListener
addIncomeBtn.addEventListener("click", () => handleAddTransaction(true));
addExpenseBtn.addEventListener("click", () => handleAddTransaction(false));