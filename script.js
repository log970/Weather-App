// API endpoints
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';

// DOM elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorDiv = document.getElementById('error');
const loadingDiv = document.getElementById('loading');
const weatherInfo = document.getElementById('weatherInfo');

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        searchWeather(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            searchWeather(city);
        }
    }
});

// Load default city on page load
window.addEventListener('load', () => {
    searchWeather('London');
});

// Search weather function
async function searchWeather(cityName) {
    // Show loading
    errorDiv.classList.add('hidden');
    weatherInfo.classList.add('hidden');
    loadingDiv.classList.remove('hidden');

    try {
        console.log('Searching for:', cityName);

        // Step 1: Get city coordinates
        const geoUrl = `${GEOCODING_API}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
        
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        console.log('Geocoding response:', geoData);

        // Check if city found
        if (!geoData.results || geoData.results.length === 0) {
            showError(`City "${cityName}" not found. Try: London, Paris, Tokyo, New York`);
            loadingDiv.classList.add('hidden');
            return;
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;
        const name = location.name || cityName;
        const country = location.country || '';

        console.log(`Found: ${name}, ${country}`);

        // Step 2: Get weather data
        const weatherUrl = `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl&timezone=auto`;
        
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        console.log('Weather data:', weatherData);

        if (!weatherData.current) {
            showError('Could not fetch weather data');
            loadingDiv.classList.add('hidden');
            return;
        }

        // Step 3: Display weather
        displayWeather(weatherData, name, country);
        loadingDiv.classList.add('hidden');
        cityInput.value = '';

    } catch (error) {
        console.error('Error:', error);
        showError('Error fetching data. Check internet connection and try again.');
        loadingDiv.classList.add('hidden');
    }
}

// Display weather function
function displayWeather(data, cityName, country) {
    const current = data.current;
    
    // Weather descriptions based on WMO codes
    const descriptions = {
        0: '☀️ Clear sky',
        1: '🌤️ Mainly clear',
        2: '⛅ Partly cloudy',
        3: '☁️ Overcast',
        45: '🌫️ Foggy',
        48: '🌫️ Foggy',
        51: '🌧️ Light drizzle',
        53: '🌧️ Moderate drizzle',
        55: '🌧️ Heavy drizzle',
        61: '🌧️ Slight rain',
        63: '🌧️ Moderate rain',
        65: '⛈️ Heavy rain',
        71: '❄️ Slight snow',
        73: '❄️ Moderate snow',
        75: '❄️ Heavy snow',
        77: '❄️ Snow grains',
        80: '🌧️ Rain showers',
        81: '⛈️ Heavy rain showers',
        82: '⛈️ Violent rain showers',
        85: '❄️ Light snow showers',
        86: '❄️ Heavy snow showers',
        95: '⛈️ Thunderstorm',
        96: '⛈️ Thunderstorm with hail',
        99: '⛈️ Thunderstorm with hail'
    };

    // Get weather description
    const desc = descriptions[current.weather_code] || '🌤️ Unknown';

    // Update HTML
    document.getElementById('cityName').textContent = `${cityName}, ${country}`;
    document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
    document.getElementById('description').textContent = desc;
    document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('wind').textContent = `${current.wind_speed_10m.toFixed(1)} m/s`;
    document.getElementById('pressure').textContent = `${Math.round(current.pressure_msl)} hPa`;

    // Show weather info
    weatherInfo.classList.remove('hidden');
}

// Show error function
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    weatherInfo.classList.add('hidden');
    loadingDiv.classList.add('hidden');
}
