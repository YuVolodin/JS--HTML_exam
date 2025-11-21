'use strict';

// ВЫПОЛНЕНО ТРЕБОВАНИЕ 7: Geolocation API
class LocationService {
    constructor() {
        this.locationResult = document.getElementById('location-result');
        this.getLocationBtn = document.getElementById('get-location-btn');
        
        this.init();
    }

    init() {
        if (this.getLocationBtn === null) {
            console.warn('Кнопка геолокации не найдена');
            return;
        }

        this.getLocationBtn.addEventListener('click', () => {
            this.getUserLocation();
        });
    }

    getUserLocation() {
        // Проверка поддержки геолокации браузером
        if (!navigator.geolocation) {
            this.showError('Геолокация не поддерживается вашим браузером');
            return;
        }

        // Показываем сообщение о загрузке
        this.showMessage('Определяем ваше местоположение...');

        // Запрашиваем местоположение
        navigator.geolocation.getCurrentPosition(
            (position) => this.handleSuccess(position),
            (error) => this.handleError(error),
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    }

    handleSuccess(position) {
        if (position === null) {
            this.showError('Не удалось получить данные о местоположении');
            return;
        }

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        // Проверка на валидные координаты
        if (latitude === null || longitude === null) {
            this.showError('Получены некорректные координаты');
            return;
        }

        this.showLocation(latitude, longitude, accuracy);
        this.calculateDistance(latitude, longitude);
    }

    handleError(error) {
        let errorMessage = 'Неизвестная ошибка';

        switch(error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'Доступ к геолокации запрещен. Разрешите доступ в настройках браузера.';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'Информация о местоположении недоступна.';
                break;
            case error.TIMEOUT:
                errorMessage = 'Время ожидания запроса истекло.';
                break;
        }

        this.showError(errorMessage);
    }

    showLocation(lat, lon, accuracy) {
        const locationHTML = `
            <div class="location-success">
                <h4> Ваше местоположение определено!</h4>
                <p><strong>Широта:</strong> ${lat.toFixed(6)}°</p>
                <p><strong>Долгота:</strong> ${lon.toFixed(6)}°</p>
                <p><strong>Точность:</strong> ±${Math.round(accuracy)} метров</p>
                <div class="location-actions">
                    <button onclick="openInGoogleMaps(${lat}, ${lon})" 
                            class="map-btn">Открыть в Google Maps</button>
                    <button onclick="openInYandexMaps(${lat}, ${lon})" 
                            class="map-btn">Открыть в Яндекс.Картах</button>
                </div>
            </div>
        `;

        if (this.locationResult !== null) {
            this.locationResult.innerHTML = locationHTML;
        }
    }

    calculateDistance(userLat, userLon) {
        // Координаты нашего производства в Магнитогорске
        const factoryLat = 53.407199;
        const factoryLon = 58.979057;
        
        const distance = this.calculateDistanceBetween(userLat, userLon, factoryLat, factoryLon);
        
        const distanceElement = document.createElement('p');
        distanceElement.innerHTML = `<strong>Расстояние до нашего производства в Магнитогорске:</strong> ${distance} км`;
        
        if (this.locationResult !== null) {
            this.locationResult.querySelector('.location-success')?.appendChild(distanceElement);
        }
    }

    // Формула гаверсинусов для расчета расстояния между точками
    calculateDistanceBetween(lat1, lon1, lat2, lon2) {
        const R = 6371; // Радиус Земли в км
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return Math.round(distance);
    }

    toRad(degrees) {
        return degrees * (Math.PI/180);
    }

    showMessage(message) {
        if (this.locationResult !== null) {
            this.locationResult.innerHTML = `<p class="loading">⏳ ${message}</p>`;
        }
    }

    showError(message) {
        if (this.locationResult !== null) {
            this.locationResult.innerHTML = `<p class="error">❌ ${message}</p>`;
        }
    }
}

// Глобальные функции для кнопок карт
function openInGoogleMaps(lat, lon) {
    window.open(`https://www.google.com/maps?q=${lat},${lon}`, '_blank');
}

function openInYandexMaps(lat, lon) {
    window.open(`https://yandex.ru/maps/?pt=${lon},${lat}&z=15&l=map`, '_blank');
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    new LocationService();
});