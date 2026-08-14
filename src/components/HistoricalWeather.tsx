"use client";

import React, { useState, useEffect } from "react";
import { fetchHistoricalData, HistoricalDailyItem, WeatherData } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { formatTemp, convertTemp, convertPrecip } from "@/utils/conversions";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  Legend
} from "recharts";
import { Calendar, BarChart3, Loader2, ArrowLeftRight } from "lucide-react";
import GlassCard from "./GlassCard";

interface HistoricalWeatherProps {
  data: WeatherData;
}

export default function HistoricalWeather({ data }: HistoricalWeatherProps) {
  const { tempUnit, precipUnit } = useSettings();
  const [rangeType, setRangeType] = useState<"7days" | "30days" | "custom">("7days");
  
  // Historical archive data is typically updated 2-3 days after present day.
  const getDefaultDates = () => {
    const end = new Date();
    end.setDate(end.getDate() - 3); // 3 days ago is safe
    
    const start = new Date(end);
    start.setDate(start.getDate() - 7); // Default 7 days ago
    
    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    };
  };

  const defaults = getDefaultDates();
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [comparePreviousYear, setComparePreviousYear] = useState(false);
  
  const [historyData, setHistoryData] = useState<HistoricalDailyItem[]>([]);
  const [prevYearData, setPrevYearData] = useState<HistoricalDailyItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync custom start/end dates when range presets change
  useEffect(() => {
    const end = new Date();
    end.setDate(end.getDate() - 3);
    const start = new Date(end);

    if (rangeType === "7days") {
      start.setDate(start.getDate() - 7);
      setStartDate(start.toISOString().split("T")[0]);
      setEndDate(end.toISOString().split("T")[0]);
    } else if (rangeType === "30days") {
      start.setDate(start.getDate() - 30);
      setStartDate(start.toISOString().split("T")[0]);
      setEndDate(end.toISOString().split("T")[0]);
    }
  }, [rangeType]);

  // Fetch the data
  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch current range archive data
        const currentRange = await fetchHistoricalData(
          data.latitude,
          data.longitude,
          startDate,
          endDate
        );
        setHistoryData(currentRange);

        // Fetch previous year data if toggle enabled
        if (comparePreviousYear) {
          const startD = new Date(startDate);
          const endD = new Date(endDate);
          
          startD.setFullYear(startD.getFullYear() - 1);
          endD.setFullYear(endD.getFullYear() - 1);

          const prevRange = await fetchHistoricalData(
            data.latitude,
            data.longitude,
            startD.toISOString().split("T")[0],
            endD.toISOString().split("T")[0]
          );
          setPrevYearData(prevRange);
        } else {
          setPrevYearData([]);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to fetch historical archive data. Please adjust your range bounds.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [data.latitude, data.longitude, startDate, endDate, comparePreviousYear]);

  // Merge datasets for visual comparison in Recharts
  const chartData = historyData.map((item, idx) => {
    const displayMax = convertTemp(item.tempMax, tempUnit);
    const displayMin = convertTemp(item.tempMin, tempUnit);

    const result: Record<string, string | number> = {
      date: item.date.slice(5), // MM-DD for cleaner label
      tempMax: parseFloat(displayMax.toFixed(1)),
      tempMin: parseFloat(displayMin.toFixed(1)),
      precip: parseFloat(convertPrecip(item.precipSum, precipUnit).toFixed(2)),
    };

    if (comparePreviousYear && prevYearData[idx]) {
      const prevItem = prevYearData[idx];
      result["prevTempMax"] = parseFloat(convertTemp(prevItem.tempMax, tempUnit).toFixed(1));
      result["prevTempMin"] = parseFloat(convertTemp(prevItem.tempMin, tempUnit).toFixed(1));
    }

    return result;
  });

  return (
    <div className="space-y-6">
      {/* Date Filters Header */}
      <GlassCard className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setRangeType("7days")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              rangeType === "7days"
                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                : "bg-white/5 text-slate-350 border border-white/5 hover:text-white"
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setRangeType("30days")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              rangeType === "30days"
                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                : "bg-white/5 text-slate-350 border border-white/5 hover:text-white"
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setRangeType("custom")}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              rangeType === "custom"
                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                : "bg-white/5 text-slate-350 border border-white/5 hover:text-white"
            }`}
          >
            Custom Range
          </button>
        </div>

        {/* Custom Range Date Pickers */}
        {rangeType === "custom" && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400 font-semibold">Start:</span>
              <input
                type="date"
                value={startDate}
                max={defaults.end}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-1.5 text-xs text-white outline-none focus:border-white/20"
              />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400 font-semibold">End:</span>
              <input
                type="date"
                value={endDate}
                max={defaults.end}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-1.5 text-xs text-white outline-none focus:border-white/20"
              />
            </div>
          </div>
        )}

        {/* Year Comparison Toggle */}
        <button
          onClick={() => setComparePreviousYear(!comparePreviousYear)}
          className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-sm font-medium border transition ${
            comparePreviousYear
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              : "bg-white/5 text-slate-350 border-white/5 hover:text-white"
          }`}
        >
          <ArrowLeftRight className="h-4 w-4" />
          <span>Compare vs Last Year</span>
        </button>
      </GlassCard>

      {/* Main Analysis Chart Container */}
      <GlassCard className="h-[400px] flex flex-col relative justify-center">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/30 backdrop-blur-sm rounded-3xl">
            <div className="flex flex-col items-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
              <p className="text-sm font-semibold text-slate-300">Retrieving climate archives...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="text-center p-6 space-y-3">
            <p className="text-rose-400 text-sm font-medium">{error}</p>
          </div>
        )}

        {!isLoading && !error && historyData.length === 0 && (
          <p className="text-center text-slate-400 text-sm font-medium">No archive entries found for this range.</p>
        )}

        {!isLoading && !error && historyData.length > 0 && (
          <div className="flex-1 w-full text-xs flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-400" />
                <span>Historical Temperature Curves</span>
                <span className="text-xs font-normal text-slate-400">
                  {startDate} to {endDate}
                </span>
              </h3>
            </div>

            <div className="flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-xl border border-white/10 bg-slate-950/85 p-3 shadow-xl backdrop-blur-md">
                            <p className="text-xs font-bold text-slate-400 border-b border-white/5 pb-1">Date: {payload[0].payload.date}</p>
                            <div className="mt-2 space-y-1 text-xs">
                              <p className="font-semibold text-rose-400">
                                Max Temp: {payload[0].value}°{tempUnit}
                              </p>
                              <p className="font-semibold text-blue-300">
                                Min Temp: {payload[1].value}°{tempUnit}
                              </p>
                              {comparePreviousYear && payload[2] && (
                                <>
                                  <p className="font-semibold text-rose-500/80 pt-1 border-t border-white/5 mt-1">
                                    Last Year Max: {payload[2].value}°{tempUnit}
                                  </p>
                                  <p className="font-semibold text-blue-450/80">
                                    Last Year Min: {payload[3].value}°{tempUnit}
                                  </p>
                                </>
                              )}
                              <p className="text-[10px] text-slate-500 font-medium pt-1">
                                Rainfall: {payload[0].payload.precip} {precipUnit}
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
                    wrapperStyle={{ paddingBottom: 15 }} 
                  />
                  <Line
                    name={`Max Temp (${startDate.slice(0,4)})`}
                    type="monotone"
                    dataKey="tempMax"
                    stroke="#f87171"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    name={`Min Temp (${startDate.slice(0,4)})`}
                    type="monotone"
                    dataKey="tempMin"
                    stroke="#60a5fa"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  {comparePreviousYear && (
                    <>
                      <Line
                        name={`Max Temp (Prev Year)`}
                        type="monotone"
                        dataKey="prevTempMax"
                        stroke="#f87171"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                        opacity={0.65}
                        dot={false}
                      />
                      <Line
                        name={`Min Temp (Prev Year)`}
                        type="monotone"
                        dataKey="prevTempMin"
                        stroke="#60a5fa"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                        opacity={0.65}
                        dot={false}
                      />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
