"use client";

import React from "react";
import { useWeather } from "@/context/WeatherContext";
import { useSettings } from "@/context/SettingsContext";
import TemperatureChart from "@/components/TemperatureChart";
import PrecipitationChart from "@/components/PrecipitationChart";
import GlassCard from "@/components/GlassCard";
import { getCondition } from "@/utils/weatherCodes";
import { formatLocalDate, formatTemp, formatWind, formatPrecip } from "@/utils/conversions";
import { Calendar, Wind, Sun, CloudRain, ShieldAlert, RotateCcw } from "lucide-react";

export default function ForecastPage() {
  const { weatherData, isLoading, error, refreshWeather } = useWeather();
  const { activeLocation, tempUnit, windUnit, precipUnit } = useSettings();

  const locationLabel = activeLocation
    ? [activeLocation.name, activeLocation.country].filter(Boolean).join(", ")
    : "London, United Kingdom";

  if (error) {
    return (
      <div className="space-y-6">
        <GlassCard className="border-rose-500/20 bg-rose-500/5 text-center py-10 space-y-4">
          <div className="flex flex-col items-center space-y-2 text-rose-455">
            <ShieldAlert className="h-10 w-10" />
            <p className="font-bold text-lg">Unable to Retrieve Forecast</p>
            <p className="text-sm max-w-md text-slate-400">
              There was an issue contacting the meteorological servers. Please check your network connection and retry.
            </p>
          </div>
          <button
            onClick={refreshWeather}
            className="inline-flex items-center space-x-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 transition border border-white/5"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retry Connection</span>
          </button>
        </GlassCard>
      </div>
    );
  }

  if (isLoading && !weatherData) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-white/5 rounded-xl border border-white/5" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-[340px] bg-white/5 rounded-3xl border border-white/10" />
          <div className="h-[340px] bg-white/5 rounded-3xl border border-white/10" />
        </div>
        <div className="h-[400px] bg-white/5 rounded-3xl border border-white/10" />
      </div>
    );
  }

  if (!weatherData) return null;

  return (
    <div className="space-y-6 w-full text-white">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
          Detailed Forecast & Trends
        </h2>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Showing data for <span className="text-blue-300">{locationLabel}</span>
        </p>
      </div>

      {/* Grid of Hourly Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TemperatureChart hourlyData={weatherData.hourly} timezone={weatherData.timezone} />
        <PrecipitationChart hourlyData={weatherData.hourly} timezone={weatherData.timezone} />
      </div>

      {/* Detailed 14-day list showing custom extended stats */}
      <GlassCard className="space-y-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-400" />
          <span>Extended Daily Meteorological Details</span>
        </h3>

        <div className="overflow-x-auto custom-scrollbar select-none">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-450 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold text-center">Condition</th>
                <th className="py-3 px-4 font-semibold text-right">Temp Max / Min</th>
                <th className="py-3 px-4 font-semibold text-right">Rain/Snow Vol</th>
                <th className="py-3 px-4 font-semibold text-right">Max Wind</th>
                <th className="py-3 px-4 font-semibold text-right">Peak UV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-350">
              {weatherData.daily.map((day) => {
                const cond = getCondition(day.weatherCode, true);
                const Icon = cond.icon;
                
                return (
                  <tr key={day.date} className="hover:bg-white/5 transition duration-150">
                    {/* Date */}
                    <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">
                      {formatLocalDate(day.date, weatherData.timezone).replace(/,\s[0-9]{4}/, "")}
                    </td>

                    {/* Condition Summary */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2 justify-center">
                        <Icon className="h-5 w-5 text-white" />
                        <span className="text-xs font-medium text-slate-400">{cond.label}</span>
                      </div>
                    </td>

                    {/* Temp Max/Min */}
                    <td className="py-3 px-4 text-right font-bold text-white tabular-nums">
                      {formatTemp(day.tempMax, tempUnit)} /{" "}
                      <span className="text-slate-450 font-medium">
                        {formatTemp(day.tempMin, tempUnit)}
                      </span>
                    </td>

                    {/* Precipitation Volume */}
                    <td className="py-3 px-4 text-right tabular-nums text-slate-300 font-medium">
                      {day.precipSum > 0 ? (
                        <span className="text-blue-300 font-semibold">
                          {formatPrecip(day.precipSum, precipUnit)} ({day.precipProbMax}%)
                        </span>
                      ) : (
                        <span className="text-slate-500">0.00 {precipUnit}</span>
                      )}
                    </td>

                    {/* Max Wind speed */}
                    <td className="py-3 px-4 text-right tabular-nums text-slate-300">
                      <div className="inline-flex items-center space-x-1 justify-end">
                        <Wind className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatWind(day.windSpeedMax, windUnit)}</span>
                      </div>
                    </td>

                    {/* Max UV Index */}
                    <td className="py-3 px-4 text-right tabular-nums text-slate-300 font-medium">
                      <div className="inline-flex items-center space-x-1 justify-end">
                        <Sun className="h-3.5 w-3.5 text-amber-400" />
                        <span>{day.uvMax.toFixed(1)}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
