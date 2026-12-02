
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

// Дочерний компонент
function LikeButton({ title, description, initialLikes }) {
    const [likes, setLikes] = useState(initialLikes);
    const [isLiked, setIsLiked] = useState(false);

    function handleLike() {
        if (isLiked) {
            setLikes(current => current - 1);
            setIsLiked(false);
        } else {
            setLikes(current => current + 1);
            setIsLiked(true);
        }
    }

    function handleReset() {
        setLikes(initialLikes);
        setIsLiked(false);
    }

    return (
        <section className="like-card">
            <div className="card-icon">
                {isLiked ? '❤️' : '🤍'}
            </div>

            <h2>{title}</h2>

            <p className="card-description">
                {description}
            </p>

            <div className="likes-count">
                <strong>{likes}</strong>
                <span>лайков</span>
            </div>

            <button
                className={`like-button ${isLiked ? 'liked' : ''}`}
                onClick={handleLike}
                aria-pressed={isLiked}
            >
                {isLiked ? '♥ Вам нравится' : '♡ Нравится'}
            </button>

            <button
                className="reset-button"
                onClick={handleReset}
            >
                Сбросить
            </button>
        </section>
    );
}

// Родительский компонент
function App() {
    return (
        <div className="app">

            <header className="header">
                <div className="container header-content">
                    <div className="logo">♥ LikeApp</div>
                    <span className="header-label">
                        React Application
                    </span>
                </div>
            </header>

            <main className="container main">

                <div className="intro">
                    <span className="eyebrow">
                        LABORATORY WORK №11
                    </span>

                    <h1>Счётчик лайков</h1>

                    <p>
                        Делитесь впечатлениями и ставьте лайки
                        любимым публикациям!
                    </p>
                </div>

                <div className="cards">

                    <LikeButton
                        title="Любимые фотографии"
                        description="Счётчик лайков для первой публикации."
                        initialLikes={12}
                    />

                    <LikeButton
                        title="Любимые проекты"
                        description="Независимый счётчик для второй публикации."
                        initialLikes={5}
                    />

                </div>

                <div className="info">
                    <h3>Как работает приложение?</h3>

                    <p>
                        Каждый компонент LikeButton получает данные
                        через props и хранит собственное состояние
                        с помощью useState. При нажатии на кнопку
                        количество лайков изменяется автоматически.
                        Два счётчика работают независимо друг от друга.
                    </p>
                </div>

            </main>

            <footer className="footer">
                Лабораторная работа №11 | Задача №1 | React + JavaScript
            </footer>

        </div>
    );
}

createRoot(document.getElementById('root')).render(<App />);
