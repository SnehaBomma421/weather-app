export interface Coordinates {
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CurrentWeather {
  temperature: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  humidity: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  cloudCover: number;
  dewPoint: number;
  precipitation: number;
  weatherCode: number;
  isDay: number;
  time: string;
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  weatherCode: number[];
  precipitation: number[];
  precipitationProbability: number[];
  windSpeed: number[];
  windDirection: number[];
  windGusts: number[];
  humidity: number[];
  pressure: number[];
  cloudCover: number[];
  visibility: number[];
  uvIndex: number[];
  dewPoint: number[];
  isDay: number[];
}

export interface DailyForecast {
  time: string[];
  weatherCode: number[];
  temperatureMax: number[];
  temperatureMin: number[];
  sunrise: string[];
  sunset: string[];
  precipitationSum: number[];
  precipitationProbabilityMax: number[];
  windSpeedMax: number[];
  windDirectionDominant: number[];
  windGustsMax: number[];
  uvIndexMax: number[];
  humidityMax: number[];
  pressureMax: number[];
}

export interface HistoricalWeather {
  time: string[];
  temperatureMax: number[];
  temperatureMin: number[];
  precipitationSum: number[];
  windSpeedMax: number[];
  windDirectionDominant: number[];
  windGustsMax: number[];
  humidityMax: number[];
  pressureMax: number[];
}

export interface LocationSearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  countryCode: string;
  admin1: string;
  admin2: string;
  admin3: string;
  admin4: string;
  timezone: string;
  population: number;
  elevation: number;
  featureCode: string;
  featureName: string;
  geonamesId: number;
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utcOffsetSeconds: number;
  timezone: string;
  timezoneAbbreviation: string;
  elevation: number;
  currentWeather: CurrentWeather;
  hourly: HourlyForecast;
  daily: DailyForecast;
  historical?: HistoricalWeather;
}

export interface GeocodingResponse {
  results: LocationSearchResult[];
  generationtime_ms: number;
}

export interface Units {
  temperature: "celsius" | "fahrenheit";
  windSpeed: "kmh" | "mph" | "ms";
  precipitation: "mm" | "inch";
}

export interface FavoriteLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  addedAt: string;
}