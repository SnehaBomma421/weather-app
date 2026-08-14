"use client";

import React from "react";
import { useSettings } from "@/context/SettingsContext";
import GlassCard from "@/components/GlassCard";
import { 
  Settings, 
  Thermometer, 
  Wind, 
  CloudRain, 
  Trash2, 
  Star, 
  MapPin,
  ExternalLink
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const { 
    tempUnit, setTempUnit,
    windUnit, setWindUnit,
    precipUnit, setPrecipUnit,
    favorites, removeFavorite,
    activeLocation
  } = useSettings();

  return (
    <div className="space-y-6 w-full text-white">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
          <Settings className="h-7 w-7 text-indigo-400" />
          <span>Application Settings</span>
        </h2>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Customize weather units and manage favorite profiles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left columns: Units Selector */}
        <div className="md:col-span-2 space-y-6">
          <GlassCard className="space-y-6">
            <h3 className="text-lg font-bold text-slate-100 border-b border-white/5 pb-3">
              Measurement Units
            </h3>

            {/* Temperature Unit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Thermometer className="h-5 w-5 text-orange-400" />
                  <span className="font-semibold text-white">Temperature</span>
                </div>
                <p className="text-xs text-slate-400">Choose between Celsius and Fahrenheit scales.</p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-950/40 p-1 border border-white/5">
                <button
                  onClick={() => setTempUnit("C")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    tempUnit === "C"
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Celsius (°C)
                </button>
                <button
                  onClick={() => setTempUnit("F")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    tempUnit === "F"
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Fahrenheit (°F)
                </button>
              </div>
            </div>

            {/* Wind Unit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/5">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Wind className="h-5 w-5 text-blue-400" />
                  <span className="font-semibold text-white">Wind Speed</span>
                </div>
                <p className="text-xs text-slate-400">Select preferred wind velocity calculations.</p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-950/40 p-1 border border-white/5">
                {(["km/h", "mph", "m/s"] as const).map((unit) => (
                  <button
                    key={unit}
                    onClick={() => setWindUnit(unit)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      windUnit === unit
                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            {/* Precipitation Unit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/5">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <CloudRain className="h-5 w-5 text-cyan-400" />
                  <span className="font-semibold text-white">Precipitation</span>
                </div>
                <p className="text-xs text-slate-400">Measure rain/snow sum amounts in millimeters or inches.</p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-950/40 p-1 border border-white/5">
                <button
                  onClick={() => setPrecipUnit("mm")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    precipUnit === "mm"
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Millimeters (mm)
                </button>
                <button
                  onClick={() => setPrecipUnit("in")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                    precipUnit === "in"
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Inches (in)
                </button>
              </div>
            </div>
          </GlassCard>

          {/* Active location stats card */}
          <GlassCard className="space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-white/5 pb-3">
              <MapPin className="h-5 w-5 text-teal-400" />
              <span>Current Session Target</span>
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base font-bold text-white">{activeLocation.name}</p>
                <p className="text-xs text-slate-450 mt-0.5">
                  {[activeLocation.admin1, activeLocation.country].filter(Boolean).join(", ")}
                </p>
                <p className="text-[10px] text-slate-400 mt-2 font-mono">
                  Coordinates: {activeLocation.latitude.toFixed(4)}, {activeLocation.longitude.toFixed(4)}
                </p>
              </div>
              <Link href="/" className="flex items-center space-x-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-200 border border-white/5 hover:text-white transition">
                <span>View Live</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </GlassCard>
        </div>

        {/* Right column: Manage Favorites list */}
        <div className="md:col-span-1">
          <GlassCard className="space-y-4">
            <h3 className="text-lg font-bold text-slate-100 border-b border-white/5 pb-3 flex items-center gap-1.5">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              <span>Favorites Manager</span>
            </h3>

            {favorites.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No locations favorited yet. Add locations on the Dashboard search bar.
              </p>
            ) : (
              <div className="flex flex-col space-y-3">
                {favorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 transition hover:bg-white/10"
                  >
                    <div className="pr-3 truncate">
                      <p className="text-sm font-bold text-white truncate">{fav.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {[fav.admin1, fav.country].filter(Boolean).join(", ")}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFavorite(fav.id)}
                      title="Delete Favorite"
                      className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/15 hover:bg-rose-500/20 hover:text-rose-350 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
