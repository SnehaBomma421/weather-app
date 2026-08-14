"use client";

import React from "react";
import { WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { formatTemp, formatLocalTime } from "@/utils/conversions";
import { getCondition } from "@/utils/weatherCodes";
import GlassCard from "./GlassCard";

interface DailyForecastProps {
  data: WeatherData;
}

export default function DailyForecast({ data }: DailyForecastProps) {
  const { tempUnit } = useSettings();
  const daily = data.daily;

  // Find absolute max and min across the entire 14 days to compute relative bars
  const overallMin = Math.min(...daily.map((d) => d.tempMin));
  const overallMax = Math.max(...daily.map((d) => d.tempMax));
  const overallRange = overallMax - overallMin || 1; // avoid division by 0

  return (
    <GlassCard className="flex flex-col h-full">
      <h3 className="text-lg font-bold tracking-wide text-slate-100 pb-4">
        14-Day Forecast
      </h3>

      <div className="flex flex-col space-y-4.5 divide-y divide-white/5 flex-1">
        {daily.map((day, idx) => {
          const isToday = idx === 0;
          
          // Format day name
          let dayName = formatLocalTime(day.date, data.timezone, { weekday: "short" });
          if (isToday) dayName = "Today";

          const cond = getCondition(day.weatherCode, true); // default to day icons for daily summaries
          const Icon = cond.icon;

          // Compute slider bar percentage bounds
          const leftPercent = ((day.tempMin - overallMin) / overallRange) * 100;
          const rightPercent = ((day.tempMax - overallMin) / overallRange) * 100;
          const barWidth = rightPercent - leftPercent;

          return (
            <div
              key={day.date}
              className={`flex items-center justify-between py-2 text-sm ${
                isToday ? "font-semibold text-white" : "text-slate-350"
              }`}
            >
              {/* Day Name */}
              <span className="w-14 font-medium text-left truncate">{dayName}</span>

              {/* Icon & Rain Prob */}
              <div className="flex w-16 items-center space-x-2 justify-center">
                <Icon className="h-5 w-5 text-white drop-shadow-sm" />
                {day.precipProbMax > 0 ? (
                  <span className="text-[10px] font-bold text-blue-300 tabular-nums">
                    {day.precipProbMax}%
                  </span>
                ) : (
                  <span className="text-[10px] text-transparent select-none">-</span>
                )}
              </div>

              {/* Min Temp */}
              <span className="w-10 text-right tabular-nums text-slate-400 font-medium">
                {formatTemp(day.tempMin, tempUnit)}
              </span>

              {/* Temperature Bar Range Visualizer */}
              <div className="relative mx-3 hidden h-2 flex-1 rounded-full bg-white/10 sm:block">
                <div
                  className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-orange-400 shadow-sm"
                  style={{
                    left: `${leftPercent}%`,
                    width: `${barWidth}%`,
                  }}
                />
              </div>

              {/* Max Temp */}
              <span className="w-10 text-right tabular-nums font-semibold text-white">
                {formatTemp(day.tempMax, tempUnit)}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
