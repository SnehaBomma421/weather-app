"use client";

import React from "react";
import dynamic from "next/dynamic";
import GlassCard from "./GlassCard";
import { Map } from "lucide-react";

// Dynamically import the map component with SSR disabled
const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center space-y-3 bg-slate-900/10">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-500 border-t-white" />
      <span className="text-xs font-semibold text-slate-400">Loading interactive satellite maps...</span>
    </div>
  ),
});

export default function WeatherMap() {
  return (
    <GlassCard className="h-[600px] p-0 overflow-hidden flex flex-col">
      {/* Map Header details */}
      <div className="flex items-center space-x-2 border-b border-white/5 bg-slate-950/20 px-6 py-4.5">
        <Map className="h-5 w-5 text-blue-400" />
        <div>
          <h3 className="text-base font-bold text-slate-100 leading-none">Interactive Weather Map</h3>
          <p className="text-[10px] text-slate-400 mt-1 font-semibold">
            Click anywhere on the map to query that location's real-time forecast.
          </p>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <MapInner />
      </div>
    </GlassCard>
  );
}
