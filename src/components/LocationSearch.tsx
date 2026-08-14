"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, Star, StarOff } from "lucide-react";
import { searchLocations, GeocodingResult } from "@/utils/api";
import { useSettings } from "@/context/SettingsContext";

export default function LocationSearch() {
  const { activeLocation, setActiveLocation, addFavorite, removeFavorite, isFavorite } = useSettings();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch autocomplete suggestions with debouncing
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchLocations(query);
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Request browser geolocation
  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Attempt reverse geocoding to fetch place name
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
            {
              headers: {
                "User-Agent": "AuraWeatherApp/1.0",
              },
            }
          );
          
          if (!res.ok) throw new Error("Reverse geocoding failed");
          
          const data = await res.json();
          const address = data.address || {};
          const name = address.city || address.town || address.village || address.suburb || address.county || "My Location";
          
          const detectedLocation: GeocodingResult = {
            id: Date.now(), // Temp identifier for custom geolocated item
            name,
            latitude,
            longitude,
            country: address.country || "Unknown Country",
            admin1: address.state || address.region,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
          };

          setActiveLocation(detectedLocation);
          setQuery("");
          setShowDropdown(false);
        } catch (error) {
          console.error("Reverse geocoding error, falling back to coordinates", error);
          
          // Fallback to coordinates label
          const fallbackLocation: GeocodingResult = {
            id: Date.now(),
            name: `My Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
            latitude,
            longitude,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
          };
          
          setActiveLocation(fallbackLocation);
          setQuery("");
          setShowDropdown(false);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Geolocation error", error);
        alert(`Failed to fetch location: ${error.message}`);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSelect = (loc: GeocodingResult) => {
    setActiveLocation(loc);
    setQuery("");
    setShowDropdown(false);
  };

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFavorite(activeLocation.id)) {
      removeFavorite(activeLocation.id);
    } else {
      addFavorite(activeLocation.id ? activeLocation : { ...activeLocation, id: Date.now() });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <div className="flex items-center space-x-2">
        {/* Search input field */}
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
            placeholder="Search city, region, or country..."
            className="w-full rounded-2xl border border-white/10 bg-slate-900/40 py-3 pl-11 pr-10 text-white placeholder-slate-400 outline-none backdrop-blur-md transition-all focus:border-white/20 focus:bg-slate-900/60 focus:ring-1 focus:ring-white/10"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </div>
        </div>

        {/* Browser GPS Action Button */}
        <button
          onClick={handleGeolocation}
          disabled={isLocating}
          title="Use current location"
          className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl border border-white/10 bg-slate-900/40 text-slate-400 backdrop-blur-md transition-all hover:border-white/20 hover:bg-slate-900/60 hover:text-white disabled:opacity-50"
        >
          {isLocating ? (
            <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
          ) : (
            <MapPin className="h-5 w-5" />
          )}
        </button>

        {/* Favorite Star Icon toggle for active location */}
        <button
          onClick={handleFavoriteToggle}
          title={isFavorite(activeLocation.id) ? "Remove from favorites" : "Add to favorites"}
          className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl border border-white/10 bg-slate-900/40 text-slate-400 backdrop-blur-md transition-all hover:border-white/20 hover:bg-slate-900/60 hover:text-amber-400"
        >
          {isFavorite(activeLocation.id) ? (
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          ) : (
            <StarOff className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Suggestion Dropdown Panel */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 z-50 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/85 shadow-2xl backdrop-blur-2xl">
          <ul className="divide-y divide-white/5 py-1">
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleSelect(item)}
                  className="flex w-full flex-col px-5 py-3 text-left transition hover:bg-white/10"
                >
                  <span className="font-semibold text-white">{item.name}</span>
                  <span className="text-xs text-slate-400">
                    {[item.admin1, item.country].filter(Boolean).join(", ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
