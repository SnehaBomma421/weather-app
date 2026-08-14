"use client";

import { useState, useRef, useEffect } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { LocationSearchResult, GeocodingResponse } from "../types/weather";

interface LocationSearchProps {
  onSelectLocation: (location: LocationSearchResult) => void;
  onUseCurrentLocation: () => void;
}

export function LocationSearch({ onSelectLocation, onUseCurrentLocation }: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const searchLocations = async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?search_language=en&format=json&name_equals=true&count=10&q=${encodeURIComponent(searchQuery)}`
      );
      const data: GeocodingResponse = await response.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Location search failed:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      searchLocations(query);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node) &&
          resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full max-w-md" ref={resultsRef}>
      <div className="relative">
        <label htmlFor="location-search" className="sr-only">Search location</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
          <input
            ref={inputRef}
            id="location-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowResults(true)}
            placeholder="Search city or place..."
            className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
            aria-autocomplete="list"
            aria-controls="location-results"
            aria-expanded={showResults && results.length > 0}
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 animate-spin text-xl" />
          )}
        </div>
      </div>

      <button
        onClick={onUseCurrentLocation}
        className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white hover:bg-white/20 transition-all"
        disabled={loading}
      >
        <MapPin className="text-xl" />
        <span>Use My Location</span>
      </button>

      {showResults && results.length > 0 && (
        <ul
          id="location-results"
          role="listbox"
          className="absolute top-full left-0 right-0 mt-2 bg-white/5 backdrop-blur-md border border-white/20 rounded-xl overflow-hidden shadow-xl z-50"
        >
          {results.map((location) => (
            <li
              key={location.id}
              role="option"
              onClick={() => {
                onSelectLocation(location);
                setQuery("");
                setShowResults(false);
              }}
              className="px-4 py-3 hover:bg-white/10 transition-colors cursor-pointer border-b border-white/10 last:border-0 flex items-center gap-3"
            >
              <MapPin className="text-blue-400 text-xl" />
              <div className="flex-1 text-left min-w-0">
                <p className="text-white font-medium truncate">{location.name}</p>
                <p className="text-white/60 text-sm truncate">
                  {location.admin1 && location.admin1 !== location.country ? `${location.admin1}, ` : ""}
                  {location.country}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showResults && results.length === 0 && query.length >= 2 && !loading && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/5 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3 text-white/60 text-center">
          No locations found
        </div>
      )}
    </div>
  );
}

export default LocationSearch;