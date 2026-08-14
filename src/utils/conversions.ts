export type TempUnit = "C" | "F";
export type WindUnit = "km/h" | "mph" | "m/s";
export type PrecipUnit = "mm" | "in";

/**
 * Converts Celsius temperature to Fahrenheit.
 */
export function convertTemp(celsius: number, unit: TempUnit): number {
  if (unit === "F") {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

/**
 * Formats a temperature value with its unit.
 */
export function formatTemp(celsius: number, unit: TempUnit): string {
  const value = convertTemp(celsius, unit);
  return `${Math.round(value)}°${unit}`;
}

/**
 * Converts wind speed in km/h to selected unit.
 */
export function convertWind(kmh: number, unit: WindUnit): number {
  switch (unit) {
    case "mph":
      return kmh * 0.621371;
    case "m/s":
      return kmh * 0.277778;
    case "km/h":
    default:
      return kmh;
  }
}

/**
 * Formats a wind speed value with its unit.
 */
export function formatWind(kmh: number, unit: WindUnit): string {
  const value = convertWind(kmh, unit);
  return `${value.toFixed(1)} ${unit}`;
}

/**
 * Converts precipitation in mm to selected unit.
 */
export function convertPrecip(mm: number, unit: PrecipUnit): number {
  if (unit === "in") {
    return mm * 0.0393701;
  }
  return mm;
}

/**
 * Formats a precipitation value with its unit.
 */
export function formatPrecip(mm: number, unit: PrecipUnit): string {
  const value = convertPrecip(mm, unit);
  return `${value.toFixed(2)} ${unit}`;
}

/**
 * Formats visibility in km/miles.
 */
export function formatVisibility(meters: number, useImperial: boolean = false): string {
  const km = meters / 1000;
  if (useImperial) {
    const miles = km * 0.621371;
    return `${miles.toFixed(1)} mi`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Converts wind degrees to cardinal direction name (e.g. N, E, S, W, NE, NW).
 */
export function getWindDirection(degrees: number): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round(((degrees %= 360) < 0 ? degrees + 360 : degrees) / 22.5) % 16;
  return directions[index];
}

/**
 * Formats local time of a location using its timezone, from an ISO string or Date.
 */
export function formatLocalTime(
  dateInput: string | Date | number,
  timezone: string,
  options: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" }
): string {
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : new Date(dateInput);
    return new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone: timezone,
    }).format(date);
  } catch (error) {
    // Fallback if timezone invalid
    console.error("Error formatting timezone", timezone, error);
    const date = typeof dateInput === "string" ? new Date(dateInput) : new Date(dateInput);
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
}

/**
 * Formats a complete local date string (e.g., "Thursday, August 13").
 */
export function formatLocalDate(dateInput: string | Date, timezone: string): string {
  return formatLocalTime(dateInput, timezone, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/**
 * Calculates current local time hours as integer for day/night decisions.
 */
export function getLocalHours(timezone: string): number {
  try {
    const dateString = new Date().toLocaleString("en-US", { timeZone: timezone });
    const localDate = new Date(dateString);
    return localDate.getHours();
  } catch (e) {
    return new Date().getHours();
  }
}
