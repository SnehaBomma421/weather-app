"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { fetchWeatherData, WeatherData } from "@/utils/api";
import { useSettings } from "./SettingsContext";

interface WeatherContextType {
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  refreshWeather: () => Promise<void>;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const { activeLocation } = useSettings();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async () => {
    if (!activeLocation) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(activeLocation.latitude, activeLocation.longitude);
      setWeatherData(data);
    } catch (err) {
      console.error("Error loading weather data:", err);
      setError("Failed to retrieve weather details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Re-fetch when active location updates
  useEffect(() => {
    loadWeather();
    
    // Auto-refresh weather every 5 minutes
    const interval = setInterval(loadWeather, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [activeLocation.latitude, activeLocation.longitude]);

  return (
    <WeatherContext.Provider
      value={{
        weatherData,
        isLoading,
        error,
        refreshWeather: loadWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
}
