
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

// Дочерний компонент товара
function ProductCard({ product, onAdd }) {
    return (
        <div className="product-card">
            <div className="product-image">{product.icon}</div>

            <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="product-bottom">
                    <strong>{product.price.toLocaleString('ru-RU')} ₸</strong>

                    <button onClick={() => onAdd(product)}>
                        Добавить
                    </button>
                </div>
            </div>
        </div>
    );
}

// Родительский компонент
function App() {
    const products = [
        {
            id: 1,
            name: 'Ноутбук',
            description: 'Современный ноутбук для работы и учёбы.',
            price: 350000,
            icon: '💻'
        },
        {
            id: 2,
            name: 'Смартфон',
            description: 'Стильный смартфон с хорошей камерой.',
            price: 220000,
            icon: '📱'
        },
        {
            id: 3,
            name: 'Наушники',
            description: 'Беспроводные наушники с чистым звуком.',
            price: 45000,
            icon: '🎧'
        },
        {
            id: 4,
            name: 'Умные часы',
            description: 'Удобные часы для повседневной жизни.',
            price: 65000,
            icon: '⌚'
        }
    ];

    const [cart, setCart] = useState([]);

    // Добавление товара
    function addToCart(product) {
        setCart(currentCart => {
            const existing = currentCart.find(
                item => item.id === product.id
            );

            if (existing) {
                return currentCart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...currentCart, { ...product, quantity: 1 }];
        });
    }

    // Удаление товара
    function removeFromCart(productId) {
        setCart(currentCart =>
            currentCart.filter(item => item.id !== productId)
        );
    }

    // Изменение количества
    function changeQuantity(productId, amount) {
        setCart(currentCart =>
            currentCart
                .map(item =>
                    item.id === productId
                        ? { ...item, quantity: item.quantity + amount }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    }

    // Очистка корзины
    function clearCart() {
        setCart([]);
    }

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    return (
        <div className="app">
            <header className="header">
                <div className="container header-content">
                    <div className="logo">🛍 ShopZone</div>

                    <div className="cart-indicator">
                        🛒 Корзина: <strong>{totalQuantity}</strong>
                    </div>
                </div>
            </header>

            <main className="container main">
                <section className="intro">
                    <span className="eyebrow">ONLINE SHOPPING</span>
                    <h1>Наш магазин</h1>
                    <p>Выбирайте товары и добавляйте их в корзину</p>
                </section>

                <div className="content">
                    <section className="catalog">
                        <h2>Каталог товаров</h2>

                        <div className="products">
                            {products.map(product => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onAdd={addToCart}
                                />
                            ))}
                        </div>
                    </section>

                    <aside className="cart">
                        <h2>Ваша корзина</h2>

                        {cart.length === 0 ? (
                            <p className="empty">
                                Корзина пока пуста 🛒
                            </p>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cart.map(item => (
                                        <div
                                            className="cart-item"
                                            key={item.id}
                                        >
                                            <div className="cart-item-info">
                                                <strong>{item.name}</strong>
                                                <span>
                                                    {item.price.toLocaleString('ru-RU')} ₸
                                                </span>
                                            </div>

                                            <div className="quantity">
                                                <button
                                                    onClick={() =>
                                                        changeQuantity(item.id, -1)
                                                    }
                                                    aria-label="Уменьшить количество"
                                                >
                                                    −
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button
                                                    onClick={() =>
                                                        changeQuantity(item.id, 1)
                                                    }
                                                    aria-label="Увеличить количество"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button
                                                className="remove"
                                                onClick={() =>
                                                    removeFromCart(item.id)
                                                }
                                            >
                                                Удалить
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-total">
                                    <span>Количество товаров:</span>
                                    <strong>{totalQuantity}</strong>
                                </div>

                                <div className="cart-total final-total">
                                    <span>Итого:</span>
                                    <strong>
                                        {totalPrice.toLocaleString('ru-RU')} ₸
                                    </strong>
                                </div>

                                <button
                                    className="clear-button"
                                    onClick={clearCart}
                                >
                                    Очистить корзину
                                </button>
                            </>
                        )}
                    </aside>
                </div>

                <section className="info">
                    <h3>О приложении</h3>
                    <p>
                        Интернет-магазин разработан с использованием React.
                        Компонент ProductCard получает данные через props
                        и передаёт событие добавления товара родительскому
                        компоненту App. Родитель хранит корзину в useState
                        и автоматически рассчитывает общую стоимость.
                    </p>
                </section>
            </main>

            <footer className="footer">
                Лабораторная работа №11 | Задача №11 | React + JavaScript
            </footer>
        </div>
    );
}

createRoot(document.getElementById('root')).render(<App />);
