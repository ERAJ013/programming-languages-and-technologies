import { calculateDiscount, formatResultString } from "./modules/pricing.js";

// Получаем ссылки на элементы интерфейса (DOM)
const priceInput = document.querySelector("#price");
const discountInput = document.querySelector("#discount");
const calculateBtn = document.querySelector("#calculateBtn");
const resultBox = document.querySelector("#result");

// Функция обработки расчета
function handleCalculation() {
    resultBox.className = ""; // сбрасываем классы стилей

    try {
        const rawPrice = priceInput.value;
        const rawDiscount = discountInput.value;

        // Вызываем функцию из модуля расчетов
        const calculationData = calculateDiscount(rawPrice, rawDiscount);
        const outputText = formatResultString(calculationData);

        resultBox.classList.add("success");
        resultBox.textContent = outputText;
    } catch (error) {
        resultBox.classList.add("error");
        resultBox.textContent = error.message;
    }
}

// Регистрация пользовательских событий (addEventListener)
calculateBtn.addEventListener("click", handleCalculation);

// Дополнительное событие: расчет по нажатию клавиши Enter в любом поле ввода
document.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleCalculation();
    }
});