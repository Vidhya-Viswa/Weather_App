import { useState, useEffect } from 'react';
import axios from 'axios';
import skyVideo from './assets/sky.mp4'; // Add your sky video file here

const API_KEY = '3080f70708b09e2759550e55cfde8fd9'; // Replace with env variable in production

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [units, setUnits] = useState('metric'); // 'metric' for Celsius, 'imperial' for Fahrenheit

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
    <div className="min-h-screen bg-[#0C4C99] text-black transition-colors duration-500 relative overflow-hidden">
      {/* Real Sky Passing Background Video */}
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover z-0"
        style={{ filter: 'brightness(1.5) contrast(1.2) saturate(0.8)' }}
      >
        <source src={skyVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-white/20 z-5"></div> {/* Semi-transparent white overlay */}

      {/* Sky Gaze Background Animation */}
      <div className="absolute inset-0 pointer-events-none z-10">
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

      <div className="container mx-auto p-4 max-w-4xl lg:max-w-6xl xl:max-w-7xl relative z-20">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 animate-fade-in">
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 cursor-pointer animate-pulse-slow drop-shadow-lg">
              SkyGaze Weather Report
            </h1>
            <p className="text-2xl font-bold p-4 md:text-base font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg mt-1">
              Discover the skies with real-time weather updates
            </p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={toggleUnits}
              className="px-4 py-2 bg-white/20 backdrop-blur-sm font-serif text-black font-extrabold rounded-lg hover:scale-105 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 animate-bounce-on-hover drop-shadow-lg"
            >
              {units === 'metric' ? '°F' : '°C'}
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
              className="flex-1 p-3 border border-blue-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-800 bg-white/20 backdrop-blur-sm font-serif text-black font-extrabold hover:border-blue-500 hover:shadow-md focus:shadow-lg transition-all duration-300 drop-shadow-lg"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-white/20 backdrop-blur-sm font-serif text-black font-extrabold rounded-r-lg hover:scale-105 hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 animate-bounce-on-hover drop-shadow-lg"
            >
              Search
            </button>
          </div>
        </form>

        {/* Error */}
        {error && <p className="font-serif text-red-900 font-extrabold mb-4 hover:text-red-700 transition-colors duration-300 animate-fade-in drop-shadow-lg">{error}</p>}

        {/* Loading */}
        {loading && <p className="text-center font-serif text-black font-extrabold hover:text-gray-800 transition-colors duration-300 animate-pulse drop-shadow-lg">Loading...</p>}

        {/* Current Weather */}
        {weather && (
          <div className="p-6 bg-white/20 backdrop-blur-sm rounded-lg shadow-md hover:shadow-2xl hover:scale-[1.02] border border-white/20 transition-all duration-300 mb-6 animate-fade-in-up">
            <h2 className="text-2xl md:text-3xl font-extrabold font-serif mb-4 text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
              {weather.name}, {weather.sys.country}
            </h2>
            <div className="flex items-center mb-4">
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
                className="w-16 h-16 md:w-20 md:h-20 hover:scale-110 transition-transform duration-300 animate-pulse-slow drop-shadow-lg"
              />
              <div className="ml-4">
                <p className="text-4xl md:text-5xl font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
                  {Math.round(weather.main.temp)}°{units === 'metric' ? 'C' : 'F'}
                </p>
                <p className="capitalize font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
                  {weather.weather[0].description}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm md:text-base font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
              <p>Feels like: {Math.round(weather.main.feels_like)}°</p>
              <p>Humidity: {weather.main.humidity}%</p>
              <p>Wind: {weather.wind.speed} {units === 'metric' ? 'm/s' : 'mph'}</p>
              <p>Pressure: {weather.main.pressure} hPa</p>
            </div>
          </div>
        )}

        {/* 5-Day Forecast */}
        {forecast.length > 0 && (
          <div className="p-6 bg-white/20 backdrop-blur-sm rounded-lg shadow-md hover:shadow-2xl hover:scale-[1.02] border border-white/20 transition-all duration-300 animate-fade-in-up">
            <h3 className="text-xl md:text-2xl font-extrabold font-serif mb-4 text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
              5-Day Forecast
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {forecast.map((day, index) => (
                <div key={index} className="text-center p-4 bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 animate-fade-in-up">
                  <p className="font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
                    {new Date(day.dt * 1000).toLocaleDateString()}
                  </p>
                  <img
                    src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                    alt={day.weather[0].description}
                    className="w-12 h-12 md:w-16 md:h-16 mx-auto my-2 hover:scale-110 transition-transform duration-300 animate-pulse-slow drop-shadow-lg"
                  />
                  <p className="text-lg md:text-xl font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
                    {Math.round(day.main.temp)}°
                  </p>
                  <p className="text-sm md:text-base capitalize font-extrabold font-serif text-black hover:text-gray-800 transition-colors duration-300 drop-shadow-lg">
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