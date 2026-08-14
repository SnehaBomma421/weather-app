"use client";

import React, { useState, useEffect } from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from "recharts";
import { HourlyForecastItem } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { convertTemp } from "@/utils/conversions";
import GlassCard from "./GlassCard";

interface TemperatureChartProps {
  hourlyData: HourlyForecastItem[];
  timezone: string;
}

export default function TemperatureChart({ hourlyData, timezone }: TemperatureChartProps) {
  const { tempUnit } = useSettings();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Use next 24 hours of data
  const data24h = hourlyData.slice(0, 24).map((item) => {
    const rawTemp = item.temp;
    const displayTemp = convertTemp(rawTemp, tempUnit);
    
    // Parse time
    const date = new Date(item.time);
    const hourLabel = date.toLocaleString("en-US", { 
      hour: "numeric", 
      hour12: true, 
      timeZone: timezone 
    });

    return {
      time: hourLabel,
      temp: parseFloat(displayTemp.toFixed(1)),
      feelsLike: parseFloat(convertTemp(item.apparentTemp, tempUnit).toFixed(1)),
    };
  });

  if (!isMounted) {
    return (
      <GlassCard className="h-[340px] flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-500 border-t-white" />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="flex flex-col h-[340px]">
      <h3 className="text-lg font-bold tracking-wide text-slate-100 pb-4">
        Temperature Trend (24h)
      </h3>

      <div className="flex-1 w-full text-xs">
        <ResponsiveContainer width="100%" height="95%">
          <AreaChart data={data24h} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="tempColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="rgba(249, 115, 22, 0.4)" />
                <stop offset="95%" stopColor="rgba(249, 115, 22, 0)" />
              </linearGradient>
              <linearGradient id="feelsColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="rgba(59, 130, 246, 0.2)" />
                <stop offset="95%" stopColor="rgba(59, 130, 246, 0)" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="rgba(255,255,255,0.3)" 
              tickLine={false} 
              axisLine={false} 
              dy={10} 
            />
            <YAxis 
              stroke="rgba(255,255,255,0.3)" 
              tickLine={false} 
              axisLine={false} 
              domain={["auto", "auto"]} 
              dx={5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3 shadow-xl backdrop-blur-md">
                      <p className="text-xs font-semibold text-slate-350">{payload[0].payload.time}</p>
                      <p className="text-sm font-bold text-orange-400 mt-1">
                        Temp: {payload[0].value}°{tempUnit}
                      </p>
                      <p className="text-xs font-semibold text-blue-400">
                        Feels like: {payload[1]?.value}°{tempUnit}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area 
              type="monotone" 
              dataKey="temp" 
              stroke="#f97316" 
              strokeWidth={2} 
              fillOpacity={1} 
              fill="url(#tempColor)" 
            />
            <Area 
              type="monotone" 
              dataKey="feelsLike" 
              stroke="#3b82f6" 
              strokeWidth={1} 
              strokeDasharray="4 4"
              fillOpacity={1} 
              fill="url(#feelsColor)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
