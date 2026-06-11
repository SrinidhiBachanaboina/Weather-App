/* SkyFlow Premium Weather Dashboard Logic */

// Application State
const state = {
  currentCity: 'Paris',
  currentCountry: 'FR',
  latitude: 48.8566,
  longitude: 2.3522,
  weatherData: null,
  aqiData: null,
  favorites: [],
  activeChartTab: 'temp',
  chartInstance: null,
  mapInstance: null,
  mapMarker: null,
  mapCircle: null,
  currentMapLayer: 'osm' // 'osm', 'temp', 'clouds'
};

// Open-Meteo Weather Codes Mapping
const WEATHER_CODES = {
  0: { name: 'Clear Sky', icon: 'fa-sun', bg: 'sunny' },
  1: { name: 'Mainly Clear', icon: 'fa-cloud-sun', bg: 'cloudy' },
  2: { name: 'Partly Cloudy', icon: 'fa-cloud', bg: 'cloudy' },
  3: { name: 'Overcast', icon: 'fa-cloud', bg: 'cloudy' },
  45: { name: 'Foggy', icon: 'fa-smog', bg: 'fog' },
  48: { name: 'Depositing Rime Fog', icon: 'fa-smog', bg: 'fog' },
  51: { name: 'Light Drizzle', icon: 'fa-cloud-rain', bg: 'rainy' },
  53: { name: 'Moderate Drizzle', icon: 'fa-cloud-rain', bg: 'rainy' },
  55: { name: 'Dense Drizzle', icon: 'fa-cloud-rain', bg: 'rainy' },
  56: { name: 'Light Freezing Drizzle', icon: 'fa-cloud-meatball', bg: 'snow' },
  57: { name: 'Dense Freezing Drizzle', icon: 'fa-cloud-meatball', bg: 'snow' },
  61: { name: 'Slight Rain', icon: 'fa-cloud-rain', bg: 'rainy' },
  63: { name: 'Moderate Rain', icon: 'fa-cloud-showers-heavy', bg: 'rainy' },
  65: { name: 'Heavy Rain', icon: 'fa-cloud-showers-heavy', bg: 'rainy' },
  66: { name: 'Light Freezing Rain', icon: 'fa-cloud-rain', bg: 'snow' },
  67: { name: 'Heavy Freezing Rain', icon: 'fa-cloud-showers-heavy', bg: 'snow' },
  71: { name: 'Slight Snowfall', icon: 'fa-snowflake', bg: 'snow' },
  73: { name: 'Moderate Snowfall', icon: 'fa-snowflake', bg: 'snow' },
  75: { name: 'Heavy Snowfall', icon: 'fa-snowflake', bg: 'snow' },
  77: { name: 'Snow Grains', icon: 'fa-snowflake', bg: 'snow' },
  80: { name: 'Slight Rain Showers', icon: 'fa-cloud-rain', bg: 'rainy' },
  81: { name: 'Moderate Rain Showers', icon: 'fa-cloud-showers-heavy', bg: 'rainy' },
  82: { name: 'Violent Rain Showers', icon: 'fa-cloud-showers-heavy', bg: 'rainy' },
  85: { name: 'Slight Snow Showers', icon: 'fa-snowflake', bg: 'snow' },
  86: { name: 'Heavy Snow Showers', icon: 'fa-snowflake', bg: 'snow' },
  95: { name: 'Thunderstorm', icon: 'fa-cloud-bolt', bg: 'thunderstorm' },
  96: { name: 'Thunderstorm with Slight Hail', icon: 'fa-cloud-bolt', bg: 'thunderstorm' },
  99: { name: 'Thunderstorm with Heavy Hail', icon: 'fa-cloud-bolt', bg: 'thunderstorm' }
};

// DOM Elements
const elements = {
  clockTime: document.getElementById('clock-time'),
  clockDate: document.getElementById('clock-date'),
  btnGeolocation: document.getElementById('btn-geolocation'),
  btnThemeToggle: document.getElementById('btn-theme-toggle'),
  searchInput: document.getElementById('search-input'),
  btnSearch: document.getElementById('btn-search'),
  btnVoiceSearch: document.getElementById('btn-voice-search'),
  suggestionsBox: document.getElementById('suggestions-box'),
  favoritesList: document.getElementById('favorites-list'),
  mainWeatherCard: document.getElementById('main-weather-card'),
  btnFavToggle: document.getElementById('btn-favorite-toggle'),
  weatherCity: document.getElementById('weather-city'),
  weatherCountry: document.getElementById('weather-country'),
  weatherTemp: document.getElementById('weather-temp'),
  weatherCondition: document.getElementById('weather-condition'),
  weatherHigh: document.getElementById('weather-high'),
  weatherLow: document.getElementById('weather-low'),
  weatherIconContainer: document.getElementById('weather-icon-container'),
  forecastGrid: document.getElementById('forecast-grid'),
  metricFeelsLike: document.getElementById('metric-feels-like'),
  metricHumidity: document.getElementById('metric-humidity'),
  metricWind: document.getElementById('metric-wind'),
  metricPrecipitation: document.getElementById('metric-precipitation'),
  metricCloudCover: document.getElementById('metric-cloud-cover'),
  metricUvIndex: document.getElementById('metric-uv-index'),
  loadingOverlay: document.getElementById('loading-overlay'),
  errorOverlay: document.getElementById('error-overlay'),
  errorTitle: document.getElementById('error-title'),
  errorMessage: document.getElementById('error-message'),
  btnErrorClose: document.getElementById('btn-error-close'),
  detailsModal: document.getElementById('details-modal'),
  btnModalClose: document.getElementById('btn-modal-close'),
  modalCityName: document.getElementById('modal-city-name'),
  modalSunrise: document.getElementById('modal-sunrise'),
  modalSunset: document.getElementById('modal-sunset'),
  modalPressure: document.getElementById('modal-pressure'),
  modalVisibility: document.getElementById('modal-visibility'),
  modalDewpoint: document.getElementById('modal-dewpoint'),
  modalAqiBadge: document.getElementById('modal-aqi-badge'),
  aqiBarFill: document.getElementById('aqi-bar-fill'),
  modalPm25: document.getElementById('modal-pm25'),
  modalPm10: document.getElementById('modal-pm10'),
  modalNo2: document.getElementById('modal-no2'),
  modalO3: document.getElementById('modal-o3'),
  modalCo: document.getElementById('modal-co'),
  modalSo2: document.getElementById('modal-so2'),
  offlineBanner: document.getElementById('offline-banner'),
  chartTabs: document.querySelectorAll('.chart-tab'),
  mapLayerButtons: document.querySelectorAll('.map-layer-btn')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initTheme();
  initPWA();
  loadFavorites();
  initMap();
  setupEventListeners();
  
  // Load default city (Paris) on startup, or geolocation if permitted
  loadWeatherForCoordinates(state.latitude, state.longitude, state.currentCity, state.currentCountry);
  
  // Set up 10-minute auto-refresh
  setInterval(() => {
    if (navigator.onLine) {
      loadWeatherForCoordinates(state.latitude, state.longitude, state.currentCity, state.currentCountry, true);
    }
  }, 10 * 60 * 1000);
});

// --- DIGITAL CLOCK ---
function initClock() {
  const updateClock = () => {
    const now = new Date();
    
    // Format Time: 12:22:11 PM
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const formattedTime = `${hours}:${minutes}:${seconds} ${ampm}`;
    
    // Format Date: Wednesday, Jun 10
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('en-US', options);
    
    elements.clockTime.textContent = formattedTime;
    elements.clockDate.textContent = formattedDate;
  };
  
  updateClock();
  setInterval(updateClock, 1000);
}

// --- THEME MANAGEMENT ---
function initTheme() {
  const savedTheme = localStorage.getItem('skyflow-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  // Transition overlay animation
  document.body.style.transition = 'background 0.5s ease';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('skyflow-theme', newTheme);
  updateThemeIcon(newTheme);
  
  // Update map style on theme change
  updateMapStyle();
  
  // Update chart colors on theme change
  if (state.chartInstance) {
    updateChartThemeColors();
  }
}

function updateThemeIcon(theme) {
  const icon = elements.btnThemeToggle.querySelector('.theme-icon');
  if (theme === 'dark') {
    icon.className = 'fa-solid fa-sun theme-icon';
    elements.btnThemeToggle.setAttribute('aria-label', 'Toggle Light Mode');
  } else {
    icon.className = 'fa-solid fa-moon theme-icon';
    elements.btnThemeToggle.setAttribute('aria-label', 'Toggle Dark Mode');
  }
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
  // Theme toggle
  elements.btnThemeToggle.addEventListener('click', toggleTheme);
  
  // Geolocation
  elements.btnGeolocation.addEventListener('click', handleGeolocation);
  
  // Search
  elements.btnSearch.addEventListener('click', triggerSearch);
  elements.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      triggerSearch();
    }
  });
  
  // Suggestions Search Input Input Event
  let debounceTimer;
  elements.searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const query = elements.searchInput.value.trim();
    if (query.length < 3) {
      elements.suggestionsBox.classList.add('hidden');
      return;
    }
    debounceTimer = setTimeout(() => {
      fetchSuggestions(query);
    }, 300);
  });
  
  // Close suggestions on clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      elements.suggestionsBox.classList.add('hidden');
    }
  });
  
  // Voice Search
  elements.btnVoiceSearch.addEventListener('click', handleVoiceSearch);
  
  // Favorites toggle on main card
  elements.btnFavToggle.addEventListener('click', (e) => {
    e.stopPropagation(); // Avoid opening modal
    toggleFavoriteCurrentCity();
  });
  
  // Open details modal
  elements.mainWeatherCard.addEventListener('click', () => {
    openModal();
  });
  
  // Close modal
  elements.btnModalClose.addEventListener('click', closeModal);
  elements.detailsModal.addEventListener('click', (e) => {
    if (e.target === elements.detailsModal) {
      closeModal();
    }
  });
  
  // Error dismiss
  elements.btnErrorClose.addEventListener('click', () => {
    elements.errorOverlay.classList.add('hidden');
  });
  
  // Chart Tabs
  elements.chartTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      elements.chartTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeChartTab = tab.dataset.tab;
      renderTrendChart();
    });
  });

  // Map layer buttons
  elements.mapLayerButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.mapLayerButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentMapLayer = btn.dataset.layer;
      updateMapLayer();
    });
  });

  // Network monitoring
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
}

// --- OFFLINE & SERVICE WORKER ---
function initPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js')
      .then(() => console.log('Service Worker Registered'))
      .catch((err) => console.log('Service Worker Registration Failed', err));
  }
  updateOnlineStatus();
}

function updateOnlineStatus() {
  if (navigator.onLine) {
    elements.offlineBanner.classList.add('hidden');
  } else {
    elements.offlineBanner.classList.remove('hidden');
    // Load last saved weather from cache/localStorage if available
    const cached = localStorage.getItem('skyflow-last-weather');
    if (cached) {
      const parsed = JSON.parse(cached);
      displayWeatherData(parsed.weather, parsed.aqi, parsed.city, parsed.country);
    }
  }
}

// --- GEOLOCATION ---
function handleGeolocation() {
  if (!navigator.geolocation) {
    showError('Unsupported Feature', 'Your browser does not support geolocation.');
    return;
  }
  
  showLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      
      // Perform reverse geocoding to find city name
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`);
        if (response.ok) {
          const data = await response.json();
          const city = data.address.city || data.address.town || data.address.village || 'My Location';
          const country = data.address.country_code ? data.address.country_code.toUpperCase() : '';
          
          await loadWeatherForCoordinates(lat, lng, city, country);
        } else {
          await loadWeatherForCoordinates(lat, lng, 'My Location', '');
        }
      } catch (err) {
        await loadWeatherForCoordinates(lat, lng, 'My Location', '');
      }
    },
    (error) => {
      showLoading(false);
      let msg = 'Permission denied to access your location.';
      if (error.code === error.POSITION_UNAVAILABLE) {
        msg = 'Location information is unavailable.';
      } else if (error.code === error.TIMEOUT) {
        msg = 'Request to get user location timed out.';
      }
      showError('Location Access Failed', msg);
    },
    { timeout: 10000 }
  );
}

// --- SEARCH & SUGGESTIONS ---
async function fetchSuggestions(query) {
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
    if (!res.ok) return;
    const data = await res.json();
    
    if (data.results && data.results.length > 0) {
      elements.suggestionsBox.innerHTML = '';
      data.results.forEach(item => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        
        const regionStr = item.admin1 ? `, ${item.admin1}` : '';
        const countryStr = item.country_code ? ` [${item.country_code.toUpperCase()}]` : '';
        
        div.innerHTML = `
          <span class="suggestion-city">${item.name}</span>
          <span class="suggestion-details">${regionStr}${countryStr}</span>
        `;
        
        div.addEventListener('click', () => {
          elements.searchInput.value = item.name;
          elements.suggestionsBox.classList.add('hidden');
          loadWeatherForCoordinates(item.latitude, item.longitude, item.name, item.country_code);
        });
        
        elements.suggestionsBox.appendChild(div);
      });
      elements.suggestionsBox.classList.remove('hidden');
    } else {
      elements.suggestionsBox.classList.add('hidden');
    }
  } catch (err) {
    console.error('Suggestions fetch error:', err);
  }
}

async function triggerSearch() {
  const query = elements.searchInput.value.trim();
  if (!query) return;
  
  elements.suggestionsBox.classList.add('hidden');
  showLoading(true);
  
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
    if (!res.ok) throw new Error('Geocoding service unavailable');
    const data = await res.json();
    
    if (data.results && data.results.length > 0) {
      const city = data.results[0];
      await loadWeatherForCoordinates(city.latitude, city.longitude, city.name, city.country_code);
      elements.searchInput.value = '';
    } else {
      showLoading(false);
      showError('City Not Found', `We couldn't find "${query}". Please check spelling and try again.`);
    }
  } catch (err) {
    showLoading(false);
    showError('Network Error', 'Failed to connect to the weather database. Please check your internet connection.');
  }
}

// --- VOICE SEARCH ---
function handleVoiceSearch() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showError('Unsupported Browser', 'Voice search is not supported in this browser. Please use Chrome, Edge, or Safari.');
    return;
  }
  
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  
  elements.btnVoiceSearch.classList.add('listening');
  elements.searchInput.placeholder = 'Listening for city name...';
  
  recognition.start();
  
  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript.trim();
    // Clean spoken text: if they say "Show weather in London" -> search "London"
    let cityQuery = transcript;
    const cleanPrefixes = [
      'show weather in',
      'weather in',
      'search for',
      'find weather in',
      'show me weather in'
    ];
    
    const lowercase = transcript.toLowerCase();
    for (const prefix of cleanPrefixes) {
      if (lowercase.startsWith(prefix)) {
        cityQuery = transcript.substring(prefix.length).trim();
        break;
      }
    }
    
    elements.searchInput.value = cityQuery;
    triggerSearch();
  };
  
  recognition.onspeechend = () => {
    recognition.stop();
    resetVoiceBtn();
  };
  
  recognition.onerror = (e) => {
    console.error('Speech error:', e.error);
    resetVoiceBtn();
    if (e.error !== 'no-speech') {
      showError('Voice Search Error', `Speech recognition error occurred: ${e.error}`);
    }
  };
}

function resetVoiceBtn() {
  elements.btnVoiceSearch.classList.remove('listening');
  elements.searchInput.placeholder = 'Search any city...';
}

// --- WEATHER API RETRIEVAL ---
async function loadWeatherForCoordinates(lat, lng, cityName, countryCode, isSilent = false) {
  if (!isSilent) showLoading(true);
  
  state.latitude = lat;
  state.longitude = lng;
  state.currentCity = cityName;
  state.currentCountry = countryCode || '';
  
  try {
    // 1. Fetch Forecast from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,surface_pressure,visibility,dew_point_2m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) throw new Error('Weather forecast fetch failed');
    const weatherData = await weatherRes.json();
    
    // 2. Fetch Air Quality from Open-Meteo
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=european_aqi,us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`;
    let aqiData = null;
    try {
      const aqiRes = await fetch(aqiUrl);
      if (aqiRes.ok) {
        aqiData = await aqiRes.json();
      }
    } catch (e) {
      console.warn('Air quality data could not be retrieved, running with fallback values.');
    }
    
    state.weatherData = weatherData;
    state.aqiData = aqiData;
    
    // Save to localStorage for offline access
    localStorage.setItem('skyflow-last-weather', JSON.stringify({
      weather: weatherData,
      aqi: aqiData,
      city: cityName,
      country: countryCode
    }));
    
    displayWeatherData(weatherData, aqiData, cityName, countryCode);
    updateMapLocation(lat, lng);
    
  } catch (err) {
    console.error(err);
    showError('API Request Failed', 'Failed to retrieve real-time weather. Please check your connection.');
  } finally {
    if (!isSilent) showLoading(false);
  }
}

// --- DISPLAY LOGIC ---
function displayWeatherData(weather, aqi, city, country) {
  const current = weather.current;
  const daily = weather.daily;
  const wCode = current.weather_code;
  
  // WMO Code details
  const condition = WEATHER_CODES[wCode] || { name: 'Unknown', icon: 'fa-cloud', bg: 'cloudy' };
  
  // 1. Update Core Card Elements
  elements.weatherCity.textContent = city;
  elements.weatherCountry.textContent = country ? country.toUpperCase() : 'AQ';
  elements.weatherTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
  elements.weatherCondition.textContent = condition.name;
  elements.weatherHigh.innerHTML = `<i class="fa-solid fa-arrow-up"></i> H: ${Math.round(daily.temperature_2m_max[0])}°`;
  elements.weatherLow.innerHTML = `<i class="fa-solid fa-arrow-down"></i> L: ${Math.round(daily.temperature_2m_min[0])}°`;
  
  // Update Fav toggle state
  const isFav = state.favorites.some(f => f.name.toLowerCase() === city.toLowerCase() && f.lat.toFixed(2) === state.latitude.toFixed(2));
  elements.btnFavToggle.className = isFav ? 'btn-fav-toggle active' : 'btn-fav-toggle';
  elements.btnFavToggle.querySelector('i').className = isFav ? 'fa-solid fa-star' : 'fa-regular fa-star';
  
  // Set Main weather icon
  elements.weatherIconContainer.innerHTML = `<i class="fa-solid ${condition.icon} weather-main-icon"></i>`;
  
  // 2. Metrics Grid Updates
  elements.metricFeelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
  elements.metricHumidity.textContent = `${current.relative_humidity_2m}%`;
  elements.metricWind.textContent = `${current.wind_speed_10m} km/h`;
  elements.metricPrecipitation.textContent = `${current.precipitation} mm`;
  elements.metricCloudCover.textContent = `${current.cloud_cover}%`;
  
  const uvVal = Math.round(daily.uv_index_max[0]);
  let uvText = 'Low';
  if (uvVal >= 3 && uvVal <= 5) uvText = 'Moderate';
  else if (uvVal >= 6 && uvVal <= 7) uvText = 'High';
  else if (uvVal >= 8 && uvVal <= 10) uvText = 'Very High';
  else if (uvVal >= 11) uvText = 'Extreme';
  elements.metricUvIndex.textContent = `${uvText} (${uvVal})`;
  
  // 3. 5-Day Forecast rendering
  renderForecast(weather);
  
  // 4. Update dynamic background and overlay particles
  updateDynamicBackground(condition.bg, current.is_day === 0);
  
  // 5. Render Chart.js
  renderTrendChart();
  
  // 6. Update Modal Elements for Detail view
  updateModalData(weather, aqi, city, country);
}

function renderForecast(weather) {
  elements.forecastGrid.innerHTML = '';
  const daily = weather.daily;
  
  // Loop from index 1 to 5 (next 5 days)
  for (let i = 1; i <= 5; i++) {
    const time = new Date(daily.time[i]);
    const dayName = time.toLocaleDateString('en-US', { weekday: 'short' });
    const code = daily.weather_code[i];
    const forecastCond = WEATHER_CODES[code] || { name: 'Cloudy', icon: 'fa-cloud' };
    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);
    
    const card = document.createElement('div');
    card.className = 'forecast-card glass-card';
    card.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <div class="forecast-icon-wrapper">
        <i class="fa-solid ${forecastCond.icon}" title="${forecastCond.name}"></i>
      </div>
      <div class="forecast-cond">${forecastCond.name}</div>
      <div class="forecast-temps">
        <span class="forecast-max">${maxTemp}°</span> / 
        <span class="forecast-min">${minTemp}°</span>
      </div>
    `;
    elements.forecastGrid.appendChild(card);
  }
}

// --- DYNAMIC BACKGROUND & PARTICLES ---
function updateDynamicBackground(bgClass, isNight) {
  // Clear existing classes
  document.body.className = '';
  
  let currentBg = bgClass;
  if (isNight && (bgClass === 'sunny' || bgClass === 'cloudy')) {
    currentBg = 'night';
  }
  
  document.body.classList.add(`bg-${currentBg}`);
  
  // Clear existing particles
  const existingParticles = document.querySelector('.weather-particles');
  if (existingParticles) existingParticles.remove();
  const existingFlash = document.querySelector('.lightning-flash');
  if (existingFlash) existingFlash.remove();
  
  // Create particle container
  const particleContainer = document.createElement('div');
  particleContainer.className = 'weather-particles';
  document.body.appendChild(particleContainer);
  
  const createParticles = (type, count) => {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = `particle particle-${type}`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = `-${Math.random() * 50}px`;
      
      // randomize speed and delays
      const speed = Math.random() * 1.5 + 0.5;
      const delay = Math.random() * 3;
      p.style.animationDuration = `${speed}s`;
      p.style.animationDelay = `${delay}s`;
      
      if (type === 'snow') {
        const size = Math.random() * 4 + 2;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.animationDuration = `${speed * 4}s`;
      }
      
      particleContainer.appendChild(p);
    }
  };
  
  if (currentBg === 'rainy') {
    createParticles('rain', 60);
  } else if (currentBg === 'snow') {
    createParticles('snow', 40);
  } else if (currentBg === 'thunderstorm') {
    createParticles('rain', 50);
    
    // Add lightning overlay
    const flash = document.createElement('div');
    flash.className = 'lightning-flash';
    document.body.appendChild(flash);
  }
}

// --- FAVORITES SYSTEM ---
function loadFavorites() {
  const stored = localStorage.getItem('skyflow-favorites');
  if (stored) {
    state.favorites = JSON.parse(stored);
  } else {
    // Default initial favorites
    state.favorites = [
      { name: 'Hyderabad', country: 'IN', lat: 17.3850, lng: 78.4867 },
      { name: 'New York', country: 'US', lat: 40.7128, lng: -74.0060 },
      { name: 'London', country: 'GB', lat: 51.5074, lng: -0.1278 }
    ];
    localStorage.setItem('skyflow-favorites', JSON.stringify(state.favorites));
  }
  renderFavoritesList();
}

function renderFavoritesList() {
  elements.favoritesList.innerHTML = '';
  if (state.favorites.length === 0) {
    elements.favoritesList.innerHTML = '<p class="no-favorites">No favorites saved yet.</p>';
    return;
  }
  
  state.favorites.forEach(cityObj => {
    const badge = document.createElement('div');
    badge.className = 'favorite-badge';
    badge.innerHTML = `
      <span>📍 ${cityObj.name}</span>
      <i class="fa-solid fa-xmark remove-fav" title="Remove Favorite"></i>
    `;
    
    // Click badge to load city
    badge.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-fav')) {
        e.stopPropagation();
        removeFavorite(cityObj.name, cityObj.lat);
      } else {
        loadWeatherForCoordinates(cityObj.lat, cityObj.lng, cityObj.name, cityObj.country);
      }
    });
    
    elements.favoritesList.appendChild(badge);
  });
}

function toggleFavoriteCurrentCity() {
  const isFav = state.favorites.some(f => f.name.toLowerCase() === state.currentCity.toLowerCase() && f.lat.toFixed(2) === state.latitude.toFixed(2));
  
  if (isFav) {
    removeFavorite(state.currentCity, state.latitude);
  } else {
    state.favorites.push({
      name: state.currentCity,
      country: state.currentCountry,
      lat: state.latitude,
      lng: state.longitude
    });
    localStorage.setItem('skyflow-favorites', JSON.stringify(state.favorites));
    renderFavoritesList();
    displayWeatherData(state.weatherData, state.aqiData, state.currentCity, state.currentCountry);
  }
}

function removeFavorite(name, lat) {
  state.favorites = state.favorites.filter(f => !(f.name.toLowerCase() === name.toLowerCase() && f.lat.toFixed(2) === lat.toFixed(2)));
  localStorage.setItem('skyflow-favorites', JSON.stringify(state.favorites));
  renderFavoritesList();
  if (state.weatherData) {
    displayWeatherData(state.weatherData, state.aqiData, state.currentCity, state.currentCountry);
  }
}

// --- CHART RENDERING (Chart.js) ---
function renderTrendChart() {
  if (!state.weatherData) return;
  
  const hourly = state.weatherData.hourly;
  
  // Get next 24 hours starting from current hour
  const currentHourIndex = new Date().getHours();
  const labels = [];
  const chartData = [];
  
  let labelText = '';
  let color = '#3b82f6';
  let unit = '';
  let fillGradient = null;
  
  // Chart.js Theme aware colors
  const theme = document.documentElement.getAttribute('data-theme');
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const textColor = theme === 'dark' ? '#94a3b8' : '#475569';
  
  for (let i = currentHourIndex; i < currentHourIndex + 24; i++) {
    const time = new Date(hourly.time[i]);
    const hr = time.getHours();
    const formattedHr = hr === 0 ? '12 AM' : hr === 12 ? '12 PM' : hr > 12 ? `${hr - 12} PM` : `${hr} AM`;
    labels.push(formattedHr);
    
    if (state.activeChartTab === 'temp') {
      chartData.push(hourly.temperature_2m[i]);
      labelText = 'Temperature';
      color = '#f97316';
      unit = '°C';
    } else if (state.activeChartTab === 'humidity') {
      chartData.push(hourly.relative_humidity_2m[i]);
      labelText = 'Relative Humidity';
      color = '#0ea5e9';
      unit = '%';
    } else if (state.activeChartTab === 'wind') {
      chartData.push(hourly.wind_speed_10m[i]);
      labelText = 'Wind Speed';
      color = '#64748b';
      unit = ' km/h';
    }
  }
  
  const ctx = document.getElementById('trendChart').getContext('2d');
  
  // Destroy existing chart to rebuild it fresh
  if (state.chartInstance) {
    state.chartInstance.destroy();
  }
  
  // Setup color gradient backgrounds
  const gradient = ctx.createLinearGradient(0, 0, 0, 200);
  if (state.activeChartTab === 'temp') {
    gradient.addColorStop(0, 'rgba(249, 115, 22, 0.25)');
    gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
  } else if (state.activeChartTab === 'humidity') {
    gradient.addColorStop(0, 'rgba(14, 165, 233, 0.25)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0)');
  } else {
    gradient.addColorStop(0, 'rgba(100, 116, 139, 0.25)');
    gradient.addColorStop(1, 'rgba(100, 116, 139, 0)');
  }
  
  state.chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: `${labelText} (${unit})`,
        data: chartData,
        borderColor: color,
        backgroundColor: gradient,
        borderWidth: 2,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: color,
        pointBorderColor: '#ffffff',
        pointHoverRadius: 6,
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.85)',
          titleColor: theme === 'dark' ? '#ffffff' : '#0f172a',
          bodyColor: theme === 'dark' ? '#94a3b8' : '#475569',
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
          borderWidth: 1,
          backdropFilter: 'blur(8px)',
          displayColors: false,
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.raw}${unit}`
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: textColor,
            font: {
              family: 'Poppins',
              size: 10
            },
            maxTicksLimit: 8
          }
        },
        y: {
          grid: {
            color: gridColor
          },
          ticks: {
            color: textColor,
            font: {
              family: 'Poppins',
              size: 10
            }
          }
        }
      }
    }
  });
}

function updateChartThemeColors() {
  renderTrendChart();
}

// --- INTERACTIVE MAP (Leaflet.js) ---
function initMap() {
  // Setup standard open map centered on Paris initially
  state.mapInstance = L.map('weather-map', {
    zoomControl: false,
    attributionControl: false
  }).setView([state.latitude, state.longitude], 10);
  
  // Add standard tile layer (Terrain OpenStreetMap)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
  }).addTo(state.mapInstance);
  
  // Custom marker
  const customIcon = L.divIcon({
    html: `<div class="map-marker-ping"><div class="ping-circle"></div><i class="fa-solid fa-location-dot map-marker-icon"></i></div>`,
    className: 'custom-map-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 30]
  });
  
  state.mapMarker = L.marker([state.latitude, state.longitude], { icon: customIcon }).addTo(state.mapInstance);
  
  // Add custom pulsing weather radar circle around city
  state.mapCircle = L.circle([state.latitude, state.longitude], {
    color: '#3b82f6',
    fillColor: '#3b82f6',
    fillOpacity: 0.15,
    radius: 8000 // 8km radius
  }).addTo(state.mapInstance);
  
  updateMapStyle();
}

function updateMapLocation(lat, lng) {
  if (!state.mapInstance) return;
  state.mapInstance.setView([lat, lng], 10);
  state.mapMarker.setLatLng([lat, lng]);
  state.mapCircle.setLatLng([lat, lng]);
  
  // Bind simple popup
  state.mapMarker.bindPopup(`<b>${state.currentCity}</b><br>Coordinates: ${lat.toFixed(2)}, ${lng.toFixed(2)}`).openPopup();
}

function updateMapStyle() {
  const root = document.documentElement;
  const mapContainer = document.getElementById('weather-map');
  const theme = root.getAttribute('data-theme');
  
  if (theme === 'dark') {
    mapContainer.classList.add('map-dark');
  } else {
    mapContainer.classList.remove('map-dark');
  }
}

function updateMapLayer() {
  if (!state.mapCircle) return;
  
  // Update map visual ring color based on active layer choice
  if (state.currentMapLayer === 'osm') {
    state.mapCircle.setStyle({ color: '#3b82f6', fillColor: '#3b82f6' });
  } else if (state.currentMapLayer === 'temp') {
    // Show high-heat/temperature visual look
    state.mapCircle.setStyle({ color: '#f97316', fillColor: '#f97316' });
  } else if (state.currentMapLayer === 'clouds') {
    state.mapCircle.setStyle({ color: '#06b6d4', fillColor: '#06b6d4' });
  }
}

// --- DETAILS MODAL & AIR QUALITY ---
function updateModalData(weather, aqi, city, country) {
  const current = weather.current;
  const daily = weather.daily;
  
  elements.modalCityName.textContent = `${city}, ${country ? country.toUpperCase() : 'AQ'}`;
  
  // Sunset & Sunrise Formatting
  const formatTimeStr = (isoStr) => {
    const d = new Date(isoStr);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };
  
  elements.modalSunrise.textContent = formatTimeStr(daily.sunrise[0]);
  elements.modalSunset.textContent = formatTimeStr(daily.sunset[0]);
  
  // Atmospheric parameters
  elements.modalPressure.textContent = `${current.surface_pressure} hPa`;
  
  // Visibility (metres to km)
  const visKm = (current.visibility / 1000).toFixed(1);
  elements.modalVisibility.textContent = `${visKm} km`;
  
  elements.modalDewpoint.textContent = `${Math.round(current.dew_point_2m)}°C`;
  
  // AQI calculations
  if (aqi && aqi.current) {
    const aq = aqi.current;
    
    // US EPA AQI mapping
    const usAqi = Math.round(aq.us_aqi);
    let aqiLabel = 'Good';
    let aqiClass = 'aqi-good';
    let fillWidth = '20%';
    
    if (usAqi <= 50) {
      aqiLabel = `Good (${usAqi})`;
      aqiClass = 'aqi-good';
      fillWidth = `${(usAqi / 500) * 100}%`;
    } else if (usAqi <= 100) {
      aqiLabel = `Fair (${usAqi})`;
      aqiClass = 'aqi-fair';
      fillWidth = `${(usAqi / 500) * 100}%`;
    } else if (usAqi <= 150) {
      aqiLabel = `Moderate (${usAqi})`;
      aqiClass = 'aqi-moderate';
      fillWidth = `${(usAqi / 500) * 100}%`;
    } else if (usAqi <= 200) {
      aqiLabel = `Poor (${usAqi})`;
      aqiClass = 'aqi-poor';
      fillWidth = `${(usAqi / 500) * 100}%`;
    } else {
      aqiLabel = `Very Poor (${usAqi})`;
      aqiClass = 'aqi-vpoor';
      fillWidth = `${(usAqi / 500) * 100}%`;
    }
    
    elements.modalAqiBadge.textContent = aqiLabel;
    elements.modalAqiBadge.className = `aqi-badge ${aqiClass}`;
    elements.aqiBarFill.className = `aqi-bar-fill ${aqiClass}`;
    elements.aqiBarFill.style.width = fillWidth;
    
    // Pollutant cards
    elements.modalPm25.textContent = `${aq.pm2_5.toFixed(1)} µg/m³`;
    elements.modalPm10.textContent = `${aq.pm10.toFixed(1)} µg/m³`;
    elements.modalNo2.textContent = `${aq.nitrogen_dioxide.toFixed(1)} µg/m³`;
    elements.modalO3.textContent = `${aq.ozone.toFixed(1)} µg/m³`;
    elements.modalCo.textContent = `${aq.carbon_monoxide.toFixed(0)} µg/m³`;
    elements.modalSo2.textContent = `${aq.sulphur_dioxide.toFixed(1)} µg/m³`;
  } else {
    // Fallback if Air Quality API returns null or fails
    elements.modalAqiBadge.textContent = 'Data Unavailable';
    elements.modalAqiBadge.className = 'aqi-badge aqi-moderate';
    elements.aqiBarFill.style.width = '0%';
  }
}

function openModal() {
  elements.detailsModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

function closeModal() {
  elements.detailsModal.classList.add('hidden');
  document.body.style.overflow = ''; // Release scroll
}

// --- HELPERS (Loading, Error Dialogs) ---
function showLoading(show) {
  if (show) {
    elements.loadingOverlay.classList.remove('hidden');
  } else {
    elements.loadingOverlay.classList.add('hidden');
  }
}

function showError(title, msg) {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = msg;
  elements.errorOverlay.classList.remove('hidden');
}
