"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useSettings } from "@/context/SettingsContext";
import { GeocodingResult } from "@/utils/api";
import { Loader2 } from "lucide-react";

export default function MapInner() {
  const { activeLocation, setActiveLocation, favorites } = useSettings();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const activeMarkerRef = useRef<maplibregl.Marker | null>(null);
  const favoriteMarkersRef = useRef<maplibregl.Marker[]>([]);
  const [isResolving, setIsResolving] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          "carto-dark": {
            type: "raster",
            tiles: ["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          },
        },
        layers: [
          {
            id: "carto-dark-layer",
            type: "raster",
            source: "carto-dark",
            minzoom: 0,
            maxzoom: 20,
          },
        ],
      },
      center: [activeLocation.longitude, activeLocation.latitude],
      zoom: 6,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;

    // Map Click Listener to select new locations
    map.on("click", async (e) => {
      const { lng, lat } = e.lngLat;
      setIsResolving(true);

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`,
          {
            headers: {
              "User-Agent": "AuraWeatherApp/1.0",
            },
          }
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        const address = data.address || {};
        const name = address.city || address.town || address.village || address.suburb || address.county || "Map Selection";
        
        const loc: GeocodingResult = {
          id: Date.now(),
          name,
          latitude: lat,
          longitude: lng,
          country: address.country || "Map Coordinate",
          admin1: address.state || address.region,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        };

        setActiveLocation(loc);
      } catch (err) {
        // Fallback name
        setActiveLocation({
          id: Date.now(),
          name: `Pin (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
          latitude: lat,
          longitude: lng,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        });
      } finally {
        setIsResolving(false);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // Run once on load

  // Sync Map center and active marker when activeLocation changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Pan map to new center
    map.easeTo({
      center: [activeLocation.longitude, activeLocation.latitude],
      essential: true,
    });

    // Remove old active marker
    if (activeMarkerRef.current) {
      activeMarkerRef.current.remove();
    }

    // Add glowing active marker
    const el = document.createElement("div");
    el.className = "relative flex h-6 w-6 items-center justify-center";
    el.innerHTML = `
      <div class="absolute h-full w-full animate-ping rounded-full bg-blue-500 opacity-60"></div>
      <div class="h-3.5 w-3.5 rounded-full bg-blue-400 border border-white shadow-md"></div>
    `;

    const popup = new maplibregl.Popup({ offset: 15 }).setHTML(`
      <div class="p-1 text-xs font-semibold text-slate-800">
        <p class="font-bold">${activeLocation.name}</p>
        <p class="text-[10px] text-slate-500">Selected Query</p>
      </div>
    `);

    activeMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([activeLocation.longitude, activeLocation.latitude])
      .setPopup(popup)
      .addTo(map);
  }, [activeLocation]);

  // Sync favorites markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old favorites markers
    favoriteMarkersRef.current.forEach((m) => m.remove());
    favoriteMarkersRef.current = [];

    // Add new favorites markers
    favoriteMarkersRef.current = favorites
      .filter((fav) => fav.id !== activeLocation.id) // don't overlap active
      .map((fav) => {
        const el = document.createElement("div");
        el.className = "flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/90 border border-white/60 shadow-md text-white";
        el.innerHTML = `
          <svg class="h-3 w-3 fill-white text-white" viewBox="0 0 24 24">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
          </svg>
        `;

        const popup = new maplibregl.Popup({ offset: 12 }).setHTML(`
          <div class="p-1 text-xs font-semibold text-slate-800">
            <p class="font-bold">${fav.name}</p>
            <p class="text-[10px] text-slate-500">Favorite Location</p>
          </div>
        `);

        const m = new maplibregl.Marker({ element: el })
          .setLngLat([fav.longitude, fav.latitude])
          .setPopup(popup)
          .addTo(map);

        return m;
      });
  }, [favorites, activeLocation]);

  return (
    <div className="relative h-full w-full">
      {/* Resolve Overlay */}
      {isResolving && (
        <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 rounded-xl bg-slate-950/80 border border-white/10 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md">
          <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
          <span>Locating coordinate details...</span>
        </div>
      )}

      {/* Actual Map Container */}
      <div ref={mapContainerRef} className="h-full w-full rounded-3xl" />
    </div>
  );
}
