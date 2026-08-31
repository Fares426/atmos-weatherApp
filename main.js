const searchInput = document.getElementById('search');
const weatherForm = document.getElementById('weatherForm');
const rowData = document.getElementById('rowData');
const updatedLabel = document.getElementById('updatedLabel');
let weatherData = null;

function dayName(date, options = { weekday: 'long' }) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', options);
}

function renderError(message = 'We could not find that forecast.') {
  if (!rowData) return;
  rowData.innerHTML = `<div class="error-state"><strong>Something went off course</strong><span>${message} Try another city and we will check again.</span></div>`;
  if (updatedLabel) updatedLabel.textContent = 'Unable to update';
}

function displayData() {
  if (!weatherData?.forecast?.forecastday || !rowData) return;
  const days = weatherData.forecast.forecastday;
  const today = days[0];
  const cards = days.map((day, index) => {
    const isToday = index === 0;
    return `<article class="weather-card ${isToday ? 'today-card' : 'day-card'}">
      <div class="card-top"><span>${dayName(day.date)}</span>${isToday ? '<span class="today-badge">Today</span>' : `<span>${dayName(day.date, { day: 'numeric', month: 'short' })}</span>`}</div>
      <div class="card-body">${isToday ? `<div class="location"><i class="fa-solid fa-location-dot"></i> ${weatherData.location.name}, ${weatherData.location.country}</div><div class="current-temp"><strong>${Math.round(today.day.avgtemp_c)}°</strong></div><div class="condition">${today.day.condition.text}</div><div class="metrics"><span class="metric"><i class="fa-solid fa-droplet"></i> ${today.day.daily_chance_of_rain}% rain</span><span class="metric"><i class="fa-solid fa-wind"></i> ${Math.round(today.day.maxwind_kph)} km/h</span><span class="metric"><i class="fa-solid fa-water"></i> ${Math.round(today.day.avghumidity)}%</span></div>` : `<span class="day-temp">${Math.round(day.day.avgtemp_c)}°</span><span class="low-temp">Low ${Math.round(day.day.mintemp_c)}°</span><div class="condition">${day.day.condition.text}</div>`}</div>
    </article>`;
  }).join('');
  rowData.innerHTML = cards;
  if (updatedLabel) updatedLabel.textContent = `Updated just now · ${weatherData.location.name}`;
}

async function getCity(city) {
  const query = city.trim();
  if (!query || !rowData) return;
  rowData.innerHTML = '<div class="loading-state"><span class="spinner"></span><p>Finding your forecast…</p></div>';
  if (updatedLabel) updatedLabel.textContent = 'Updating now';
  try {
    const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=efd11146a36e401490405038240712&q=${encodeURIComponent(query)}&days=3`);
    if (!response.ok) throw new Error('Forecast unavailable');
    weatherData = await response.json();
    displayData();
  } catch (error) {
    console.error('Error fetching data:', error);
    renderError('That location is not available right now.');
  }
}

if (weatherForm) weatherForm.addEventListener('submit', (event) => { event.preventDefault(); getCity(searchInput.value); });
if (rowData) getCity('Cairo');

document.querySelectorAll('.menu-toggle').forEach((button) => button.addEventListener('click', () => {
  const nav = button.parentElement.querySelector('.site-nav');
  const open = nav.classList.toggle('open');
  button.setAttribute('aria-expanded', open);
}));

const subscribeForm = document.getElementById('subscribeForm');
if (subscribeForm) subscribeForm.addEventListener('submit', (event) => { event.preventDefault(); document.getElementById('subscribeMessage').textContent = 'You are on the list — welcome to the forecast.'; subscribeForm.reset(); });
const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.addEventListener('submit', (event) => { event.preventDefault(); document.getElementById('contactMessage').textContent = 'Thanks — your message is ready to be reviewed by our team.'; contactForm.reset(); });
