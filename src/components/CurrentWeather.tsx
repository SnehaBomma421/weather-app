"use client";

import React, { useEffect, useState } from "react";
import { WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { formatTemp, formatLocalDate, formatLocalTime } from "@/utils/conversions";
import { getCondition } from "@/utils/weatherCodes";
import { Thermometer, ArrowUp, ArrowDown } from "lucide-react";
import { motion } from "framer-motion";

interface CurrentWeatherProps {
  data: WeatherData;
  locationLabel: string;
}

export default function CurrentWeather({ data, locationLabel }: CurrentWeatherProps) {
  const { tempUnit } = useSettings();
  const [localTime, setLocalTime] = useState("");

  const current = data.current;
  const condition = getCondition(current.weatherCode, current.isDay);
  const Icon = current.isDay ? condition.icon : condition.nightIcon;

  // Get high/low from daily forecast for today (first index)
  const todayForecast = data.daily[0] || { tempMax: current.temp, tempMin: current.temp };

  // Update clock every second or minute for local city time
  useEffect(() => {
    const updateTime = () => {
      setLocalTime(formatLocalTime(new Date(), data.timezone, { hour: "numeric", minute: "2-digit", second: "2-digit" }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [data.timezone]);

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between py-6 px-2 text-white">
      {/* Left side: Location details, time, current temp */}
      <div className="flex-1 space-y-2">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            {locationLabel}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-350">
            <span>{formatLocalDate(current.time, data.timezone)}</span>
            <span className="hidden sm:inline">•</span>
            <span className="tabular-nums font-semibold tracking-wide text-blue-300">Local Time: {localTime}</span>
          </div>
        </div>

        <div className="flex items-baseline space-x-4 pt-4">
          <motion.span 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-6xl font-black tracking-tighter sm:text-7xl lg:text-8xl tabular-nums bg-gradient-to-b from-white to-slate-200 bg-clip-text text-transparent"
          >
            {formatTemp(current.temp, tempUnit)}
          </motion.span>
          <div className="flex flex-col space-y-1 text-sm">
            <div className="flex items-center text-rose-350 space-x-1 font-semibold">
              <ArrowUp className="h-4 w-4" />
              <span>H: {formatTemp(todayForecast.tempMax, tempUnit)}</span>
            </div>
            <div className="flex items-center text-blue-350 space-x-1 font-semibold">
              <ArrowDown className="h-4 w-4" />
              <span>L: {formatTemp(todayForecast.tempMin, tempUnit)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Icon & Condition Text */}
      <div className="mt-6 flex items-center md:mt-0 md:flex-col md:items-end md:space-y-2">
        <div className="relative mr-4 flex h-24 w-24 items-center justify-center md:mr-0 md:h-32 md:w-32">
          {/* Subtle backdrop pulse glow */}
          <div className="absolute inset-0 rounded-full bg-white/5 blur-xl animate-pulse" />
          <Icon className="h-20 w-20 text-white drop-shadow-[0_8px_16px_rgba(255,255,255,0.15)] md:h-28 md:w-28 animate-pulse-slow" />
        </div>
        <div className="text-left md:text-right">
          <h2 className="text-2xl font-bold tracking-wide sm:text-3xl">
            {condition.label}
          </h2>
          <div className="mt-1 flex items-center text-sm font-medium text-slate-350 space-x-1.5 justify-start md:justify-end">
            <Thermometer className="h-4.5 w-4.5 text-slate-400" />
            <span>Feels like: </span>
            <span className="font-bold text-white tabular-nums">
              {formatTemp(current.apparentTemp, tempUnit)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
