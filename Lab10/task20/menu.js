const menuItems = [
    { id: 1, name: "Борщ украинский", price: 850, category: "Супы" },
    { id: 2, name: "Суп куриный с лапшой", price: 700, category: "Супы" },
    { id: 3, name: "Плов узбекский", price: 1200, category: "Вторые блюда" },
    { id: 4, name: "Котлета по-киевски с пюре", price: 1100, category: "Вторые блюда" },
    { id: 5, name: "Салат «Оливье»", price: 550, category: "Салаты" },
    { id: 6, name: "Компот из сухофруктов", price: 250, category: "Напитки" },
    { id: 7, name: "Чай черный с лимоном", price: 150, category: "Напитки" }
];

export function getMenu() {
    return [...menuItems];
}

export function findMenuItem(id) {
    return menuItems.find(item => item.id === id);
}