"use client";

import React, { useEffect, useState } from "react";
import { WeatherTheme } from "@/utils/weatherCodes";

interface WeatherBackgroundProps {
  theme: WeatherTheme;
  isDay: boolean;
}

export default function WeatherBackground({ theme, isDay }: WeatherBackgroundProps) {
  const [stars, setStars] = useState<{ id: number; top: string; left: string; size: string; delay: string }[]>([]);
  const [rainDrops, setRainDrops] = useState<{ id: number; left: string; delay: string; duration: string; height: string }[]>([]);
  const [snowFlakes, setSnowFlakes] = useState<{ id: number; left: string; delay: string; duration: string; size: string }[]>([]);

  // Generate random coordinates on mount to prevent server-side hydration mismatches
  useEffect(() => {
    // Generate night stars
    const starsArr = Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 60}%`,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      delay: `${Math.random() * 5}s`,
    }));
    setStars(starsArr);

    // Generate raindrops
    const rainArr = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 2}s`,
      duration: `${Math.random() * 0.8 + 0.6}s`,
      height: `${Math.random() * 20 + 20}px`,
    }));
    setRainDrops(rainArr);

    // Generate snowflakes
    const snowArr = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      duration: `${Math.random() * 4 + 4}s`,
      size: `${Math.random() * 4 + 2}px`,
    }));
    setSnowFlakes(snowArr);
  }, []);

  // Determine background gradient depending on day/night and theme
  let gradientClass = "from-slate-950 via-slate-900 to-indigo-950"; // default night

  if (isDay) {
    switch (theme) {
      case "sunny":
        gradientClass = "from-orange-400 via-amber-500 to-sky-600";
        break;
      case "partly-cloudy":
        gradientClass = "from-sky-400 via-blue-500 to-indigo-700";
        break;
      case "cloudy":
        gradientClass = "from-slate-400 via-slate-500 to-blue-800";
        break;
      case "rain":
        gradientClass = "from-slate-600 via-slate-700 to-slate-900";
        break;
      case "thunderstorm":
        gradientClass = "from-zinc-800 via-slate-800 to-neutral-950";
        break;
      case "snow":
        gradientClass = "from-sky-100 via-blue-200 to-slate-450";
        break;
      case "fog":
        gradientClass = "from-slate-300 via-slate-400 to-zinc-500";
        break;
      default:
        gradientClass = "from-sky-400 via-blue-500 to-indigo-700";
    }
  } else {
    // Night variants
    switch (theme) {
      case "rain":
        gradientClass = "from-slate-950 via-slate-900 to-blue-950";
        break;
      case "thunderstorm":
        gradientClass = "from-black via-zinc-950 to-neutral-950";
        break;
      case "snow":
        gradientClass = "from-slate-950 via-blue-950 to-slate-900";
        break;
      case "fog":
        gradientClass = "from-slate-950 via-slate-900 to-zinc-900";
        break;
      default:
        gradientClass = "from-slate-950 via-slate-900 to-indigo-950";
    }
  }

  return (
    <div className={`fixed inset-0 -z-50 h-screen w-screen overflow-hidden bg-gradient-to-br ${gradientClass} transition-colors duration-1000`}>
      {/* Light glow overlay for sunny days */}
      {isDay && theme === "sunny" && (
        <div className="absolute top-[-10%] right-[-10%] h-[60vw] w-[60vw] rounded-full bg-amber-300/30 blur-[120px] animate-pulse-slow" />
      )}

      {/* Twinkling stars overlay for nights (if not storm/heavy rain) */}
      {!isDay && theme !== "thunderstorm" && theme !== "fog" && (
        <div className="absolute inset-0 z-0">
          {stars.map((star) => (
            <div
              key={star.id}
              className="absolute rounded-full bg-white animate-twinkle"
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling Rain Overlay */}
      {(theme === "rain" || theme === "thunderstorm") && (
        <div className="absolute inset-0 z-0">
          {rainDrops.map((drop) => (
            <div
              key={drop.id}
              className="absolute w-[1px] bg-gradient-to-b from-blue-300/20 to-blue-400/60 animate-rain"
              style={{
                left: drop.left,
                height: drop.height,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Thunderstorm Lightning Flash Overlay */}
      {theme === "thunderstorm" && (
        <div className="absolute inset-0 z-10 bg-white/25 opacity-0 animate-lightning-flash" />
      )}

      {/* Falling Snow Overlay */}
      {theme === "snow" && (
        <div className="absolute inset-0 z-0">
          {snowFlakes.map((flake) => (
            <div
              key={flake.id}
              className="absolute rounded-full bg-white/80 animate-snow"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Fog Layers */}
      {theme === "fog" && (
        <div className="absolute inset-0 z-0 opacity-40">
          <div className="absolute bottom-0 left-0 right-0 h-[50vh] bg-gradient-to-t from-slate-200/50 to-transparent blur-md animate-drift-slow" />
          <div className="absolute bottom-10 left-[-20%] right-[-20%] h-[30vh] bg-slate-300/30 blur-lg animate-drift-fast" />
        </div>
      )}

      {/* Moving cloud shadows for partly cloudy / cloudy */}
      {(theme === "partly-cloudy" || theme === "cloudy") && (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[10%] left-[-10%] h-[20vh] w-[40vw] rounded-full bg-white/10 blur-[80px] animate-drift-clouds-slow" />
          <div className="absolute top-[25%] right-[-20%] h-[25vh] w-[50vw] rounded-full bg-white/5 blur-[100px] animate-drift-clouds-fast" />
        </div>
      )}
    </div>
  );
}
