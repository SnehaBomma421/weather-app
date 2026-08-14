"use client";

import React, { useState, useEffect } from "react";
import { 
  BarChart,
  Bar,
  Line,
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  ComposedChart
} from "recharts";
import { HourlyForecastItem } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";
import { convertPrecip } from "@/utils/conversions";
import GlassCard from "./GlassCard";

interface PrecipitationChartProps {
  hourlyData: HourlyForecastItem[];
  timezone: string;
}

export default function PrecipitationChart({ hourlyData, timezone }: PrecipitationChartProps) {
  const { precipUnit } = useSettings();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Slice next 24 hours of data
  const data24h = hourlyData.slice(0, 24).map((item) => {
    const amountConverted = convertPrecip(item.precip, precipUnit);
    
    // Parse time label
    const date = new Date(item.time);
    const hourLabel = date.toLocaleString("en-US", { 
      hour: "numeric", 
      hour12: true, 
      timeZone: timezone 
    });

    return {
      time: hourLabel,
      amount: parseFloat(amountConverted.toFixed(2)),
      probability: item.precipProb,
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
        Rain & Snow Outlook (24h)
      </h3>

      <div className="flex-1 w-full text-xs">
        <ResponsiveContainer width="100%" height="95%">
          <ComposedChart data={data24h} margin={{ top: 5, right: -15, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="rgba(255,255,255,0.3)" 
              tickLine={false} 
              axisLine={false} 
              dy={10} 
            />
            {/* Left Y Axis: Precip Amount */}
            <YAxis 
              yAxisId="left"
              stroke="rgba(255,255,255,0.3)" 
              tickLine={false} 
              axisLine={false} 
              domain={[0, "auto"]} 
              dx={5}
            />
            {/* Right Y Axis: Probability */}
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="rgba(59, 130, 246, 0.4)" 
              tickLine={false} 
              axisLine={false} 
              domain={[0, 100]} 
              dx={-5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3 shadow-xl backdrop-blur-md">
                      <p className="text-xs font-semibold text-slate-350">{payload[0].payload.time}</p>
                      <p className="text-sm font-bold text-blue-400 mt-1">
                        Precip Chance: {payload[1]?.value}%
                      </p>
                      <p className="text-xs font-semibold text-sky-300">
                        Precip Amount: {payload[0].value} {precipUnit}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              yAxisId="left"
              dataKey="amount" 
              fill="#06b6d4" 
              radius={[4, 4, 0, 0]}
              barSize={12}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="probability" 
              stroke="#3b82f6" 
              strokeWidth={2} 
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
