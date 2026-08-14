"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Sun, Cloud, CloudSun, CloudRain, CloudSnow, CloudLightning, Droplets, Thermometer, Loader2, MapPin, Search, Wind, Gauge, Eye, CloudFog, Snowflake, MountainSnow } from "lucide-react";
import type { WeatherResponse, LocationSearchResult, Units } from "../types/weather";
import { LocationSearch } from "./LocationSearch";
import { CurrentWeather } from "./CurrentWeatherScreen";
import { DailyForecast } from "./DailyForecast";
import { HourlyForecast } from "./HourlyForecast";
import { WeatherBackground } from "./WeatherBackground";
import { formatTemperature, formatWindSpeed, formatPressure } from "../lib/formatters";

// Define icon component for UV index (use Sun instead of UvIcon)
const UVIcon = (props: any) => <Sun {...props} />;

interface WeatherAppProps {
  initialLocation?: LocationSearchResult;
}

export default function WeatherApp({ initialLocation }: WeatherAppProps) {
  const [selectedLocation, setSelectedLocation] = useState<LocationSearchResult | null>(initialLocation || null);
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"forecast" | "hourly" | "daily" | "history" | "map">("forecast");
  const [favorites, setFavorites] = useState<LocationSearchResult[]>([]);
  const [units, setUnits] = useState<Units>({
    temperature: "celsius",
    windSpeed: "kmh",
    precipitation: "mm",
  });

  // Load favorites from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("weather_favorites");
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load favorites:", e);
    }
  }, []);

  // Search for locations
  const searchLocations = useCallback(async (query: string) => {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?search_language=en&format=json&name_equals=true&count=10&q=${encodeURIComponent(query)}`
    );
    return response.json();
  }, []);

  // Fetch weather data
  const fetchWeather = useCallback(async (lat: number, lon: number, timezone?: string) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current_weather: "true",
        hourly: "temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,relative_humidity_2m,surface_pressure,cloud_cover,visibility,uv_index,dew_point_2m,is_day",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,wind_gusts_10m_max,uv_index_max,relative_humidity_2m_max,surface_pressure_max,sunrise,sunset",
        timezone: timezone || "auto",
      });

      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!response.ok) throw new Error("Failed to fetch weather data");

      const result = await response.json();

      const weatherResponse: WeatherResponse = {
        latitude: result.latitude,
        longitude: result.longitude,
        generationtime_ms: result.generationtime_ms,
        utcOffsetSeconds: result.utcOffsetSeconds,
        timezone: result.timezone || "auto",
        timezoneAbbreviation: result.timezone_abbreviation || "",
        elevation: result.elevation || 0,
        currentWeather: {
          temperature: result.current_weather?.temperature || 0,
          windSpeed: result.current_weather?.windspeed || 0,
          windDirection: result.current_weather?.winddirection || 0,
          windGusts: result.current_weather?.windgusts || 0,
          humidity: result.hourly?.relative_humidity_2m?.[0] || 0,
          pressure: result.hourly?.surface_pressure?.[0] || 0,
          visibility: result.hourly?.visibility?.[0] || 0,
          uvIndex: result.hourly?.uv_index?.[0] || 0,
          cloudCover: result.current_weather?.cloudcover || 0,
          dewPoint: result.hourly?.dew_point_2m?.[0] || 0,
          precipitation: result.current_weather?.precipitation || 0,
          weatherCode: result.current_weather?.weathercode || 0,
          isDay: result.current_weather?.is_day || 1,
          time: result.current_weather?.time || new Date().toISOString(),
        },
        hourly: {
          time: result.hourly?.time || [],
          temperature: result.hourly?.temperature_2m || [],
          weatherCode: result.hourly?.weather_code || [],
          precipitation: result.hourly?.precipitation || [],
          precipitationProbability: result.hourly?.precipitation_probability || [],
          windSpeed: result.hourly?.wind_speed_10m || [],
          windDirection: result.hourly?.wind_direction_10m || [],
          windGusts: result.hourly?.wind_gusts_10m || [],
          humidity: result.hourly?.relative_humidity_2m || [],
          pressure: result.hourly?.surface_pressure || [],
          cloudCover: result.hourly?.cloud_cover || [],
          visibility: result.hourly?.visibility || [],
          uvIndex: result.hourly?.uv_index || [],
          dewPoint: result.hourly?.dew_point_2m || [],
          isDay: result.hourly?.is_day || [],
        },
        daily: {
          time: result.daily?.time || [],
          weatherCode: result.daily?.weather_code || [],
          temperatureMax: result.daily?.temperature_2m_max || [],
          temperatureMin: result.daily?.temperature_2m_min || [],
          sunrise: result.daily?.sunrise || [],
          sunset: result.daily?.sunset || [],
          precipitationSum: result.daily?.precipitation_sum || [],
          precipitationProbabilityMax: result.daily?.precipitation_probability_max || [],
          windSpeedMax: result.daily?.wind_speed_10m_max || [],
          windDirectionDominant: result.daily?.wind_direction_10m_dominant || [],
          windGustsMax: result.daily?.wind_gusts_10m_max || [],
          uvIndexMax: result.daily?.uv_index_max || [],
          humidityMax: result.daily?.relative_humidity_2m_max || [],
          pressureMax: result.daily?.surface_pressure_max || [],
        },
      };

      setWeatherData(weatherResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle location selection
  const handleLocationSelect = useCallback(async (location: LocationSearchResult) => {
    setSelectedLocation(location);
    await fetchWeather(location.latitude, location.longitude, location.timezone);
  }, [fetchWeather]);

  // Handle current location
  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?search_language=en&format=json&count=1&latitude=${latitude}&longitude=${longitude}`
          );
          const data = await response.json();
          const location = data.results?.[0] || null;
          if (location) {
            setSelectedLocation(location);
          }
          await fetchWeather(latitude, longitude, location?.timezone);
        } catch (e) {
          await fetchWeather(latitude, longitude);
        }
      },
      (e) => setError(`Failed to get location: ${e.message}`)
    );
  }, [fetchWeather]);

  // Add to favorites
  const addToFavorites = useCallback((location: LocationSearchResult) => {
    const newFavorites = [...favorites, location];
    setFavorites(newFavorites);
    localStorage.setItem("weather_favorites", JSON.stringify(newFavorites));
  }, [favorites]);

  // Get weather condition string
  const getWeatherCondition = (code: number, isDay: number): string => {
    const nightCodes = {
      0: "Clear", 1: "Clear", 2: "Clear", 3: "Clear",
      45: "Foggy", 48: "Foggy",
      51: "Rainy", 53: "Rainy", 55: "Rainy", 56: "Rainy", 57: "Rainy",
      61: "Rainy", 63: "Rainy", 65: "Rainy", 66: "Rainy", 67: "Rainy",
      71: "Snowy", 73: "Snowy", 75: "Snowy", 77: "Snowy",
      80: "Showers", 81: "Showers", 82: "Showers",
      85: "Snowy", 86: "Snowy",
      95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm",
    };

    return nightCodes[code] || "Cloudy";
  };

  const weatherCondition = selectedLocation && weatherData
    ? getWeatherCondition(weatherData.currentWeather.weatherCode, weatherData.currentWeather.isDay)
    : "Clear";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-8 h-8 text-yellow-400" />
              <h1 className="text-xl font-bold">Weather</h1>
            </div>
            {selectedLocation && (
              <div className="px-4 py-2 bg-white/10 rounded-xl">
                <span className="text-sm text-white/70">
                  {selectedLocation.name}, {selectedLocation.country}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:px-8 lg:px-10 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column - Search and Weather */}
          <div className="lg:col-span-2">
            {!selectedLocation && (
              <div className="mb-6">
                <LocationSearch
                  onSelectLocation={handleLocationSelect}
                  onUseCurrentLocation={handleUseCurrentLocation}
                />
              </div>
            )}

            {/* Current Weather */}
            <div className="mb-6">
              {weatherData?.currentWeather ? (
                <div className="glass-panel rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">
                        {selectedLocation?.name || "Current Location"}
                      </h2>
                      <p className="text-white/70">{weatherData.timezone}</p>
                    </div>
                    <div className="text-4x1 font-light text-white">
                      {formatTemperature(weatherData.currentWeather.temperature, units.temperature)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-center mb-6">
                    <div className="pt-2">
                      <p className="text-sm text-white/60 mb-1">Feels Like</p>
                      <p className="font-semibold text-white">
                        {formatTemperature(weatherData.currentWeather.temperature + 2, units.temperature)}
                      </p>
                    </div>
                    <div>
                      <WeatherIcon condition={weatherCondition} />
                      <p className="text-sm text-white/60 mt-2">{weatherCondition}</p>
                    </div>
                    <div className="pt-2">
                      <p className="text-sm text-white/60 mb-1">Humidity</p>
                      <p className="font-semibold text-white">{weatherData.currentWeather.humidity}%</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <WeatherDetail icon={<Wind />} label="Wind" value={formatWindSpeed(weatherData.currentWeather.windSpeed, units.windSpeed)} />
                    <WeatherDetail icon={<CloudRain />} label="Precipitation" value={`${weatherData.currentWeather.precipitation.toFixed(1)}mm`} />
                    <WeatherDetail icon={<Gauge />} label="Pressure" value={`${weatherData.currentWeather.pressure.toFixed(0)} hPa`} />
                    <WeatherDetail icon={<Eye />} label="Visibility" value={`${(weatherData.currentWeather.visibility / 1000).toFixed(1)} km`} />
                    <WeatherDetail icon={<UVIcon />} label="UV Index" value={weatherData.currentWeather.uvIndex.toString()} />
                    <WeatherDetail icon={<Droplets />} label="Dew Point" value={formatTemperature(weatherData.currentWeather.dewPoint, units.temperature)} />
                  </div>
                </div>
              ) : (
                <div className="glass-panel rounded-2xl p-6 text-center">
                  {loading ? (
                    <Loader2 className="animate-spin text-blue-400 mx-auto" />
                  ) : (
                    <p className="text-white/60">Select a location to view weather</p>
                  )}
                </div>
              )}</div>

            {/* Forecast Tabs */}
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
              {["Forecast", "Hourly", "Daily", "History"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase() as any)}
                  className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                    activeTab === tab.toLowerCase()
                      ? "bg-white/30 text-white"
                      : "bg-white/10 text-white/70 hover:bg-white/20"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Forecast Content */}
            <div>
              {activeTab === "forecast" && weatherData && (
                <DailyForecast daily={weatherData.daily!} isLoading={loading} />
              )}
              {activeTab === "hourly" && weatherData && (
                <HourlyForecast hourly={weatherData.hourly!} isLoading={loading} />
              )}
              {activeTab === "daily" && weatherData && (
                <DailyForecast daily={weatherData.daily!} isLoading={loading} detailed={true} />
              )}
              {activeTab === "history" && weatherData && (
                <div className="glass-panel rounded-2xl p-6">
                  <h3 className="text-lg font-semibold mb-4">Historical Data</h3>
                  <p className="text-white/60">Historical weather data will be available soon.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Background */}
          <div className="relative h-full">
            <WeatherBackground condition={weatherCondition} />
          </div>
        </div>
      </main>
    </div>
  );
}

// Weather Icon component
function WeatherIcon({ condition }: { condition: string }) {
  const iconMap: Record<string, JSX.Element> = {
    Clear: <Sun className="w-8 h-8 text-yellow-400" />,
    Sunny: <Sun className="w-8 h-8 text-yellow-400" />,
    "Partly Cloudy": <CloudSun className="w-8 h-8 text-blue-400" />,
    Cloudy: <Cloud className="w-8 h-8 text-gray-400" />,
    Rainy: <CloudRain className="w-8 h-8 text-blue-400" />,
    Showers: <CloudRain className="w-8 h-8 text-blue-400" />,
    Snowy: <Snowflake className="w-8 h-8 text-white" />,
    Thunderstorm: <CloudLightning className="w-8 h-8 text-yellow-400" />,
    Foggy: <CloudFog className="w-8 h-8 text-gray-400" />,
  };
  return iconMap[condition] || <Cloud className="w-8 h-8 text-gray-400" />;
}

// Weather Detail component
function WeatherDetail({ icon, label, value }: { icon: JSX.Element; label: string; value: string }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 text-center">
      <div className="text-white/70 text-sm mb-1">{label}</div>
      <div className="flex items-center justify-center gap-2">
        {icon}
        <span className="font-semibold text-white text-sm">{value}</span>
      </div>
    </div>
  );
}