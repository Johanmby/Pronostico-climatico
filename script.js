 const API_KEY = '9960dcf68f3f1c1eb950192f27d4eaf6';
        let searchHistory = [];

        document.getElementById('cityInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchWeather();
            }
        });

        async function searchWeather() {
            const city = document.getElementById('cityInput').value.trim();
            
            if (!city) {
                showError('Por favor ingresa el nombre de una ciudad');
                return;
            }

            showLoading(true);
            hideError();

            try {
                const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=es`;
                console.log('Fetching:', url);
                
                const response = await fetch(url);

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error('Error de autenticación con la API. Verifica la API key.');
                    } else if (response.status === 404) {
                        throw new Error('Ciudad no encontrada');
                    } else {
                        throw new Error(`Error ${response.status}: ${response.statusText}`);
                    }
                }

                const data = await response.json();
                displayWeather(data);
                addToHistory(data);
                
            } catch (error) {
                showError('No se pudo encontrar la ciudad. Verifica el nombre e intenta nuevamente.');
            } finally {
                showLoading(false);
            }
        }

        function displayWeather(data) {
            document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
            document.getElementById('weatherDescription').textContent = data.weather[0].description;
            document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
            document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
            document.getElementById('humidity').textContent = `${data.main.humidity}%`;
            document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
            document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
            document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
            document.getElementById('clouds').textContent = `${data.clouds.all}%`;
            
            const iconCode = data.weather[0].icon;
            document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
            
            document.getElementById('weatherCard').classList.add('show');
        }

        function addToHistory(data) {
            const historyItem = {
                city: data.name,
                country: data.sys.country,
                temp: Math.round(data.main.temp),
                feelsLike: Math.round(data.main.feels_like),
                description: data.weather[0].description,
                icon: data.weather[0].icon,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                pressure: data.main.pressure,
                visibility: (data.visibility / 1000).toFixed(1),
                clouds: data.clouds.all,
                timestamp: new Date().toLocaleString('es-ES')
            };

            const existingIndex = searchHistory.findIndex(
                item => item.city === historyItem.city && item.country === historyItem.country
            );

            if (existingIndex !== -1) {
                searchHistory[existingIndex] = historyItem;
            } else {
                searchHistory.unshift(historyItem);
            }

            updateHistoryDisplay();
        }

        function updateHistoryDisplay() {
            const historyList = document.getElementById('historyList');
            const historySection = document.getElementById('historySection');

            if (searchHistory.length === 0) {
                historySection.style.display = 'none';
                return;
            }

            historySection.style.display = 'block';
            historyList.innerHTML = '';

            searchHistory.forEach((item, index) => {
                const div = document.createElement('div');
                div.className = 'history-item';
                div.innerHTML = `
                    <div class="history-item-name">${item.city}, ${item.country}</div>
                    <div class="history-item-temp">${item.temp}°C</div>
                    <div style="font-size: 0.9em; opacity: 0.8; margin-top: 5px;">${item.description}</div>
                `;
                div.onclick = () => {
                    document.getElementById('cityInput').value = item.city;
                    searchWeather();
                };
                historyList.appendChild(div);
            });
        }

        function generateReport() {
            if (searchHistory.length === 0) {
                showError('No hay consultas registradas. Busca una ciudad primero.');
                return;
            }

            const reportContent = document.getElementById('reportContent');
            
            let snapshotsHTML = '<div class="report-grid">';

            searchHistory.forEach(item => {
                snapshotsHTML += `
                    <div class="report-snapshot">
                        <div class="snapshot-header">
                            <div class="snapshot-city">${item.city}, ${item.country}</div>
                            <div class="snapshot-temp">${item.temp}°C</div>
                        </div>
                        
                        <div class="snapshot-icon">
                            <img class="snapshot-weather-icon" 
                                 src="https://openweathermap.org/img/wn/${item.icon}@2x.png" 
                                 alt="${item.description}">
                            <div class="snapshot-description">${item.description}</div>
                        </div>
                        
                        <div class="snapshot-details">
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">🌡️ Sensación Térmica</div>
                                <div class="snapshot-detail-value">${item.feelsLike}°C</div>
                            </div>
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">💧 Humedad</div>
                                <div class="snapshot-detail-value">${item.humidity}%</div>
                            </div>
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">💨 Viento</div>
                                <div class="snapshot-detail-value">${item.windSpeed} m/s</div>
                            </div>
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">🌅 Presión</div>
                                <div class="snapshot-detail-value">${item.pressure} hPa</div>
                            </div>
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">👁️ Visibilidad</div>
                                <div class="snapshot-detail-value">${item.visibility} km</div>
                            </div>
                            <div class="snapshot-detail">
                                <div class="snapshot-detail-label">☁️ Nubosidad</div>
                                <div class="snapshot-detail-value">${item.clouds}%</div>
                            </div>
                        </div>
                        
                        <div class="snapshot-timestamp">
                            📅 ${item.timestamp}
                        </div>
                    </div>
                `;
            });

            snapshotsHTML += '</div>';

            snapshotsHTML += `
                <div class="report-summary">
                    <h3>📊 Resumen del Reporte</h3>
                    <p><strong>Total de consultas:</strong> ${searchHistory.length}</p>
                </div>
            `;

            reportContent.innerHTML = snapshotsHTML;
            document.getElementById('reportModal').classList.add('show');
        }

        function closeModal() {
            document.getElementById('reportModal').classList.remove('show');
        }

        function showError(message) {
            const errorDiv = document.getElementById('errorMessage');
            errorDiv.textContent = '❌ ' + message;
            errorDiv.classList.add('show');
            
            setTimeout(() => {
                hideError();
            }, 5000);
        }

        function hideError() {
            document.getElementById('errorMessage').classList.remove('show');
        }

        function showLoading(show) {
            const loadingDiv = document.getElementById('loading');
            if (show) {
                loadingDiv.classList.add('show');
            } else {
                loadingDiv.classList.remove('show');
            }
        }

        window.onclick = function(event) {
            const modal = document.getElementById('reportModal');
            if (event.target === modal) {
                closeModal();
            }
        }