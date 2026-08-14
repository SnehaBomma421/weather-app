"use client";

import React from "react";
import { useWeather } from "@/context/WeatherContext";
import { useSettings } from "@/context/SettingsContext";
import HistoricalWeather from "@/components/HistoricalWeather";
import WeatherComparison from "@/components/WeatherComparison";
import GlassCard from "@/components/GlassCard";
import { History, ShieldAlert, RotateCcw } from "lucide-react";

export default function HistoryPage() {
  const { weatherData, isLoading, error, refreshWeather } = useWeather();
  const { activeLocation } = useSettings();

  const locationLabel = activeLocation
    ? [activeLocation.name, activeLocation.country].filter(Boolean).join(", ")
    : "London, United Kingdom";

  if (error) {
    return (
      <div className="space-y-6">
        <GlassCard className="border-rose-500/20 bg-rose-500/5 text-center py-10 space-y-4">
          <div className="flex flex-col items-center space-y-2 text-rose-455">
            <ShieldAlert className="h-10 w-10" />
            <p className="font-bold text-lg">Unable to Retrieve Climate Data</p>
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
        <div className="h-[80px] bg-white/5 rounded-3xl border border-white/10" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[400px] bg-white/5 rounded-3xl border border-white/10" />
          <div className="lg:col-span-1 h-[400px] bg-white/5 rounded-3xl border border-white/10" />
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  return (
    <div className="space-y-6 w-full text-white">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
          <History className="h-7 w-7 text-amber-400" />
          <span>Climate Archive Analytics</span>
        </h2>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Historical records comparison for <span className="text-blue-300">{locationLabel}</span>
        </p>
      </div>

      {/* Main Analysis Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Historical presets & custom date range picker */}
        <div className="lg:col-span-2">
          <HistoricalWeather data={weatherData} />
        </div>

        {/* Same-day 5-year comparison card */}
        <div className="lg:col-span-1">
          <WeatherComparison data={weatherData} />
        </div>
      </div>
    </div>
  );
}
