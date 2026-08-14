"use client";

import React from "react";
import WeatherMap from "@/components/WeatherMap";
import { useSettings } from "@/context/SettingsContext";
import { Map } from "lucide-react";

export default function MapPage() {
  const { activeLocation } = useSettings();

  const locationLabel = activeLocation
    ? [activeLocation.name, activeLocation.country].filter(Boolean).join(", ")
    : "London, United Kingdom";

  return (
    <div className="space-y-6 w-full text-white">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
          <Map className="h-7 w-7 text-blue-400" />
          <span>Interactive Weather Mapping</span>
        </h2>
        <p className="text-sm text-slate-400 font-semibold mt-1">
          Currently tracking: <span className="text-blue-300">{locationLabel}</span>
        </p>
      </div>

      {/* Main Map Viewer */}
      <WeatherMap />
    </div>
  );
}
