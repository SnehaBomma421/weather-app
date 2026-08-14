"use client";

import { useState } from "react";
import { Sun, Cloud, CloudSun, CloudRain, CloudSnow, CloudLightning, Drop, Thermometer, Loader2 } from "lucide-react";
import type { DailyForecast, HourlyForecast } from "../types/weather";
import { formatTemperature } from "../lib/formatters";

interface DailyForecastProps {
  daily: DailyForecast | null;
  isLoading: boolean;
}

const WeatherIcon = ({ code }: { code: number }) => {
  if (code >= 0 && code <= 3) return <Sun className="w-6 h-6 text-yellow-400" />;
  if (code >= 45 && code <= 48) return <CloudSun className="w-6 h-6 text-gray-300" />;
  if (code >= 51 && code <= 67) return <CloudRain className="w-6 h-6 text-blue-400" />;
  if (code >= 71 && code <= 77) return <CloudSnow className="w-6 h-6 text-white" />;
  if (code >= 80 && code <= 82) return <CloudRain className="w-6 h-6 text-blue-400" />;
  if (code >= 85 && code <= 86) return <CloudSnow className="w-6 h-6 text-white" />;
  if (code >= 95 && code <= 99) return <CloudLightning className="w-6 h-6 text-yellow-400" />;
  return <Cloud className="w-6 h-6 text-gray-400" />;
};

export function DailyForecast({ daily, isLoading }: DailyForecastProps) {
  if (isLoading || !daily) {
    return (
      <div className="glass-panel rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-white/20 rounded w-32 mb-4"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-20 bg-white/10 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white mb-4">7-Day Forecast</h2>
      <div className="space-y-4">
        {daily?.time.map((day, index) => (
          <div
            key={day}
            className="flex items-center justify-between py-3 border-b border-white/10 last:border-0"
          >
            <div className="flex items-center gap-4 w-[120px]">
              <span className="text-white/80 text-sm">
                {new Date(day).toLocaleDateString("en-US", { weekday: "short" })}
              </span>
            </div>

            <div className="flex items-center justify-center w-12 h-12">
              <WeatherIcon code={daily.weatherCode[index]} />
            </div>

            <div className="flex items-center gap-4 w-[120px]">
              <span className="text-sm text-white/60">
                {daily.precipitationProbabilityMax[index]}%
              </span>
              <span className="text-xs text-white/50">
                {daily.precipitationSum[index]}mm
              </span>
            </div>

            <div className="flex items-center justify-end gap-4 w-[120px]">
              <span className="text-right">
                <span className="text-lg font-semibold text-white">
                  {formatTemperature(daily.temperatureMax[index])}
                </span>
                <span className="text-sm text-white/50">
                  {formatTemperature(daily.temperatureMin[index])}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Weather Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
        <div className="text-center">
          <span className="text-xs text-white/60 block mb-1">Avg High</span>
          <span className="text-lg font-semibold text-white">
            {formatTemperature(
              daily.temperatureMax.reduce((a, b) => a + b, 0) / daily.temperatureMax.length
            )}
          </span>
        </div>
        <div className="text-center">
          <span className="text-xs text-white/60 block mb-1">Avg Low</span>
          <span className="text-lg font-semibold text-white">
            {formatTemperature(
              daily.temperatureMin.reduce((a, b) => a + b, 0) / daily.temperatureMin.length
            )}
          </span>
        </div>
        <div className="text-center">
          <span className="text-xs text-white/60 block mb-1">Total Precip</span>
          <span className="text-lg font-semibold text-white">
            {daily.precipitationSum.reduce((a, b) => a + b, 0).toFixed(1)}mm
          </span>
        </div>
        <div className="text-center">
          <span className="text-xs text-white/60 block mb-1">Avg Humidity</span>
          <span className="text-lg font-semibold text-white">
            {Math.round(
              daily.humidityMax.reduce((a, b) => a + b, 0) / daily.humidityMax.length
            )}
            %
          </span>
        </div>
      </div>
    </div>
  );
}

export default DailyForecast;
