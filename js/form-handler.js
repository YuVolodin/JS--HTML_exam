'use strict';

console.log('Загрузка form-handler...');

// Загрузка DOM
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, инициализация формы...');
    
    const form = document.getElementById('steel-contact-form');

    // Обработчик отправки формы
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log(' Отправка формы...');
            
            if (validateForm()) {
                handleContactFormSubmit(new FormData(form));
            }
        });
    } else {
        console.error(' Форма не найдена!');
    }
});

function validateForm() {
    const email = document.getElementById('email');
    const name = document.getElementById('name');
    
    // Проверка обязательных полей
    if (name && !name.value.trim()) {
        showNotification(' Пожалуйста, укажите ваше имя', 'warning');
        name.focus();
        return false;
    }
    
    if (email && !email.value.trim()) {
        showNotification(' Пожалуйста, укажите ваш email для связи', 'warning');
        email.focus();
        return false;
    }

    // Валидация email
    if (email && email.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value.trim())) {
            showNotification(' Пожалуйста, введите корректный email адрес', 'warning');
            email.focus();
            return false;
        }
    }

    // Валидация телефона (если заполнен)
    const phone = document.getElementById('phone');
    if (phone && phone.value.trim() && !/^\d{10}$/.test(phone.value.trim())) {
        showNotification(' Пожалуйста, введите корректный номер телефона (10 цифр)', 'warning');
        phone.focus();
        return false;
    }

    return true;
}

function handleContactFormSubmit(formData) {
    console.log(' Обработка данных формы...');
    
    // Проверка доступности storage
    if (typeof steelStorage === 'undefined') {
        console.error(' SteelStorage не доступен!');
        showNotification(' Произошла техническая ошибка. Пожалуйста, попробуйте позже.', 'error');
        return false;
    }

    // Уведомление о начале обработки
    showNotification(' Обрабатываем ваш запрос...', 'info');

    // Подготовка данных пользователя
    const userData = {
        name: formData.get('name')?.trim() || 'Не указано',
        email: formData.get('email')?.trim() || 'Не указано',
        phone: formData.get('phone')?.trim() || 'Не указано',
        company: 'Клиент с сайта',
        lastActivity: 'contact_form',
        submittedAt: new Date().toISOString()
    };

    // Подготовка данных запроса
    const queryData = {
        productType: formData.get('product-type') || 'Не указано',
        quantity: formData.get('quantity') || 'Не указано',
        steelGrade: formData.get('steel-grade') || 'Не указано',
        deliveryDate: formData.get('delivery-date') || 'Не указано',
        color: formData.get('color-pref') || '#000000',
        comments: formData.get('comments')?.trim() || 'Нет комментариев',
        contactMethod: 'форма на сайте',
        status: 'новый'
    };

    console.log(' Сохраняем данные запроса:', { userData, queryData });

    // Ссохранение данных
    const userSaved = steelStorage.saveUser(userData);
    const querySaved = steelStorage.saveQuery(queryData);

    if (userSaved && querySaved) {
        console.log(' Все данные успешно сохранены!');
        
        // Успешное сообщение для пользователя
        showNotification('Спасибо! Ваш запрос отправлен. Наш менеджер свяжется с вами в течение часа.', 'success');
        
        // Краткая информация о запросе
        setTimeout(() => {
            showNotification(` Ваш запрос: ${queryData.productType}, ${queryData.quantity} тонн. Статус: принят в работу`, 'info');
        }, 1500);
        
        // Очистка формы
        const form = document.getElementById('steel-contact-form');
        if (form) {
            form.reset();
        }
        
        return true;
    } else {
        console.error(' Ошибка сохранения данных');
        showNotification(' Произошла ошибка при отправке запроса. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.', 'error');
        return false;
    }
}

function showNotification(message, type = 'info') {
    // Удаление предыдущих уведомлений
    const existingNotifications = document.querySelectorAll('.user-notification');
    existingNotifications.forEach(notification => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    });

    const notification = document.createElement('div');
    notification.className = `user-notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1.2rem 2rem;
        border-radius: 8px;
        color: white;
        z-index: 10000;
        animation: slideIn 0.3s ease forwards;
        font-family: Arial, sans-serif;
        font-size: 1rem;
        box-shadow: 0 6px 20px rgba(0,0,0,0.15);
        border: none;
        max-width: 400px;
        line-height: 1.5;
        backdrop-filter: blur(10px);
    `;

    // Стили в зависимости от типа
    switch (type) {
        case 'success':
            notification.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';
            notification.style.borderLeft = '4px solid #219653';
            break;
        case 'error':
            notification.style.background = 'linear-gradient(135deg, #e74c3c, #ff6b6b)';
            notification.style.borderLeft = '4px solid #c0392b';
            break;
        case 'warning':
            notification.style.background = 'linear-gradient(135deg, #f39c12, #f1c40f)';
            notification.style.borderLeft = '4px solid #e67e22';
            notification.style.color = '#2c3e50';
            break;
        default:
            notification.style.background = 'linear-gradient(135deg, #3498db, #5dade2)';
            notification.style.borderLeft = '4px solid #2980b9';
    }

    // Добавление иконки
    const icon = document.createElement('span');
    icon.style.marginRight = '10px';
    icon.style.fontSize = '1.2em';
    
    switch (type) {
        case 'success':
            icon.textContent = '✅';
            break;
        case 'error':
            icon.textContent = '❌';
            break;
        case 'warning':
            icon.textContent = '⚠️';
            break;
        default:
            icon.textContent = 'ℹ️';
    }
    
    notification.insertBefore(icon, notification.firstChild);
    document.body.appendChild(notification);

    // Автоматическое скрытие
    const duration = type === 'success' ? 5000 : 4000;
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, duration);
}

console.log(' Form-handler загружен');