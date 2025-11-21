'use strict';

// ВЫПОЛНЕНО ТРЕБОВАНИЕ 4: WebStorage (localStorage)
console.log(' Загрузка SteelStorage...');

// Проверка доступности localStorage
if (typeof window.localStorage === 'undefined') {
    console.error(' localStorage не поддерживается браузером');
}

class SteelStorage {
    constructor() {
        this.storage = window.localStorage;
        this.currentUserKey = 'currentSteelUser';
        this.queriesKey = 'steelQueries';
        console.log(' SteelStorage инициализирован');
    }

    // Сохранение данных пользователя
    saveUser(userData) {
        console.log(' Сохранение пользователя:', userData);
        
        if (!userData || typeof userData !== 'object') {
            console.error(' Некорректные данные пользователя');
            return false;
        }

        try {
            userData.lastLogin = new Date().toISOString();
            userData.userSince = userData.userSince || new Date().toISOString();
            
            const jsonData = JSON.stringify(userData);
            this.storage.setItem(this.currentUserKey, jsonData);
            console.log(' Пользователь сохранен');
            return true;
        } catch (error) {
            console.error(' Ошибка сохранения:', error);
            return false;
        }
    }

    // Получение данных пользователя
    getUser() {
        const data = this.storage.getItem(this.currentUserKey);
        if (!data) {
            console.log('Данные пользователя не найдены');
            return null;
        }

        try {
            return JSON.parse(data);
        } catch (error) {
            console.error(' Ошибка парсинга:', error);
            return null;
        }
    }

    // Сохранение запроса
    saveQuery(queryData) {
        console.log(' Сохранение запроса:', queryData);
        
        if (!queryData || typeof queryData !== 'object') {
            console.error(' Некорректные данные запроса');
            return false;
        }

        try {
            const queries = this.getQueries();
            queryData.id = Date.now();
            queryData.createdAt = new Date().toISOString();
            
            queries.push(queryData);
            const jsonData = JSON.stringify(queries);
            this.storage.setItem(this.queriesKey, jsonData);
            console.log(' Запрос сохранен');
            return queryData.id;
        } catch (error) {
            console.error(' Ошибка сохранения:', error);
            return false;
        }
    }

    // Получение всех запросов
    getQueries() {
        const data = this.storage.getItem(this.queriesKey);
        if (!data) {
            return [];
        }

        try {
            return JSON.parse(data);
        } catch (error) {
            console.error(' Ошибка парсинга:', error);
            return [];
        }
    }

    // Очистка всех данных (для тестирования)
    clearAll() {
        this.storage.clear();
        console.log(' Все данные очищены');
        return true;
    }
}

// Глобальный экземпляр для использования в формах
window.steelStorage = new SteelStorage();

console.log(' SteelStorage готов к использованию');