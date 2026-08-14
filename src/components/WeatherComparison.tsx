"use client";

import React, { useEffect, useState } from "react";
import { fetchHistoricalData, HistoricalDailyItem, WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { formatTemp, convertTemp } from "@/utils/conversions";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  Legend
} from "recharts";
import { CalendarDays, Loader2 } from "lucide-react";
import GlassCard from "./GlassCard";

interface WeatherComparisonProps {
  data: WeatherData;
}

interface YearComparisonItem {
  year: string;
  tempMax: number;
  tempMin: number;
}

export default function WeatherComparison({ data }: WeatherComparisonProps) {
  const { tempUnit } = useSettings();
  const [comparisonList, setComparisonList] = useState<YearComparisonItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const currentIsoString = data.current.time; // e.g. "2026-08-13T20:00"
  
 useEffect(() => {
  let cancelled = false;

  const fetchFiveYearComparison = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const currentDate = new Date(currentIsoString);
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const day = String(currentDate.getDate()).padStart(2, "0");
      const currentYear = currentDate.getFullYear();

      const validResults: YearComparisonItem[] = [];

      // Fetch one year at a time to avoid API 429 errors
      for (let index = 0; index < 5; index++) {
        if (cancelled) return;

        const targetYear = currentYear - (index + 1);
        const dateStr = `${targetYear}-${month}-${day}`;

        try {
          const result = await fetchHistoricalData(
            data.latitude,
            data.longitude,
            dateStr,
            dateStr
          );

          if (result && result.length > 0) {
            validResults.push({
              year: String(targetYear),
              tempMax: convertTemp(result[0].tempMax, tempUnit),
              tempMin: convertTemp(result[0].tempMin, tempUnit),
            });
          }
        } catch (e) {
          console.error(
            `Failed to fetch comparison for ${dateStr}`,
            e
          );
        }

        // Small gap between requests
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      if (!cancelled) {
        setComparisonList(validResults.reverse());
      }
    } catch (err) {
      console.error(err);

      if (!cancelled) {
        setError("Unable to compile historical comparison logs.");
      }
    } finally {
      if (!cancelled) {
        setIsLoading(false);
      }
    }
  };

  fetchFiveYearComparison();

  return () => {
    cancelled = true;
  };
}, [data.latitude, data.longitude, currentIsoString, tempUnit]);

  // Combine today's forecast with the list for comparison chart
  const todayForecast = data.daily[0];
  const chartData = [
    ...comparisonList,
    ...(todayForecast 
      ? [{
          year: "Today (Forecast)",
          tempMax: parseFloat(convertTemp(todayForecast.tempMax, tempUnit).toFixed(1)),
          tempMin: parseFloat(convertTemp(todayForecast.tempMin, tempUnit).toFixed(1)),
        }]
      : [])
  ];

  if (!isMounted) {
    return (
      <GlassCard className="h-[340px] flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-500 border-t-white" />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="h-[345px] flex flex-col relative justify-center">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30 backdrop-blur-sm rounded-3xl">
          <div className="flex flex-col items-center space-y-2">
            <Loader2 className="h-7 w-7 animate-spin text-amber-400" />
            <p className="text-sm font-semibold text-slate-350">Comparing climate archives...</p>
          </div>
        </div>
      )}

      {error && (
        <p className="text-center text-rose-450 text-xs font-semibold p-4">{error}</p>
      )}

      {!isLoading && !error && comparisonList.length === 0 && (
        <p className="text-center text-slate-400 text-xs font-medium">No comparison metrics loaded.</p>
      )}

      {!isLoading && !error && comparisonList.length > 0 && (
        <div className="flex-1 w-full text-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-amber-400" />
              <span>Same-Day Historical Compare</span>
              <span className="text-xs font-normal text-slate-400">
                Last 5 Years vs Today
              </span>
            </h3>
          </div>

          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.3)" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const isToday = payload[0].payload.year.includes("Today");
                      return (
                        <div className="rounded-xl border border-white/10 bg-slate-950/85 p-3 shadow-xl backdrop-blur-md">
                          <p className="text-xs font-bold text-slate-400 border-b border-white/5 pb-1">
                            Year: {payload[0].payload.year}
                          </p>
                          <div className="mt-2 space-y-1 text-xs font-semibold">
                            <p className="text-rose-400">
                              High: {payload[0].value}°{tempUnit}
                            </p>
                            <p className="text-blue-300">
                              Low: {payload[1].value}°{tempUnit}
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ paddingBottom: 10 }}
                />
                <Bar name="High Temp" dataKey="tempMax" fill="#f87171" radius={[4, 4, 0, 0]} />
                <Bar name="Low Temp" dataKey="tempMin" fill="#60a5fa" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
