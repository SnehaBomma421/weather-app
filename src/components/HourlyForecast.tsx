"use client";

import React, { useRef } from "react";
import { WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { formatTemp, formatLocalTime } from "@/utils/conversions";
import { getCondition } from "@/utils/weatherCodes";
import { ChevronLeft, ChevronRight } from "lucide-react";
import GlassCard from "./GlassCard";

interface HourlyForecastProps {
  data: WeatherData;
}

export default function HourlyForecast({ data }: HourlyForecastProps) {
  const { tempUnit } = useSettings();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Slice hourly forecast data to get next 24 hours starting from current time
  const currentIsoString = data.current.time;
  const currentHourDate = new Date(currentIsoString);
  currentHourDate.setMinutes(0, 0, 0); // round down to hour

  const startIndex = data.hourly.findIndex((item) => {
    const itemDate = new Date(item.time);
    return itemDate >= currentHourDate;
  });

  const displayHours = data.hourly.slice(
    startIndex >= 0 ? startIndex : 0,
    (startIndex >= 0 ? startIndex : 0) + 24
  );

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -240, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 240, behavior: "smooth" });
    }
  };

  return (
    <GlassCard className="group/hourly relative">
      <div className="flex items-center justify-between pb-4">
        <h3 className="text-lg font-bold tracking-wide text-slate-100 flex items-center gap-2">
          <span>Hourly Forecast</span>
          <span className="text-xs font-normal text-slate-400">Next 24 Hours</span>
        </h3>
        {/* Manual navigation controls */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={scrollLeft}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={scrollRight}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontally scrolling list container */}
      <div
        ref={scrollContainerRef}
        className="custom-scrollbar flex overflow-x-auto pb-2 space-x-4 select-none scroll-smooth"
      >
        {displayHours.map((item, idx) => {
          const itemDate = new Date(item.time);
          const isNow = idx === 0;
          
          const label = isNow
            ? "Now"
            : formatLocalTime(item.time, data.timezone, { hour: "numeric" });
            
          const isDayTime = item.time.includes("T") 
            ? (() => {
                const hr = itemDate.getHours();
                return hr > 6 && hr < 19; // crude indicator, or match sunrise/sunset
              })()
            : true;
            
          const cond = getCondition(item.weatherCode, isDayTime);
          const Icon = isDayTime ? cond.icon : cond.nightIcon;

          return (
            <div
              key={item.time}
              className={`flex min-w-[76px] flex-col items-center rounded-2xl py-3 px-2 border transition ${
                isNow
                  ? "bg-white/10 border-white/15 shadow-inner"
                  : "bg-slate-900/10 border-transparent hover:bg-white/5"
              }`}
            >
              <span className="text-xs font-medium text-slate-350">{label}</span>
              
              <div className="my-2.5 flex h-9 w-9 items-center justify-center">
                <Icon className="h-7 w-7 text-white drop-shadow-[0_4px_6px_rgba(255,255,255,0.08)]" />
              </div>
              
              <span className="text-sm font-semibold tabular-nums text-white">
                {formatTemp(item.temp, tempUnit)}
              </span>

              {/* Rain Probability indicator */}
              {item.precipProb > 0 ? (
                <span className="mt-1 text-[10px] font-bold text-blue-300 tabular-nums">
                  {item.precipProb}%
                </span>
              ) : (
                <span className="mt-1 text-[10px] text-transparent select-none">-</span>
              )}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
