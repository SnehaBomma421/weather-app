import { useState, useEffect, useCallback } from "react";
import { WeatherResponse, GeocodingResponse } from "../types/weather";

const OPEN_METEO_API_URL = "https://api.open-meteo.com/v1/forecast";

export function useWeatherApi() {
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = useCallback(async (lat: number, lon: number, timezone?: string) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current_weather: "true",
        hourly: "temperature,precipitation_probability,temperature_1000hPa,relativehumidity_2m,pressure_msl,cloudcover,surface_pressure,visibilities,uv_index,shortwave_radiation,cape,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,wind_speed_100m,wind_direction_100m,wind_gusts_100m,et0_refet,snow_depth_water_equivalent,snowfall_precipitation,showers_precipitation,showers_precipitation_lwe_sum,ice_pellets_precipitation,ice_pellets_precipitation_lwe_sum,wetbulb_temperature_2m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant,wind_gusts_10m_max,uv_index_max,relativehumidity_2m_max,pressure_msl_max,sunrise,sunset",
        timezone: timezone || "auto",
      });

      const response = await fetch(`${OPEN_METEO_API_URL}?${params}`);
      if (!response.ok) throw new Error("Failed to fetch weather data");

      const result = await response.json();

      // Transform Open-Meteo response to our WeatherResponse interface
      const weatherData: WeatherResponse = {
        latitude: result.latitude,
        longitude: result.longitude,
        generationtime_ms: result.generationtime_ms,
        utcOffsetSeconds: result.utcOffsetSeconds,
        timezone: result.timezone || "auto",
        timezoneAbbreviation: result.timezoneAbbreviation || "",
        elevation: result.elevation || 0,
        currentWeather: {
          temperature: result.current_weather?.temperature || 0,
          windSpeed: result.current_weather?.windspeed || 0,
          windDirection: result.current_weather?.winddirection || 0,
          windGusts: 0, // Will need separate API call or additional field
          humidity: 0, // Will need to extract from hourly data
          pressure: 0, // Will need to extract from hourly data
          visibility: 0, // Will need to extract from hourly data
          uvIndex: 0, // Will need to extract from hourly data
          cloudCover: result.current_weather?.cloudcover || 0,
          dewPoint: 0, // Will need to calculate or extract
          precipitation: result.current_weather?.precipitation || 0,
          weatherCode: result.current_weather?.weathercode || 0,
          isDay: result.current_weather?.is_day || 1,
          time: result.current_weather?.time || new Date().toISOString(),
        },
        hourly: {
          time: result.hourly?.time || [],
          temperature: result.hourly?.temperature_1000hPa || [],
          weatherCode: result.hourly?.weathercode || [],
          precipitation: result.hourly?.precipitation || [],
          precipitationProbability: result.hourly?.precipitation_probability || [],
          windSpeed: result.hourly?.wind_speed_10m || [],
          windDirection: result.hourly?.wind_direction_10m || [],
          windGusts: result.hourly?.wind_gusts_10m || [],
          humidity: result.hourly?.relativehumidity_2m || [],
          pressure: result.hourly?.pressure_msl || [],
          cloudCover: result.hourly?.cloudcover || [],
          visibility: result.hourly?.visibilities || [],
          uvIndex: result.hourly?.uv_index || [],
          dewPoint: result.hourly?.dewpoint_2m || [],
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
          humidityMax: result.daily?.relativehumidity_2m_max || [],
          pressureMax: result.daily?.pressure_msl_max || [],
        },
      };

      setData(weatherData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const searchLocations = async (query: string): Promise<GeocodingResponse> => {
    const url = `https://geocoding-api.open-meteo.com/v1/search?search_language=en&format=json&name_equals=true&count=10&q=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to search locations");
    return response.json();
  };

  return { data, loading, error, fetchWeather, searchLocations };
}