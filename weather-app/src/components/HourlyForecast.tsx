"use client";

import { useState } from "react";
import { Sun, Cloud, CloudSun, CloudRain, CloudSnow, CloudLightning, Drop, Thermometer, Loader2 } from "lucide-react";
import type { HourlyForecast } from "../types/weather";
import { formatTemperature, formatWindSpeed, formatPressure, formatVisibility, formatTime, getWeatherCondition } from "../lib/formatters";

interface HourlyForecastProps {
  hourly: HourlyForecast | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function HourlyForecast({ hourly, isLoading, onRefresh }: HourlyForecastProps) {
  const [selectedHour, setSelectedHour] = useState(0);

  useEffect(() => {
    if (hourly) {
      const data = hourly.time;
      const hours = data.map((t, i) => ({
        time: t,
        temp: hourly.temperature[i],
        precip: hourly.precipitation[i],
        wind: hourly.windSpeed[i],
        direction: hourly.windDirection[i],
        isDay: hourly.isDay[i],
      }));
      setSelectedHour(0);
    }
  }, [hourly]);

  if (isLoading || !hourly) {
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

  const selected = hourly.time[selectedHour];

  return (
    <div className="glass-panel rounded-2xl p-6">
      <div className="flex items-start justify-between mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {/* Using a generic icon since specific ones might not exist */}
            <Sun className="w-5 h-5 text-yellow-400" />
            <span className="text-white/70">{selectedHour} AM</span>
          </div>
        </div>

        <button
          onClick={() => setSelectedHour(selectedHour)}
          className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          aria-label="Previous hour"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Wind className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-white/70">Wind</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatWindSpeed(selected.wind)} {selected.direction}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Droplets className="w-5 h-5 text-cyan-400" />
            <span className="text-sm text-white/70">Humidity</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatTemperature(selected.humidity)}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Gauge className="w-5 h-5 text-green-400" />
            <span className="text-sm text-white/70">Pressure</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatPressure(selected.pressure)} hPa</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <CloudRain className="w-5 h-5 text-blue-300" />
            <span className="text-sm text-white/70">Precipitation</span>
          </div>
          <p className="text-lg font-semibold text-white">{formatTemperature(selected.precip)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Sunrise className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-white/70">Sunrise</span>
          </div>
          <p className="text-lg font-semibold text-white">{selected.sunrise}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <Sunset className="w-5 h-5 text-orange-400" />
            <span className="text-sm text-white/70">Sunset</span>
          </div>
          <p className="text-lg font-semibold text-white">{selected.sunset}</p>
        </div>
      </div>
    </div>
  );
}

export default HourlyForecast;