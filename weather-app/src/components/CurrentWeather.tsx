"use client";

import { useState, useEffect } from "react";
import { Thermometer, Wind, Droplets, Cloud, Eye, UvIcon, Gauge, Sunrise, Sunset, Moon, Sun, Calendar, Clock, ArrowUpRight, ArrowDownLeft, CloudRain, Snowflake, Flame, CloudLightning, MountainSnow, CloudFog } from "lucide-react";
import { CurrentWeather as CurrentWeatherType, WeatherResponse } from "../types/weather";
import { formatTemperature, formatWindSpeed, formatPressure, formatVisibility, formatTime } from "../lib/formatters";

interface CurrentWeatherProps {
  data: WeatherResponse | null;
  loading: boolean;
  onRefresh: () => void;
}

export function CurrentWeather({ data, loading, onRefresh }: CurrentWeatherProps) {
  const [weatherCondition, setWeatherCondition] = useState<string>("Clear");

  useEffect(() => {
    if (data?.currentWeather) {
      const code = data.currentWeather.weatherCode;
      setWeatherCondition(getWeatherCondition(code, data.currentWeather.isDay));
    }
  }, [data?.currentWeather?.weatherCode, data?.currentWeather?.isDay]);

  const getWeatherIcon = (condition: string) => {
    const iconMap: Record<string, any> = {
      Clear: Sun,
      Sunny: Sun,
      PartlyCloudy: Cloud,
      Cloudy: Cloud,
      CloudyPartly: Cloud,
      Rain: CloudRain,
      Showers: CloudRain,
      Rainy: CloudRain,
      Snow: Snowflake,
      Snowy: Snowflake,
      Sleet: CloudLightning,
      FreezingRain: CloudLightning,
      Thunderstorm: CloudLightning,
      Fog: CloudFog,
      Foggy: CloudFog,
      CloudyFoggy: CloudFog,
    };
    return iconMap[condition] || Sun;
  };

  const getWeatherCondition = (code: number, isDay: number): string => {
    if (code >= 0 && code <= 3) return isDay ? "Sunny" : "Clear";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 85 && code <= 86) return "Snowy";
    if (code >= 95 && code <= 96) return "Thunderstorm";
    if (code >= 96 && code <= 99) return "Thunderstorm";
    return "Cloudy";
  };

  const WeatherIcon = getWeatherIcon(weatherCondition);

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-8 animate-pulse">
        <div className="flex items-start justify-between mb-8">
          <div className="space-y-4">
            <div className="h-8 bg-white/20 rounded w-32"></div>
            <div className="h-12 bg-white/20 rounded w-48"></div>
            <div className="h-6 bg-white/20 rounded w-64"></div>
          </div>
          <div className="w-20 h-20 bg-white/20 rounded-full"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 bg-white/10 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data?.currentWeather) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <h3 className="text-xl font-semibold mb-4 text-white">Weather data not available</h3>
        <button
          onClick={onRefresh}
          className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { currentWeather } = data;

  return (
    <div className="glass-panel rounded-2xl p-8">
      <div className="flex items-start justify-between mb-8">
        <div className="flex-1">
          <h2 className="text-2xl font-semibold text-white mb-2">Current Weather</h2>
          <div className="flex items-center gap-2 text-white/70">
            <Clock className="w-4 h-4" />
            <span>{formatTime(currentWeather.time)}</span>
            <span className="text-white/40">•</span>
            <Sun className="w-4 h-4" />
            <span>{currentWeather.isDay ? "Day" : "Night"}</span>
          </div>
        </div>

        <button
          onClick={onRefresh}
          className="p-3 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all"
          aria-label="Refresh weather data"
        >
          <ArrowUpRight className="w-5 h-5 text-white" />
        </button>
      </div>

      <div className="flex items-center justify-between mb-8">
        <div className="text-center">
          <div className="relative w-24 h-24 mb-4">
            <WeatherIcon className="w-24 h-24 text-yellow-400" strokeWidth={1.5} />
          </div>
          <p className="text-sm text-white/60 capitalize">{weatherCondition.toLowerCase()}</p>
        </div>

        <div className="text-center">
          <div className="text-6xl font-light text-white mb-2">
            {formatTemperature(currentWeather.temperature)}
          </div>
          <p className="text-white/60">Feels like {formatTemperature(currentWeather.temperature + 2)}</p>
        </div>

        <div className="text-center">
          <div className="text-lg font-semibold text-white mb-2">
            {data.timezone?.split("/")[1] || "Unknown"}
          </div>
          <div className="text-sm text-white/60">
            {data.elevation ? `${data.elevation}m elevation` : "Sea level"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Wind className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-white/70">Wind</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatWindSpeed(currentWeather.windSpeed)}</p>
          <p className="text-xs text-white/60">Direction: {currentWeather.windDirection}°</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Droplets className="w-5 h-5 text-cyan-400" />
            <span className="text-sm text-white/70">Humidity</span>
          </div>
          <p className="text-lg font-semibold text-white">{currentWeather.humidity}%</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Gauge className="w-5 h-5 text-green-400" />
            <span className="text-sm text-white/70">Pressure</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatPressure(currentWeather.pressure)} hPa</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Eye className="w-5 h-5 text-purple-400" />
            <span className="text-sm text-white/70">Visibility</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatVisibility(currentWeather.visibility)}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <UvIcon className="w-5 h-5 text-orange-400" />
            <span className="text-sm text-white/70">UV Index</span>
          </div>
          <p className="text-lg font-semibold text-white">{currentWeather.uvIndex}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Cloud className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-white/70">Cloud Cover</span>
          </div>
          <p className="text-lg font-semibold text-white">{currentWeather.cloudCover}%</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Thermometer className="w-5 h-5 text-red-400" />
            <span className="text-sm text-white/70">Dew Point</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatTemperature(currentWeather.dewPoint)}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <CloudRain className="w-5 h-5 text-blue-300" />
            <span className="text-sm text-white/70">Precipitation</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatTemperature(currentWeather.precipitation)}</p>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
        <div className="flex items-center gap-3 mb-2">
          <Sunrise className="w-5 h-5 text-yellow-400" />
          <Sunset className="w-5 h-5 text-orange-400" />
          <span className="text-sm text-white/70">Sun Times</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white">Sunrise: {data.currentWeather.isDay ? "06:00" : "N/A"}</span>
          <span className="text-white">Sunset: {data.currentWeather.isDay ? "18:00" : "N/A"}</span>
        </div>
      </div>
    </div>
  );
}

export default CurrentWeather;