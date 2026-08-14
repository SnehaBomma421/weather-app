"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { TempUnit, WindUnit, PrecipUnit } from "@/utils/conversions";
import { GeocodingResult } from "@/utils/api";

export interface FavoriteLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone: string;
}

interface SettingsContextType {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  precipUnit: PrecipUnit;
  favorites: FavoriteLocation[];
  activeLocation: FavoriteLocation | GeocodingResult;
  setTempUnit: (unit: TempUnit) => void;
  setWindUnit: (unit: WindUnit) => void;
  setPrecipUnit: (unit: PrecipUnit) => void;
  addFavorite: (loc: FavoriteLocation | GeocodingResult) => void;
  removeFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  setActiveLocation: (loc: FavoriteLocation | GeocodingResult) => void;
}

// Default to London, UK
const DEFAULT_LOCATION: FavoriteLocation = {
  id: 2643743,
  name: "London",
  latitude: 51.5074,
  longitude: -0.1278,
  country: "United Kingdom",
  admin1: "England",
  timezone: "Europe/London",
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [tempUnit, setTempUnitState] = useState<TempUnit>("C");
  const [windUnit, setWindUnitState] = useState<WindUnit>("km/h");
  const [precipUnit, setPrecipUnitState] = useState<PrecipUnit>("mm");
  const [favorites, setFavoritesState] = useState<FavoriteLocation[]>([]);
  const [activeLocation, setActiveLocationState] = useState<FavoriteLocation | GeocodingResult>(DEFAULT_LOCATION);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedTemp = localStorage.getItem("weather_temp_unit");
      const storedWind = localStorage.getItem("weather_wind_unit");
      const storedPrecip = localStorage.getItem("weather_precip_unit");
      const storedFavs = localStorage.getItem("weather_favorites");
      const storedActive = localStorage.getItem("weather_active_location");

      if (storedTemp) setTempUnitState(storedTemp as TempUnit);
      if (storedWind) setWindUnitState(storedWind as WindUnit);
      if (storedPrecip) setPrecipUnitState(storedPrecip as PrecipUnit);
      if (storedFavs) setFavoritesState(JSON.parse(storedFavs));
      if (storedActive) setActiveLocationState(JSON.parse(storedActive));
    } catch (e) {
      console.error("Failed to load settings from localStorage", e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const setTempUnit = (unit: TempUnit) => {
    setTempUnitState(unit);
    localStorage.setItem("weather_temp_unit", unit);
  };

  const setWindUnit = (unit: WindUnit) => {
    setWindUnitState(unit);
    localStorage.setItem("weather_wind_unit", unit);
  };

  const setPrecipUnit = (unit: PrecipUnit) => {
    setPrecipUnitState(unit);
    localStorage.setItem("weather_precip_unit", unit);
  };

  const setActiveLocation = (loc: FavoriteLocation | GeocodingResult) => {
    setActiveLocationState(loc);
    localStorage.setItem("weather_active_location", JSON.stringify(loc));
  };

  const addFavorite = (loc: FavoriteLocation | GeocodingResult) => {
    const newFav: FavoriteLocation = {
      id: loc.id,
      name: loc.name,
      latitude: loc.latitude,
      longitude: loc.longitude,
      country: loc.country,
      admin1: loc.admin1,
      timezone: loc.timezone,
    };
    
    setFavoritesState((prev) => {
      if (prev.some((item) => item.id === loc.id)) return prev;
      const updated = [...prev, newFav];
      localStorage.setItem("weather_favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const removeFavorite = (id: number) => {
    setFavoritesState((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem("weather_favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const isFavorite = (id: number) => {
    return favorites.some((item) => item.id === id);
  };

  return (
    <SettingsContext.Provider
      value={{
        tempUnit,
        windUnit,
        precipUnit,
        favorites,
        activeLocation,
        setTempUnit,
        setWindUnit,
        setPrecipUnit,
        addFavorite,
        removeFavorite,
        isFavorite,
        setActiveLocation,
      }}
    >
      {/* Only render content when settings are loaded to prevent layout shifts/hydration mismatch */}
      {isHydrated ? children : <div className="min-h-screen bg-slate-950" />}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
