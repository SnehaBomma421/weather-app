"use client";

import React from "react";
import { useWeather } from "@/context/WeatherContext";
import { useSettings } from "@/context/SettingsContext";
import LocationSearch from "@/components/LocationSearch";
import FavoriteLocations from "@/components/FavoriteLocations";
import CurrentWeather from "@/components/CurrentWeather";
import HourlyForecast from "@/components/HourlyForecast";
import DailyForecast from "@/components/DailyForecast";
import WeatherDetails from "@/components/WeatherDetails";
import GlassCard from "@/components/GlassCard";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function Dashboard() {
  const { weatherData, isLoading, error, refreshWeather } = useWeather();
  const { activeLocation } = useSettings();

  const locationLabel = activeLocation
    ? [activeLocation.name, activeLocation.country].filter(Boolean).join(", ")
    : "London, United Kingdom";

  return (
    <div className="space-y-6 w-full">
      {/* Top Search bar row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <LocationSearch />
        <div className="text-xs text-slate-450 font-semibold text-left sm:text-right">
          <span>Lat: {activeLocation.latitude.toFixed(4)}</span>
          <span className="mx-2">•</span>
          <span>Lon: {activeLocation.longitude.toFixed(4)}</span>
        </div>
      </div>

      {/* Favorites list */}
      <FavoriteLocations />

      {/* Error state */}
      {error && (
        <GlassCard className="border-rose-500/20 bg-rose-500/5 text-center py-10 space-y-4">
          <div className="flex flex-col items-center space-y-2 text-rose-450">
            <AlertCircle className="h-10 w-10" />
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
      )}

      {/* Loading Skeletons */}
      {isLoading && !weatherData && (
        <div className="space-y-6 animate-pulse">
          {/* Current Weather Skeleton */}
          <div className="flex flex-col md:flex-row md:items-center justify-between py-6 px-2 h-44 rounded-3xl bg-white/5 border border-white/10" />

          {/* Hourly Forecast Skeleton */}
          <div className="h-40 rounded-3xl bg-white/5 border border-white/10" />

          {/* Details Grid Skeleton */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1 h-[600px] rounded-3xl bg-white/5 border border-white/10" />
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-2 gap-4 h-[300px]" />
              <div className="h-[260px] rounded-3xl bg-white/5 border border-white/10" />
            </div>
          </div>
        </div>
      )}

      {/* Actual Data Dashboard */}
      {!error && weatherData && (
        <div className="space-y-6">
          {/* Primary Temperature card details */}
          <CurrentWeather data={weatherData} locationLabel={locationLabel} />

          {/* Hourly sliders */}
          <HourlyForecast data={weatherData} />

          {/* Main layout: left column is 14-day list, right column is stats grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
            <div className="lg:col-span-1">
              <DailyForecast data={weatherData} />
            </div>
            <div className="lg:col-span-2">
              <WeatherDetails data={weatherData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
