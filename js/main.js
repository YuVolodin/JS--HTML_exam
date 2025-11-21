'use strict';
'use strict';

// Автоматическая очистка тестовых данных при первом запуске
if (!localStorage.getItem('projectInitialized')) {
    steelStorage.clearAll();
    localStorage.setItem('projectInitialized', 'true');
    console.log(' Тестовые данные очищены для демонстрации');
}
// Главная страница МеталлПром
console.log('Главная страница загружена');

// Проверка работы WebStorage для демонстрации
const user = steelStorage.getUser();
if (user) {
    console.log(' WebStorage: данные пользователя сохранены');
    console.log(' Пользователь:', user.name);
    console.log(' Email:', user.email);
} else {
    console.log('ℹ WebStorage: нет сохраненных данных пользователя');
}


function initUserWelcome() {
    const user = steelStorage.getUser();
    if (user && user.name && user.name !== 'Не указано') {
        // Приветствие
        const welcomeMsg = document.createElement('div');
        welcomeMsg.style.cssText = `
            text-align: center;
            padding: 1rem;
            background: rgba(52, 152, 219, 0.1);
            border-radius: 8px;
            margin: 1rem auto;
            max-width: 600px;
        `;
        welcomeMsg.innerHTML = `
            <p> Добро пожаловать, ${user.name}!</p>
            <small>Рады видеть вас снова</small>
        `;
        
        
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.after(welcomeMsg);
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log(' DOM готов, инициализация главной страницы');
    initUserWelcome();
});