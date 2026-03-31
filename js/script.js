// 🔑 API KEY
const API_KEY = "f270cc9ff87f59dd30f67f35c76aed0f";

// 📦 City storage
let cities = ["Harare"];

// 🚀 Load app
window.onload = () => {
    loadCities();
    getLocationWeather();
};

// 📂 Load cities
function loadCities() {
    const container = document.getElementById("cardsContainer");
    container.innerHTML = "";
    cities.forEach(city => getWeather(city));
}

// 🔍 Add city from search
function getWeatherFromInput() {
    const input = document.getElementById("searchInput");
    const city = input.value.trim();
    if (!city) return;

    // FIX: Case-insensitive duplicate check
    const alreadyAdded = cities.some(c => c.toLowerCase() === city.toLowerCase());
    if (!alreadyAdded) {
        cities.push(city);
        loadCities();
    }
    input.value = "";
}

// 🌦️ Fetch weather
async function getWeather(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const data = await res.json();

        // FIX: Show error feedback to user if city not found
        if (data.cod !== 200) {
            showError(`City "${city}" not found.`);
            cities = cities.filter(c => c.toLowerCase() !== city.toLowerCase());
            return;
        }
        createCard(data);
    } catch (err) {
        console.error(err);
        showError("Network error. Please check your connection.");
    }
}

// ⚠️ Show error message
function showError(msg) {
    const container = document.getElementById("cardsContainer");
    const err = document.createElement("p");
    err.style.cssText = "color:#ff5c5c; text-align:center; width:100%; margin-top:20px;";
    err.textContent = msg;
    container.appendChild(err);
}

// 🧩 Create weather card
function createCard(data) {
    // FIX: Only set background for the primary (first) city
    if (cities.length > 0 && data.name.toLowerCase() === cities[0].toLowerCase()) {
        setBackground(data.weather[0].main);
    }

    const container = document.getElementById("cardsContainer");
    const card = document.createElement("div");
    card.classList.add("card");

    // FIX: Reliable removal by matching stored city name case-insensitively
    const originalCity = cities.find(c => c.toLowerCase() === data.name.toLowerCase()) || data.name;

    card.innerHTML = `
        <div class="icon">
            <i class="${getIcon(data.weather[0].main)}"></i>
        </div>
        <h3>${data.name} <span>${data.main.temp}°C</span></h3>
        <p>Wind: ${data.wind.speed} km/h</p>
        <p>${new Date().toLocaleString()}</p>
        <p>${data.weather[0].main}</p>
        <button onclick="removeCity('${originalCity}')">Remove</button>
    `;
    container.appendChild(card);
}

// 🌤️ Icon logic
function getIcon(condition) {
    condition = condition.toLowerCase();
    if (condition.includes("clear")) return "fa-solid fa-sun";
    if (condition.includes("cloud")) return "fa-solid fa-cloud";
    if (condition.includes("rain")) return "fa-solid fa-cloud-rain";
    if (condition.includes("snow")) return "fa-solid fa-snowflake";
    if (condition.includes("thunder")) return "fa-solid fa-bolt";
    return "fa-solid fa-cloud";
}

// ❌ Remove city — FIX: case-insensitive removal
function removeCity(city) {
    cities = cities.filter(c => c.toLowerCase() !== city.toLowerCase());
    loadCities();
}

// 📍 Get user location weather — FIX: deduplication + guard for no geolocation
function getLocationWeather() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(async pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
            const res = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
            );
            const data = await res.json();
            if (data.cod !== 200) return;

            // FIX: Don't add a duplicate if location city is already listed
            const alreadyAdded = cities.some(c => c.toLowerCase() === data.name.toLowerCase());
            if (!alreadyAdded) {
                cities.unshift(data.name);
                loadCities();
            }
        } catch (err) {
            console.error("Location fetch failed:", err);
        }
    });
}

// 🌌 Set background
function setBackground(condition) {
    const bg = document.getElementById("weatherBackground");
    bg.className = "";
    condition = condition.toLowerCase();
    if (condition.includes("clear")) bg.classList.add("sunny");
    else if (condition.includes("rain")) bg.classList.add("rainy");
    else if (condition.includes("cloud")) bg.classList.add("cloudy");
    else if (condition.includes("snow")) bg.classList.add("snowy");
    else bg.classList.add("cloudy");
}