"use client";

import React from "react";
import { useWeather } from "@/context/WeatherContext";
import { getCondition } from "@/utils/weatherCodes";
import WeatherBackground from "./WeatherBackground";
import Header from "./Header";

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const { weatherData } = useWeather();

  // Resolve condition theme from loaded weather or fall back to default
  const condition = weatherData
    ? getCondition(weatherData.current.weatherCode, weatherData.current.isDay)
    : null;

  const activeTheme = condition?.theme || "cloudy";
  const isDay = weatherData ? weatherData.current.isDay : true;

  return (
    <div className="relative min-h-screen flex flex-col z-0">
      {/* Background visual engine */}
      <WeatherBackground theme={activeTheme} isDay={isDay} />

      {/* Shared Nav Header */}
      <Header />

      {/* Main viewport */}
      <main className="mx-auto max-w-7xl w-full px-4 py-6 sm:px-6 lg:px-8 flex-1 flex flex-col justify-start">
        {children}
      </main>
    </div>
  );
}
