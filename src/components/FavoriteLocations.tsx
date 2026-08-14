"use client";

import React, { useEffect, useState } from "react";
import { useSettings, FavoriteLocation } from "@/context/SettingsContext";
import { formatTemp } from "@/utils/conversions";
import { getCondition } from "@/utils/weatherCodes";
import { Star, ArrowRight, CloudRain } from "lucide-react";
import GlassCard from "./GlassCard";

interface FavoriteWeatherData {
  id: number;
  temp: number;
  weatherCode: number;
  isDay: boolean;
}

export default function FavoriteLocations() {
  const { favorites, activeLocation, setActiveLocation, removeFavorite } = useSettings();
  const { tempUnit } = useSettings();
  const [weatherData, setWeatherData] = useState<Record<number, FavoriteWeatherData>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (favorites.length === 0) return;

    const fetchFavoritesWeather = async () => {
      setIsLoading(true);
      try {
        const latitudes = favorites.map((f) => f.latitude);
        const longitudes = favorites.map((f) => f.longitude);

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitudes.join(
          ","
        )}&longitude=${longitudes.join(",")}&current=temperature_2m,weather_code,is_day&timezone=auto`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch favorites weather");
        
        const data = await res.json();
        const results = Array.isArray(data) ? data : [data];
        
        const weatherMap: Record<number, FavoriteWeatherData> = {};
        favorites.forEach((fav, index) => {
          const result = results[index];
          if (result && result.current) {
            weatherMap[fav.id] = {
              id: fav.id,
              temp: result.current.temperature_2m,
              weatherCode: result.current.weather_code,
              isDay: result.current.is_day === 1,
            };
          }
        });

        setWeatherData(weatherMap);
      } catch (err) {
        console.error("Error fetching favorites weather data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFavoritesWeather();
    // Refresh every 10 minutes
    const interval = setInterval(fetchFavoritesWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [favorites]);

  if (favorites.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 px-1">
        <Star className="h-4.5 w-4.5 text-amber-400 fill-amber-400" />
        Favorite Locations
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((fav) => {
          const w = weatherData[fav.id];
          const isActive = activeLocation.id === fav.id;

          const cond = w ? getCondition(w.weatherCode, w.isDay) : null;
          const Icon = cond ? (w.isDay ? cond.icon : cond.nightIcon) : null;

          return (
            <GlassCard
              key={fav.id}
              onClick={() => setActiveLocation(fav)}
              className={`group relative flex cursor-pointer items-center justify-between border p-4 transition-all duration-300 ${
                isActive
                  ? "border-amber-500/40 bg-amber-500/5 shadow-md shadow-amber-500/2"
                  : "border-white/10 hover:border-white/20 hover:bg-white/5"
              }`}
              animateHover
            >
              {/* Left Details */}
              <div className="space-y-1 pr-4 truncate">
                <h4 className="font-bold text-white text-base truncate">{fav.name}</h4>
                <p className="text-xs text-slate-400 truncate">
                  {[fav.admin1, fav.country].filter(Boolean).join(", ")}
                </p>
              </div>

              {/* Right Weather Info */}
              <div className="flex items-center space-x-3 flex-shrink-0">
                {w && cond && Icon ? (
                  <div className="flex items-center space-x-2">
                    <div className="flex flex-col items-end">
                      <span className="text-lg font-extrabold text-white tabular-nums">
                        {formatTemp(w.temp, tempUnit)}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 leading-none">
                        {cond.label}
                      </span>
                    </div>
                    <Icon className="h-7 w-7 text-white drop-shadow-sm" />
                  </div>
                ) : (
                  <div className="h-6 w-12 animate-pulse rounded bg-white/5" />
                )}
                
                {/* Arrow indicator */}
                <ArrowRight className="h-4 w-4 text-slate-500 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-slate-350" />
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
