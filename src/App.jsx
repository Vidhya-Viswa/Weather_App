import { useState, useEffect } from 'react';
import axios from 'axios';

const API_KEY = '3080f70708b09e2759550e55cfde8fd9'; // Replace with env variable in production

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [units, setUnits] = useState('metric'); // 'metric' for Celsius, 'imperial' for Fahrenheit
  const [darkMode, setDarkMode] = useState(false);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Geolocation on load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeatherByCoords(latitude, longitude);
        },
        () => setError('Location access denied. Please search for a city.')
      );
    }
  }, []);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    try {
      const currentRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=${units}`
      );
      setWeather(currentRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=${units}`
      );
      // Group by day (take every 8th item for daily forecast)
      const dailyForecast = forecastRes.data.list.filter((_, index) => index % 8 === 0).slice(0, 5);
      setForecast(dailyForecast);
    } catch (err) {
      setError('City not found or API error.');
    }
    setLoading(false);
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    setError('');
    try {
      const currentRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${units}`
      );
      setWeather(currentRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${units}`
      );
      const dailyForecast = forecastRes.data.list.filter((_, index) => index % 8 === 0).slice(0, 5);
      setForecast(dailyForecast);
    } catch (err) {
      setError('Error fetching weather data.');
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) fetchWeather(city);
  };

  const toggleUnits = () => {
    setUnits(units === 'metric' ? 'imperial' : 'metric');
    if (weather) fetchWeather(weather.name); // Re-fetch with new units
  };

  // Determine weather type for animations
  const weatherType = weather?.weather[0]?.main.toLowerCase() || 'clear';

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-black text-blue-400' : 'bg-gradient-to-b from-blue-200 to-blue-50 text-blue-600'} transition-colors duration-500 relative overflow-hidden`}>
      {/* Sky Gaze Background Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
        {weatherType.includes('rain') && (
          <>
            <div className="rain rain1"></div>
            <div className="rain rain2"></div>
            <div className="rain rain3"></div>
          </>
        )}
        {weatherType.includes('clear') && (
          <>
            <div className="sun-ray ray1"></div>
            <div className="sun-ray ray2"></div>
            <div className="sun-ray ray3"></div>
          </>
        )}
      </div>

      <div className="container mx-auto p-4 max-w-4xl lg:max-w-6xl xl:max-w-7xl relative z-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-800 dark:text-blue-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300 cursor-pointer animate-pulse-slow">
            Weather Report
          </h1>
          <div className="flex space-x-4">
            <button
              onClick={toggleUnits}
              className="px-4 py-2 bg-gradient-to-r from-blue-800 to-blue-900 dark:from-blue-700 dark:to-blue-800 text-white font-bold rounded-lg hover:scale-105 hover:shadow-xl hover:shadow-blue-500/50 hover:from-blue-900 hover:to-blue-950 dark:hover:from-blue-800 dark:hover:to-blue-900 transition-all duration-300 animate-bounce-on-hover"
            >
              {units === 'metric' ? '°F' : '°C'}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800 text-white font-bold rounded-lg hover:scale-105 hover:shadow-xl hover:shadow-gray-500/50 hover:from-gray-900 hover:to-gray-950 dark:hover:from-gray-800 dark:hover:to-gray-900 transition-all duration-300 animate-bounce-on-hover"
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </header>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-6 animate-fade-in">
          <div className="flex">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name"
              className="flex-1 p-3 border border-blue-300 dark:border-blue-500 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-800 dark:focus:ring-blue-400 bg-white dark:bg-gray-800 text-blue-900 dark:text-blue-100 font-bold hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-md focus:shadow-lg transition-all duration-300"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-blue-800 to-blue-900 dark:from-blue-700 dark:to-blue-800 text-white font-bold rounded-r-lg hover:scale-105 hover:shadow-xl hover:shadow-blue-500/50 hover:from-blue-900 hover:to-blue-950 dark:hover:from-blue-800 dark:hover:to-blue-900 transition-all duration-300 animate-bounce-on-hover"
            >
              Search
            </button>
          </div>
        </form>

        {/* Error */}
        {error && <p className="text-red-800 dark:text-red-300 font-bold mb-4 hover:text-red-900 dark:hover:text-red-200 transition-colors duration-300 animate-fade-in">{error}</p>}

        {/* Loading */}
        {loading && <p className="text-center font-bold text-blue-800 dark:text-blue-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300 animate-pulse">Loading...</p>}

        {/* Current Weather */}
        {weather && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-2xl hover:scale-[1.02] hover:border-blue-500 dark:hover:border-blue-400 border border-gray-200 dark:border-gray-600 transition-all duration-300 mb-6 animate-fade-in-up">
            <h2 className="text-2xl md:text-3xl font-bold mb-4 text-blue-800 dark:text-blue-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300">
              {weather.name}, {weather.sys.country}
            </h2>
            <div className="flex items-center mb-4">
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
                className="w-16 h-16 md:w-20 md:h-20 hover:scale-110 transition-transform duration-300 animate-pulse-slow"
              />
              <div className="ml-4">
                <p className="text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-500 transition-colors duration-300">
                  {Math.round(weather.main.temp)}°{units === 'metric' ? 'C' : 'F'}
                </p>
                <p className="capitalize font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-500 transition-colors duration-300">
                  {weather.weather[0].description}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm md:text-base font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-500 transition-colors duration-300">
              <p>Feels like: {Math.round(weather.main.feels_like)}°</p>
              <p>Humidity: {weather.main.humidity}%</p>
              <p>Wind: {weather.wind.speed} {units === 'metric' ? 'm/s' : 'mph'}</p>
              <p>Pressure: {weather.main.pressure} hPa</p>
            </div>
          </div>
        )}

        {/* 5-Day Forecast */}
        {forecast.length > 0 && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-2xl hover:scale-[1.02] hover:border-blue-500 dark:hover:border-blue-400 border border-gray-200 dark:border-gray-600 transition-all duration-300 animate-fade-in-up">
            <h3 className="text-xl md:text-2xl font-bold mb-4 text-blue-800 dark:text-blue-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300">
              5-Day Forecast
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {forecast.map((day, index) => (
                <div key={index} className="text-center p-4 border border-blue-300 dark:border-blue-500 rounded-lg hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-gradient-to-br hover:from-blue-50 hover:to-white dark:hover:from-gray-700 dark:hover:to-gray-800 transition-all duration-300 animate-fade-in-up">
                  <p className="font-bold text-blue-800 dark:text-blue-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300">
                    {new Date(day.dt * 1000).toLocaleDateString()}
                  </p>
                  <img
                    src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                    alt={day.weather[0].description}
                    className="w-12 h-12 md:w-16 md:h-16 mx-auto my-2 hover:scale-110 transition-transform duration-300 animate-pulse-slow"
                  />
                  <p className="text-lg md:text-xl font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-500 transition-colors duration-300">
                    {Math.round(day.main.temp)}°
                  </p>
                  <p className="text-sm md:text-base capitalize font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-500 transition-colors duration-300">
                    {day.weather[0].description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;