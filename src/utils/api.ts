export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string; // state/region
  country_code?: string;
  timezone: string;
}

export interface CurrentWeather {
  time: string;
  temp: number;
  humidity: number;
  apparentTemp: number;
  isDay: boolean;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDir: number;
  windGusts: number;
}

export interface HourlyForecastItem {
  time: string;
  temp: number;
  apparentTemp: number;
  precipProb: number;
  precip: number;
  weatherCode: number;
  windSpeed: number;
  windDir: number;
  uv: number;
  humidity: number;
  dewPoint: number;
  pressure: number;
  visibility: number;
  cloudCover: number;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  apparentTempMin: number;
  sunrise: string;
  sunset: string;
  uvMax: number;
  precipSum: number;
  precipProbMax: number;
  windSpeedMax: number;
  windGustsMax: number;
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}

export interface HistoricalDailyItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  apparentTempMin: number;
  precipSum: number;
  windSpeedMax: number;
}

// Client-side cache: structures for storage
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const FORECAST_CACHE_DURATION = 15 * 60 * 1000; // 15 minutes
const GEOCODING_CACHE_DURATION = 60 * 60 * 1000; // 1 hour
const ARCHIVE_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

const forecastCache = new Map<string, CacheEntry<WeatherData>>();
const geocodingCache = new Map<string, CacheEntry<GeocodingResult[]>>();
const archiveCache = new Map<string, CacheEntry<HistoricalDailyItem[]>>();

/**
 * Searches for a location by name.
 */
export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 2) return [];
  const normalizedQuery = query.trim().toLowerCase();

  // Check cache
  const cached = geocodingCache.get(normalizedQuery);
  if (cached && Date.now() - cached.timestamp < GEOCODING_CACHE_DURATION) {
    return cached.data;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch geocoding data");
    const json = await res.json();
    const results = (json.results || []) as GeocodingResult[];
    
    geocodingCache.set(normalizedQuery, { data: results, timestamp: Date.now() });
    return results;
  } catch (error) {
    console.error("Geocoding API error", error);
    return [];
  }
}

/**
 * Fetches real-time weather forecasts based on latitude and longitude coordinates.
 */
export async function fetchWeatherData(lat: number, lon: number): Promise<WeatherData> {
  const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const cached = forecastCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < FORECAST_CACHE_DURATION) {
    return cached.data;
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.append("latitude", lat.toString());
  url.searchParams.append("longitude", lon.toString());
  
  // Current values
  url.searchParams.append(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m"
  );
  
  // Hourly values (fetch 7 days or 168 hours of details)
  url.searchParams.append(
    "hourly",
    "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,uv_index,dew_point_2m,pressure_msl,visibility,cloud_cover"
  );
  
  // Daily values (14 days forecast)
  url.searchParams.append(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max"
  );
  
  url.searchParams.append("forecast_days", "14");
  url.searchParams.append("timezone", "auto");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to fetch weather forecast data");
  const data = await res.json();

  // Normalize API data
  const timezone = data.timezone;
  const current = data.current;
  const hourly = data.hourly;
  const daily = data.daily;

  const normalizedCurrent: CurrentWeather = {
    time: current.time,
    temp: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    apparentTemp: current.apparent_temperature,
    isDay: current.is_day === 1,
    precipitation: current.precipitation,
    rain: current.rain,
    showers: current.showers,
    snowfall: current.snowfall,
    weatherCode: current.weather_code,
    cloudCover: current.cloud_cover,
    pressure: current.pressure_msl,
    windSpeed: current.wind_speed_10m,
    windDir: current.wind_direction_10m,
    windGusts: current.wind_gusts_10m,
  };

  const normalizedHourly: HourlyForecastItem[] = [];
  if (hourly && hourly.time) {
    for (let i = 0; i < hourly.time.length; i++) {
      normalizedHourly.push({
        time: hourly.time[i],
        temp: hourly.temperature_2m[i],
        apparentTemp: hourly.apparent_temperature[i],
        precipProb: hourly.precipitation_probability[i],
        precip: hourly.precipitation[i],
        weatherCode: hourly.weather_code[i],
        windSpeed: hourly.wind_speed_10m[i],
        windDir: hourly.wind_direction_10m[i],
        uv: hourly.uv_index[i],
        humidity: hourly.relative_humidity_2m[i],
        dewPoint: hourly.dew_point_2m[i],
        pressure: hourly.pressure_msl[i],
        visibility: hourly.visibility[i],
        cloudCover: hourly.cloud_cover[i],
      });
    }
  }

  const normalizedDaily: DailyForecastItem[] = [];
  if (daily && daily.time) {
    for (let i = 0; i < daily.time.length; i++) {
      normalizedDaily.push({
        date: daily.time[i],
        weatherCode: daily.weather_code[i],
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        apparentTempMax: daily.apparent_temperature_max[i],
        apparentTempMin: daily.apparent_temperature_min[i],
        sunrise: daily.sunrise[i],
        sunset: daily.sunset[i],
        uvMax: daily.uv_index_max[i],
        precipSum: daily.precipitation_sum[i],
        precipProbMax: daily.precipitation_probability_max[i],
        windSpeedMax: daily.wind_speed_10m_max[i],
        windGustsMax: daily.wind_gusts_10m_max[i],
      });
    }
  }

  const normalizedWeatherData: WeatherData = {
    latitude: data.latitude,
    longitude: data.longitude,
    timezone,
    elevation: data.elevation,
    current: normalizedCurrent,
    hourly: normalizedHourly,
    daily: normalizedDaily,
  };

  forecastCache.set(cacheKey, { data: normalizedWeatherData, timestamp: Date.now() });
  return normalizedWeatherData;
}

/**
 * Fetches historical climate weather archive data.
 * Date format is YYYY-MM-DD.
 */
export async function fetchHistoricalData(
  lat: number,
  lon: number,
  startDate: string,
  endDate: string
): Promise<HistoricalDailyItem[]> {
  const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}_${startDate}_${endDate}`;
  const cached = archiveCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < ARCHIVE_CACHE_DURATION) {
    return cached.data;
  }

  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.searchParams.append("latitude", lat.toString());
  url.searchParams.append("longitude", lon.toString());
  url.searchParams.append("start_date", startDate);
  url.searchParams.append("end_date", endDate);
  url.searchParams.append(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,wind_speed_10m_max"
  );
  url.searchParams.append("timezone", "auto");

  const res = await fetch(url.toString());

if (!res.ok) {
  const error = await res.text();
  console.error("Historical API error:", res.status, error);
  throw new Error(`Historical weather API failed: ${res.status}`);
}
  const data = await res.json();

  const daily = data.daily || {};
  const normalizedArchive: HistoricalDailyItem[] = [];

  if (daily && daily.time) {
    for (let i = 0; i < daily.time.length; i++) {
      normalizedArchive.push({
        date: daily.time[i],
        weatherCode: daily.weather_code[i],
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        apparentTempMax: daily.apparent_temperature_max[i],
        apparentTempMin: daily.apparent_temperature_min[i],
        precipSum: daily.precipitation_sum[i],
        windSpeedMax: daily.wind_speed_10m_max[i],
      });
    }
  }

  archiveCache.set(cacheKey, { data: normalizedArchive, timestamp: Date.now() });
  return normalizedArchive;
}
