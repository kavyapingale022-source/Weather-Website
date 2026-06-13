/**
 * Atmosphere Glass Weather Application Logic
 * Powered by Open-Meteo APIs (No API keys required)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const searchSuggestions = document.getElementById('search-suggestions');
  const locateBtn = document.getElementById('locate-btn');
  
  const weatherOverlay = document.getElementById('weather-overlay');
  const overlayText = document.getElementById('overlay-text');
  
  const locationName = document.getElementById('location-name');
  const currentDateTime = document.getElementById('current-date-time');
  const weatherDesc = document.getElementById('weather-desc');
  const currentTemp = document.getElementById('current-temp');
  const mainWeatherIcon = document.getElementById('main-weather-icon');
  
  const metricFeelsLike = document.getElementById('metric-feels-like');
  const metricHumidity = document.getElementById('metric-humidity');
  const metricRainChance = document.getElementById('metric-rain-chance');
  const metricWind = document.getElementById('metric-wind');
  const metricWindDir = document.getElementById('metric-wind-dir');
  const metricUv = document.getElementById('metric-uv');
  const metricUvLevel = document.getElementById('metric-uv-level');
  const metricPressure = document.getElementById('metric-pressure');
  const metricClouds = document.getElementById('metric-clouds');
  const metricSunCycle = document.getElementById('metric-sun-cycle');
  
  const timelineSvg = document.getElementById('timeline-svg');
  const graphTooltip = document.getElementById('graph-tooltip');
  const tooltipTime = document.getElementById('tooltip-time');
  const tooltipTemp = document.getElementById('tooltip-temp');
  const tooltipCondition = document.getElementById('tooltip-condition');
  
  const forecastContainer = document.getElementById('forecast-list-container');
  const atmosphere = document.getElementById('atmosphere');
  const lightningElement = document.getElementById('lightning');

  // WMO Weather Code Mapping Table
  // Defines description, lucide icon, and background theme class
  const weatherCodeMap = {
    0: { desc: 'Clear Sky', icon: 'sun', theme: 'clear' },
    1: { desc: 'Mainly Clear', icon: 'cloud-sun', theme: 'clear' },
    2: { desc: 'Partly Cloudy', icon: 'cloud-sun', theme: 'clear' },
    3: { desc: 'Overcast', icon: 'cloud', theme: 'cloudy' },
    45: { desc: 'Foggy', icon: 'cloud-fog', theme: 'cloudy' },
    48: { desc: 'Depositing Rime Fog', icon: 'cloud-fog', theme: 'cloudy' },
    51: { desc: 'Light Drizzle', icon: 'cloud-drizzle', theme: 'rainy' },
    53: { desc: 'Moderate Drizzle', icon: 'cloud-drizzle', theme: 'rainy' },
    55: { desc: 'Dense Drizzle', icon: 'cloud-drizzle', theme: 'rainy' },
    56: { desc: 'Light Freezing Drizzle', icon: 'cloud-drizzle', theme: 'rainy' },
    57: { desc: 'Dense Freezing Drizzle', icon: 'cloud-drizzle', theme: 'rainy' },
    61: { desc: 'Slight Rain', icon: 'cloud-rain', theme: 'rainy' },
    63: { desc: 'Moderate Rain', icon: 'cloud-rain', theme: 'rainy' },
    65: { desc: 'Heavy Rain', icon: 'cloud-rain', theme: 'rainy' },
    66: { desc: 'Light Freezing Rain', icon: 'cloud-snow', theme: 'snowy' },
    67: { desc: 'Heavy Freezing Rain', icon: 'cloud-snow', theme: 'snowy' },
    71: { desc: 'Slight Snowfall', icon: 'snowflake', theme: 'snowy' },
    73: { desc: 'Moderate Snowfall', icon: 'snowflake', theme: 'snowy' },
    75: { desc: 'Heavy Snowfall', icon: 'snowflake', theme: 'snowy' },
    77: { desc: 'Snow Grains', icon: 'snowflake', theme: 'snowy' },
    80: { desc: 'Slight Rain Showers', icon: 'cloud-rain', theme: 'rainy' },
    81: { desc: 'Moderate Rain Showers', icon: 'cloud-rain', theme: 'rainy' },
    82: { desc: 'Violent Rain Showers', icon: 'cloud-rain', theme: 'rainy' },
    85: { desc: 'Slight Snow Showers', icon: 'snowflake', theme: 'snowy' },
    86: { desc: 'Heavy Snow Showers', icon: 'snowflake', theme: 'snowy' },
    95: { desc: 'Thunderstorm', icon: 'cloud-lightning', theme: 'stormy' },
    96: { desc: 'Thunderstorm with Slight Hail', icon: 'cloud-lightning', theme: 'stormy' },
    99: { desc: 'Thunderstorm with Heavy Hail', icon: 'cloud-lightning', theme: 'stormy' }
  };

  // State
  let currentWeatherData = null;
  let searchTimeout = null;
  let stormInterval = null;

  // Initialize App
  function init() {
    let locationResolved = false;

    // Set a 5-second fallback timeout for location prompt/resolution
    const fallbackTimeout = setTimeout(() => {
      if (!locationResolved) {
        locationResolved = true;
        console.warn('Geolocation resolution timed out. Falling back to default: London.');
        fetchWeatherData(51.5074, -0.1278, 'London');
      }
    }, 5000);

    // Attempt Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (!locationResolved) {
            locationResolved = true;
            clearTimeout(fallbackTimeout);
            const { latitude, longitude } = position.coords;
            fetchReverseGeocode(latitude, longitude).then((city) => {
              fetchWeatherData(latitude, longitude, city);
            });
          }
        },
        (error) => {
          if (!locationResolved) {
            locationResolved = true;
            clearTimeout(fallbackTimeout);
            console.warn('Geolocation permission denied or error. Falling back to default: London.');
            fetchWeatherData(51.5074, -0.1278, 'London');
          }
        }
      );
    } else {
      locationResolved = true;
      clearTimeout(fallbackTimeout);
      console.warn('Geolocation not supported. Falling back to default: London.');
      fetchWeatherData(51.5074, -0.1278, 'London');
    }

    // Add search triggers
    searchInput.addEventListener('input', handleSearchInput);
    searchBtn.addEventListener('click', performSearchClick);
    locateBtn.addEventListener('click', triggerGeolocation);
    
    // Dismiss suggestions list on outside click
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
        searchSuggestions.classList.remove('active');
      }
    });

    // Refresh Lucide Icons once DOM is loaded
    lucide.createIcons();
  }

  // Fetch Reverse Geocoding via BigDataCloud client API (Free, no registration needed)
  async function fetchReverseGeocode(lat, lon) {
    try {
      const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      if (response.ok) {
        const data = await response.json();
        return data.city || data.locality || data.principalSubdivision || 'Current Location';
      }
    } catch (err) {
      console.error('Error reverse geocoding:', err);
    }
    return 'Current Location';
  }

  // Fetch weather data from Open-Meteo
  async function fetchWeatherData(lat, lon, cityName) {
    showLoader(`Fetching weather for ${cityName}...`);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to retrieve meteorological data.');
      
      const data = await response.json();
      currentWeatherData = data;
      renderWeather(data, cityName);
      hideLoader();
    } catch (error) {
      console.error(error);
      showError(`Error: ${error.message}. Please try again later.`);
    }
  }

  // Autocomplete Search Autocomplete
  function handleSearchInput() {
    const query = searchInput.value.trim();
    clearTimeout(searchTimeout);
    
    if (query.length < 2) {
      searchSuggestions.classList.remove('active');
      searchSuggestions.innerHTML = '';
      return;
    }

    searchTimeout = setTimeout(async () => {
      try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
        if (!response.ok) return;
        
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          renderSuggestions(data.results);
        } else {
          searchSuggestions.innerHTML = `<li class="search-result-item" style="cursor: default; opacity: 0.7;"><span class="search-result-name">No locations found</span></li>`;
          searchSuggestions.classList.add('active');
        }
      } catch (err) {
        console.error('Error fetching geocoding:', err);
      }
    }, 300);
  }

  function renderSuggestions(results) {
    searchSuggestions.innerHTML = '';
    results.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'search-result-item';
      
      const region = item.admin1 ? `, ${item.admin1}` : '';
      const subtitle = `${item.country}${region}`;
      
      li.innerHTML = `
        <div>
          <span class="search-result-name">${item.name}</span>
          <div class="search-result-country">${subtitle}</div>
        </div>
        <span class="search-result-country" style="font-size: 11px;">${item.latitude.toFixed(2)}°, ${item.longitude.toFixed(2)}°</span>
      `;
      
      li.addEventListener('click', () => {
        searchInput.value = item.name;
        searchSuggestions.classList.remove('active');
        fetchWeatherData(item.latitude, item.longitude, `${item.name}, ${item.country}`);
      });
      
      searchSuggestions.appendChild(li);
    });
    searchSuggestions.classList.add('active');
  }

  function performSearchClick() {
    const query = searchInput.value.trim();
    if (query.length > 0) {
      // Just take the first suggestion or perform search
      fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`)
        .then(res => res.json())
        .then(data => {
          if (data.results && data.results.length > 0) {
            const loc = data.results[0];
            fetchWeatherData(loc.latitude, loc.longitude, `${loc.name}, ${loc.country}`);
          } else {
            showError(`Could not find location matching: "${query}"`);
          }
        })
        .catch(err => {
          showError('Geocoding service unavailable.');
        });
    }
  }

  function triggerGeolocation() {
    showLoader('Acquiring coordinates...');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchReverseGeocode(latitude, longitude).then((city) => {
            fetchWeatherData(latitude, longitude, city);
          });
        },
        (error) => {
          hideLoader();
          showError('Permission denied. Please search for your location manually.');
        }
      );
    } else {
      hideLoader();
      showError('Geolocation is not supported by your browser.');
    }
  }

  // Render Weather Dashboard Content
  function renderWeather(data, cityName) {
    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;
    const code = current.weather_code;
    const isDay = current.is_day === 1;

    // Get current weather specs mapping
    let weatherSpec = weatherCodeMap[code] || { desc: 'Unspecified', icon: 'cloud-sun', theme: 'clear' };
    
    // If night, override clear/partly cloudy sun icon to moon icon
    let iconName = weatherSpec.icon;
    if (!isDay) {
      if (iconName === 'sun') iconName = 'moon';
      else if (iconName === 'cloud-sun') iconName = 'cloud-moon';
    }

    // Apply Weather Theme Classes
    document.body.className = `theme-${weatherSpec.theme}`;
    
    // Set up particles
    setupAtmosphereParticles(weatherSpec.theme, isDay);

    // Dynamic icon replacement
    locationName.textContent = cityName;
    currentDateTime.textContent = formatDateTime(current.time);
    weatherDesc.textContent = weatherSpec.desc;
    currentTemp.textContent = Math.round(current.temperature_2m);
    
    // Main big icon update
    mainWeatherIcon.setAttribute('data-lucide', iconName);

    // Metrics rendering
    metricFeelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
    metricHumidity.textContent = `${current.relative_humidity_2m}%`;
    
    // Calculate rain chance from hourly forecasting (current or next hour probability)
    const currentHourIndex = new Date(current.time).getHours();
    const rainChance = hourly.precipitation_probability[currentHourIndex] || 0;
    metricRainChance.textContent = `${rainChance}%`;
    
    metricWind.textContent = `${current.wind_speed_10m.toFixed(1)} km/h`;
    metricWindDir.textContent = `Dir: ${getWindDirectionName(current.wind_direction_10m)} (${current.wind_direction_10m}°)`;
    
    const uvMax = daily.uv_index_max[0] || 0;
    metricUv.textContent = uvMax.toFixed(1);
    metricUvLevel.textContent = `Level: ${getUvLevelName(uvMax)}`;
    
    metricPressure.textContent = `${current.pressure_msl.toFixed(0)} hPa`;
    metricClouds.textContent = `${current.cloud_cover}%`;
    
    const sunriseStr = formatLocalTime(daily.sunrise[0]);
    const sunsetStr = formatLocalTime(daily.sunset[0]);
    metricSunCycle.innerHTML = `Rise: ${sunriseStr}<br>Set: ${sunsetStr}`;

    // Render Timeline SVG Graph (Hourly values)
    renderHourlyTimeline(data);

    // Render 7-day forecast sidebar
    renderForecast(data);

    // Call lucide trigger to replace icon tags
    lucide.createIcons();
  }

  // Render 7-Day Forecast
  function renderForecast(data) {
    const daily = data.daily;
    forecastContainer.innerHTML = '';

    for (let i = 0; i < 7; i++) {
      const code = daily.weather_code[i];
      const maxTemp = Math.round(daily.temperature_2m_max[i]);
      const minTemp = Math.round(daily.temperature_2m_min[i]);
      
      const daySpec = weatherCodeMap[code] || { desc: 'Unspecified', icon: 'cloud-sun' };
      const dayName = getDayName(daily.time[i], i === 0);

      const forecastItem = document.createElement('div');
      forecastItem.className = `forecast-item ${i === 0 ? 'active' : ''}`;
      
      forecastItem.innerHTML = `
        <div class="forecast-day">${dayName}</div>
        <div class="forecast-desc-wrapper">
          <i data-lucide="${daySpec.icon}" class="forecast-icon" style="color: ${i === 0 ? 'var(--accent-color)' : 'rgba(255,255,255,0.7)'}"></i>
          <span class="forecast-condition">${daySpec.desc}</span>
        </div>
        <div class="forecast-temp">
          <span class="forecast-temp-max">${maxTemp}°</span>
          <span class="forecast-temp-min">${minTemp}°</span>
        </div>
      `;
      
      forecastContainer.appendChild(forecastItem);
    }
  }

  // Draw smooth temperature curve SVG graph
  function renderHourlyTimeline(data) {
    const hourly = data.hourly;
    const currentHourStr = data.current.time;
    
    // Find index of current hour in hourly data
    let currentIdx = hourly.time.findIndex(t => t.startsWith(currentHourStr.substring(0, 13)));
    if (currentIdx === -1) currentIdx = 0;
    
    // Slice next 12 hours for timeline (12 hourly intervals fit neatly on graphs)
    const visibleHoursCount = 12;
    const times = hourly.time.slice(currentIdx, currentIdx + visibleHoursCount);
    const temps = hourly.temperature_2m.slice(currentIdx, currentIdx + visibleHoursCount);
    const rainProbs = hourly.precipitation_probability.slice(currentIdx, currentIdx + visibleHoursCount);
    const codes = hourly.weather_code.slice(currentIdx, currentIdx + visibleHoursCount);

    const width = 800;
    const height = 180;
    const padding = 35;
    
    const minTemp = Math.min(...temps) - 1;
    const maxTemp = Math.max(...temps) + 1;
    const tempRange = maxTemp - minTemp || 1;

    // Map hourly coordinates
    const points = temps.map((t, idx) => {
      const x = padding + (idx * (width - 2 * padding) / (visibleHoursCount - 1));
      const y = height - padding - ((t - minTemp) * (height - 2 * padding) / tempRange);
      return { x, y, temp: t, time: times[idx], rain: rainProbs[idx], code: codes[idx] };
    });

    // Clear SVG content except gradients
    const defs = timelineSvg.querySelector('defs');
    timelineSvg.innerHTML = '';
    timelineSvg.appendChild(defs);

    // Create background horizontal grid lines
    const gridLinesCount = 3;
    for (let i = 0; i <= gridLinesCount; i++) {
      const y = padding + i * (height - 2 * padding) / gridLinesCount;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', padding);
      line.setAttribute('y1', y);
      line.setAttribute('x2', width - padding);
      line.setAttribute('y2', y);
      line.setAttribute('class', 'timeline-grid-line');
      timelineSvg.appendChild(line);
    }

    // Build the cubic Bezier smooth path
    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cp1x = p0.x + (p1.x - p0.x) / 3;
      const cp1y = p0.y;
      const cp2x = p0.x + 2 * (p1.x - p0.x) / 3;
      const cp2y = p1.y;
      pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }

    // Draw area fill under the curve
    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
    const fillPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    fillPath.setAttribute('d', areaD);
    fillPath.setAttribute('class', 'timeline-fill');
    timelineSvg.appendChild(fillPath);

    // Draw path line stroke
    const linePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    linePath.setAttribute('d', pathD);
    linePath.setAttribute('class', 'timeline-line');
    timelineSvg.appendChild(linePath);

    // Draw interaction points and time labels
    points.forEach((p, idx) => {
      // Draw Temp Text Label
      const tempTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      tempTxt.setAttribute('x', p.x);
      tempTxt.setAttribute('y', p.y - 12);
      tempTxt.setAttribute('class', 'timeline-text temp');
      tempTxt.textContent = `${Math.round(p.temp)}°`;
      timelineSvg.appendChild(tempTxt);

      // Draw Time Label
      const timeTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      timeTxt.setAttribute('x', p.x);
      timeTxt.setAttribute('y', height - 10);
      timeTxt.setAttribute('class', 'timeline-text');
      timeTxt.textContent = formatHourLabel(p.time);
      timelineSvg.appendChild(timeTxt);

      // Draw interactive circle dot
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      dot.setAttribute('r', '4.5');
      dot.setAttribute('class', 'timeline-dot');
      
      // Interactive Tooltip Events
      dot.addEventListener('mouseenter', (e) => {
        const cond = weatherCodeMap[p.code] ? weatherCodeMap[p.code].desc : 'Unknown';
        tooltipTime.textContent = formatFullHourLabel(p.time);
        tooltipTemp.textContent = `${p.temp.toFixed(1)}°C`;
        tooltipCondition.textContent = `${cond} • 💧 Rain: ${p.rain}%`;
        
        // Compute tooltip coordinates
        const rect = timelineSvg.getBoundingClientRect();
        const tooltipX = (p.x / width) * rect.width;
        const tooltipY = (p.y / height) * rect.height;
        
        graphTooltip.style.left = `${tooltipX}px`;
        graphTooltip.style.top = `${tooltipY}px`;
        graphTooltip.style.display = 'block';
      });

      dot.addEventListener('mouseleave', () => {
        graphTooltip.style.display = 'none';
      });

      timelineSvg.appendChild(dot);
    });
  }

  // Setup Weather Canvas particle backgrounds
  function setupAtmosphereParticles(theme, isDay) {
    // Clear particles
    const oldParticles = atmosphere.querySelectorAll('.rain-drop, .snowflake-particle, .cloud-particle, .sun-ray-particle');
    oldParticles.forEach(p => p.remove());
    
    clearInterval(stormInterval);
    lightningElement.classList.remove('lightning-active');

    if (theme === 'clear') {
      if (isDay) {
        // Spawn sun ray flare
        const ray = document.createElement('div');
        ray.className = 'sun-ray-particle';
        atmosphere.appendChild(ray);
      }
    } else if (theme === 'cloudy') {
      // Spawn drifting clouds
      const count = 4;
      for (let i = 0; i < count; i++) {
        createDriftingCloud(i);
      }
    } else if (theme === 'rainy') {
      // Spawn falling rain droplets
      const count = 60;
      for (let i = 0; i < count; i++) {
        createRainDrop();
      }
    } else if (theme === 'snowy') {
      // Spawn snowflakes falling
      const count = 45;
      for (let i = 0; i < count; i++) {
        createSnowflake();
      }
    } else if (theme === 'stormy') {
      // Rain drops
      const count = 80;
      for (let i = 0; i < count; i++) {
        createRainDrop();
      }
      // Periodical lightning strikes
      stormInterval = setInterval(() => {
        if (Math.random() > 0.4) {
          lightningElement.classList.add('lightning-active');
          setTimeout(() => {
            lightningElement.classList.remove('lightning-active');
          }, 600);
        }
      }, 5000);
    }
  }

  function createRainDrop() {
    const drop = document.createElement('div');
    drop.className = 'rain-drop';
    drop.style.left = `${Math.random() * 100}vw`;
    drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
    drop.style.animationDelay = `${Math.random() * 2}s`;
    atmosphere.appendChild(drop);
  }

  function createSnowflake() {
    const flake = document.createElement('div');
    flake.className = 'snowflake-particle';
    const size = 3 + Math.random() * 5;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.animationDuration = `${3 + Math.random() * 4}s`;
    flake.style.animationDelay = `${Math.random() * 5}s`;
    atmosphere.appendChild(flake);
  }

  function createDriftingCloud(idx) {
    const cloud = document.createElement('div');
    cloud.className = 'cloud-particle';
    const size = 180 + Math.random() * 150;
    cloud.style.width = `${size}px`;
    cloud.style.height = `${size * 0.6}px`;
    cloud.style.top = `${10 + Math.random() * 50}%`;
    cloud.style.animationDuration = `${60 + Math.random() * 60}s`;
    cloud.style.animationDelay = `${-Math.random() * 60}s`; // start half way through
    atmosphere.appendChild(cloud);
  }

  // Helpers
  function showLoader(message) {
    overlayText.textContent = message;
    weatherOverlay.innerHTML = `
      <div class="spinner"></div>
      <p class="body-lg" id="overlay-text">${message}</p>
    `;
    weatherOverlay.classList.add('active');
  }

  function hideLoader() {
    weatherOverlay.classList.remove('active');
  }

  function showError(message) {
    weatherOverlay.innerHTML = `
      <i data-lucide="alert-triangle" class="error-icon"></i>
      <p class="body-lg" style="color: #ffb4ab; font-weight: 500;">${message}</p>
      <button class="location-btn" style="margin-top: 10px;" id="retry-btn">Try Again</button>
    `;
    weatherOverlay.classList.add('active');
    lucide.createIcons();
    
    document.getElementById('retry-btn').addEventListener('click', () => {
      init();
    });
  }

  function formatDateTime(isoStr) {
    const date = new Date(isoStr);
    const options = { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('en-US', options);
  }

  function formatLocalTime(isoStr) {
    const date = new Date(isoStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function formatHourLabel(isoStr) {
    const date = new Date(isoStr);
    let hours = date.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    return `${hours} ${ampm}`;
  }

  function formatFullHourLabel(isoStr) {
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function getDayName(dateStr, isToday) {
    if (isToday) return 'Today';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }

  function getWindDirectionName(degree) {
    const sectors = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((degree % 360) / 45)) % 8;
    return sectors[index];
  }

  function getUvLevelName(uvIndex) {
    if (uvIndex <= 2) return 'Low';
    if (uvIndex <= 5) return 'Moderate';
    if (uvIndex <= 7) return 'High';
    if (uvIndex <= 10) return 'Very High';
    return 'Extreme';
  }

  // Run initializations
  init();
});
