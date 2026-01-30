const apiKey = "7de8acb2f79e6cb7df0a77762c2a08f1";

async function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found");
    const data = await response.json();
    updateUI(data);
  } catch (error) {
    alert(error.message);
  }
}

const suggestionsBox = document.getElementById('suggestions');
let debounceTimer;

document.getElementById("cityInput").addEventListener("input", (e) => {
  const query = e.target.value;

  clearTimeout(debounceTimer);
  if (query.length < 3) {
    suggestionsBox.style.display = 'none';
    return;
  }

  debounceTimer = setTimeout(() => {
    fetchSuggestions(query);
  }, 300); // Wait 300ms after typing stops
});

async function fetchSuggestions(query) {
  // We use the Geocoding API to find cities matching the name
  const limit = 5;
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=${limit}&appid=${apiKey}`;

  try {
    const response = await fetch(url);
    const cities = await response.json();

    showSuggestions(cities);
  } catch (error) {
    console.error("Suggestion error:", error);
  }
}

function showSuggestions(cities) {
  suggestionsBox.innerHTML = "";
  if (cities.length === 0) {
    suggestionsBox.style.display = 'none';
    return;
  }

  cities.forEach(city => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    // Format: City Name, State (if exists), Country
    div.innerText = `${city.name}${city.state ? ', ' + city.state : ''}, ${city.country}`;

    div.onclick = () => {
      document.getElementById("cityInput").value = city.name;
      suggestionsBox.style.display = 'none';
      fetchWeather(city.name); // Automatically search when clicked
    };
    suggestionsBox.appendChild(div);
  });

  suggestionsBox.style.display = 'block';
}

// Close suggestions if user clicks outside
document.addEventListener("click", (e) => {
  if (e.target.id !== "cityInput") {
    suggestionsBox.style.display = 'none';
  }
});

function updateUI(data) {
  document.getElementById("cityName").innerText = `${data.name}, ${data.sys.country}`;
  document.getElementById("temp").innerText = `${Math.round(data.main.temp)}°C`;
  document.getElementById("description").innerText = data.weather[0].description;
  document.getElementById("humidity").innerText = `${data.main.humidity}%`;
  document.getElementById("windSpeed").innerText = `${data.wind.speed} km/h`;

  const iconCode = data.weather[0].icon;
  document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

function performSearch() {
  const city = document.getElementById("cityInput").value.trim();
  if (city) {
    fetchWeather(city);
  } else {
    alert("Please enter a city name.");
  }
}

document.getElementById("searchBtn").addEventListener("click", performSearch);

document.getElementById("cityInput").addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    performSearch();
  }
});

document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value;
  if (city) fetchWeather(city);
});

window.onload = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchByCoords(lat, lon);
    });
  }
};

async function fetchByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
  const response = await fetch(url);
  const data = await response.json();
  updateUI(data);
}
