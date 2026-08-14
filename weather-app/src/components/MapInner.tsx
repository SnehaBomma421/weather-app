"use client";

import { useEffect, useRef, useState } from "react";
// Fix the MapLibre import issue - use namespace import instead of default import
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
            headers: { "User-Agent": "weather-app/1.0" },
          }
        );
        const data = await res.json();
        if (data?.address) {
          setActiveLocation({
            name: data.address.city || data.address.town || data.address.village || "Unknown Location",
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
          });
        }
      } catch (err) {
        console.error("Reverse geocoding failed:", err);
      } finally {
        setIsResolving(false);
      }
    });

    // Add active location marker
    if (activeLocation) {
      const marker = new maplibregl.Marker({ color: "red" })
        .setLngLat([activeLocation.longitude, activeLocation.latitude])
        .setPopup(
          new maplibregl.Popup().setHTML(
            `<h3>${activeLocation.name}</h3><p>${activeLocation.latitude.toFixed(4)}, ${activeLocation.longitude.toFixed(4)}</p>`
          )
        )
        .addTo(map);
      activeMarkerRef.current = marker;
    }

    // Add favorite markers
    favorites.forEach((fav) => {
      const marker = new maplibregl.Marker({ color: "blue" })
        .setLngLat([fav.longitude, fav.latitude])
        .setPopup(
          new maplibregl.Popup().setHTML(
            `<h3>${fav.name}</h3><p>${fav.latitude.toFixed(4)}, ${fav.longitude.toFixed(4)}</p>`
          )
        )
        .addTo(map);
      favoriteMarkersRef.current.push(marker);
    });

    return () => {
      map.remove();
      if (activeMarkerRef.current) activeMarkerRef.current.remove();
      favoriteMarkersRef.current.forEach((m) => m.remove());
    };
  }, [activeLocation, favorites, setActiveLocation]);

  if (isResolving) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 text-gray-400 animate-spin" />
      </div>
    );
  }

  return <div ref={mapContainerRef} className="w-full h-full" />;
}