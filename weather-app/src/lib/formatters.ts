export function formatTemperature(temp: number, unit: "celsius" | "fahrenheit" = "celsius"): string {
  const celsius = temp;
  const fahrenheit = (celsius * 9) / 5 + 32;
  const value = unit === "fahrenheit" ? fahrenheit : celsius;
  const unitSymbol = unit === "fahrenheit" ? "°F" : "°C";
  return `${value.toFixed(1)}${unitSymbol}`;
}

export function formatWindSpeed(speed: number, unit: "kmh" | "mph" | "ms" = "kmh"): string {
  const speeds = {
    kmh: { value: speed, symbol: "km/h" },
    mph: { value: speed * 0.621371, symbol: "mph" },
    ms: { value: speed / 3.6, symbol: "m/s" },
  };
  const result = speeds[unit];
  return `${result.value.toFixed(1)}${result.symbol}`;
}

export function formatPressure(pressure: number): string {
  return `${pressure.toFixed(1)} hPa`;
}

export function formatVisibility(visibility: number): string {
  const km = visibility / 1000;
  return `${km.toFixed(1)} km`;
}

export function formatTime(time: string): string {
  const date = new Date(time);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function getWeatherCondition(code: number, isDay: number): string {
  if (isDay === 0) {
    // Night conditions
    if (code >= 0 && code <= 3) return "Clear";
    if (code >= 45 && code <= 48) return "Fog";
    if (code >= 51 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 85 && code <= 86) return "Snow";
    if (code >= 95 && code <= 96) return "Thunderstorm";
    if (code >= 96 && code <= 99) return "Thunderstorm";
    return "Cloudy";
  } else {
    // Day conditions
    if (code >= 0 && code <= 3) return "Clear";
    if (code >= 45 && code <= 48) return "Fog";
    if (code >= 51 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 85 && code <= 86) return "Snow";
    if (code >= 95 && code <= 96) return "Thunderstorm";
    if (code >= 96 && code <= 99) return "Thunderstorm";
    return "Cloudy";
  }
}