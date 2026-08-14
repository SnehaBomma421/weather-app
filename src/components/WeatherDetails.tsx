"use client";

import React from "react";
import { WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { 
  formatTemp, 
  formatWind, 
  formatPrecip, 
  formatVisibility, 
  getWindDirection, 
  formatLocalTime 
} from "@/utils/conversions";
import { 
  Wind, 
  Droplets, 
  Gauge, 
  Eye, 
  Sun, 
  Cloud, 
  Sunrise, 
  Sunset, 
  Thermometer, 
  Compass, 
  CloudRain 
} from "lucide-react";
import GlassCard from "./GlassCard";

interface WeatherDetailsProps {
  data: WeatherData;
}

export default function WeatherDetails({ data }: WeatherDetailsProps) {
  const { tempUnit, windUnit, precipUnit } = useSettings();
  const current = data.current;
  const dailyToday = data.daily[0];

  // Retrieve current hour index for hourly items (visibility, dew point, uv, pressure)
  const currentIsoString = data.current.time;
  const currentHourDate = new Date(currentIsoString);
  currentHourDate.setMinutes(0, 0, 0);

  const currentHourItem = data.hourly.find((item) => {
    const itemDate = new Date(item.time);
    return itemDate.getTime() === currentHourDate.getTime();
  }) || data.hourly[0];

  const visibilityVal = currentHourItem?.visibility ?? 10000;
  const dewPointVal = currentHourItem?.dewPoint ?? current.temp;
  const uvVal = currentHourItem?.uv ?? 0;

  // UV index classification text
  const getUvText = (uv: number) => {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
  };

  const detailsList = [
    {
      title: "Wind",
      icon: Wind,
      value: formatWind(current.windSpeed, windUnit),
      subtext: `Gusts: ${formatWind(current.windGusts, windUnit)}`,
      customElement: (
        <div className="flex items-center space-x-2 mt-2">
          {/* SVG Compass Dial */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/5 border border-white/10">
            <Compass className="h-6 w-6 text-slate-300 transition-transform duration-500" style={{ transform: `rotate(${current.windDir}deg)` }} />
            <div className="absolute top-1 text-[8px] font-bold text-rose-400">N</div>
          </div>
          <span className="text-xs font-semibold text-slate-350">{getWindDirection(current.windDir)} ({current.windDir}°)</span>
        </div>
      ),
    },
    {
      title: "Humidity",
      icon: Droplets,
      value: `${current.humidity}%`,
      subtext: `The dew point is ${formatTemp(dewPointVal, tempUnit)} right now.`,
    },
    {
      title: "UV Index",
      icon: Sun,
      value: `${uvVal.toFixed(1)}`,
      subtext: `${getUvText(uvVal)} risk of UV exposure.`,
      customElement: (
        <div className="relative mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div 
            className="absolute h-full bg-gradient-to-r from-green-400 via-yellow-400 via-orange-400 to-purple-600 rounded-full"
            style={{ width: `${Math.min((uvVal / 12) * 100, 100)}%` }}
          />
        </div>
      )
    },
    {
      title: "Precipitation",
      icon: CloudRain,
      value: formatPrecip(current.precipitation, precipUnit),
      subtext: current.precipitation > 0 ? "Rain falling recently." : "No rain/snow recently.",
    },
    {
      title: "Pressure",
      icon: Gauge,
      value: `${Math.round(current.pressure)} hPa`,
      subtext: current.pressure > 1013 ? "High pressure system." : "Low pressure system.",
    },
    {
      title: "Visibility",
      icon: Eye,
      value: formatVisibility(visibilityVal, windUnit === "mph"),
      subtext: visibilityVal > 8000 ? "Clear vision path." : "Reduced visibility atmospheric cover.",
    },
    {
      title: "Cloud Cover",
      icon: Cloud,
      value: `${current.cloudCover}%`,
      subtext: current.cloudCover > 50 ? "Mostly cloudy skies." : "Clear sky profiles.",
    },
    {
      title: "Dew Point",
      icon: Thermometer,
      value: formatTemp(dewPointVal, tempUnit),
      subtext: `Moisture point is at ${formatTemp(dewPointVal, tempUnit)}.`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Sunrise / Sunset Card (Double Width on Large Screens) */}
      <GlassCard className="col-span-2 flex flex-col justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Sunrise className="h-4 w-4" /> Sunrise & Sunset
        </h4>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Sunrise className="h-9 w-9 text-amber-350" />
            <div>
              <p className="text-xs text-slate-400">Sunrise</p>
              <p className="text-lg font-bold text-white tabular-nums">
                {dailyToday ? formatLocalTime(dailyToday.sunrise, data.timezone) : "-"}
              </p>
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex items-center space-x-3 text-right">
            <div>
              <p className="text-xs text-slate-400">Sunset</p>
              <p className="text-lg font-bold text-white tabular-nums">
                {dailyToday ? formatLocalTime(dailyToday.sunset, data.timezone) : "-"}
              </p>
            </div>
            <Sunset className="h-9 w-9 text-indigo-350" />
          </div>
        </div>
        {/* Subtle decorative Sun transit arc */}
        <div className="relative mt-4 h-6 w-full overflow-hidden border-b border-white/10">
          <svg className="absolute bottom-0 w-full h-12 text-slate-500/20" viewBox="0 0 100 50" preserveAspectRatio="none">
            <path d="M 0 50 Q 50 10 100 50" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
          </svg>
          <div className="absolute left-[45%] bottom-5 h-2 w-2 rounded-full bg-amber-400 ring-4 ring-amber-400/25 animate-pulse" />
        </div>
      </GlassCard>

      {/* Grid items */}
      {detailsList.map((detail) => {
        const Icon = detail.icon;
        return (
          <GlassCard key={detail.title} className="flex flex-col justify-between" animateHover>
            <div className="flex items-center justify-between pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Icon className="h-4 w-4 text-slate-400" />
                {detail.title}
              </h4>
            </div>
            <div>
              <p className="text-xl font-bold tracking-tight text-white tabular-nums">
                {detail.value}
              </p>
              {detail.customElement && detail.customElement}
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                {detail.subtext}
              </p>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
