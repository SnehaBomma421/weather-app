import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudFog, 
  Moon, 
  CloudMoon,
  LucideIcon 
} from "lucide-react";

export type WeatherTheme = 
  | "sunny" 
  | "partly-cloudy" 
  | "cloudy" 
  | "rain" 
  | "thunderstorm" 
  | "snow" 
  | "fog" 
  | "night";

export interface WeatherCondition {
  label: string;
  theme: WeatherTheme;
  icon: LucideIcon;
  nightIcon: LucideIcon;
}

export const weatherCodeMap: Record<number, WeatherCondition> = {
  // Clear sky
  0: { label: "Clear Sky", theme: "sunny", icon: Sun, nightIcon: Moon },
  
  // Mainly clear, partly cloudy, and overcast
  1: { label: "Mainly Clear", theme: "sunny", icon: Sun, nightIcon: Moon },
  2: { label: "Partly Cloudy", theme: "partly-cloudy", icon: CloudSun, nightIcon: CloudMoon },
  3: { label: "Overcast", theme: "cloudy", icon: Cloud, nightIcon: Cloud },
  
  // Fog and depositing rime fog
  45: { label: "Fog", theme: "fog", icon: CloudFog, nightIcon: CloudFog },
  48: { label: "Depositing Rime Fog", theme: "fog", icon: CloudFog, nightIcon: CloudFog },
  
  // Drizzle: Light, moderate, and dense intensity
  51: { label: "Light Drizzle", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  53: { label: "Moderate Drizzle", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  55: { label: "Dense Drizzle", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  
  // Freezing Drizzle: Light and dense intensity
  56: { label: "Light Freezing Drizzle", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  57: { label: "Dense Freezing Drizzle", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  
  // Rain: Slight, moderate and heavy intensity
  61: { label: "Slight Rain", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  63: { label: "Moderate Rain", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  65: { label: "Heavy Rain", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  
  // Freezing Rain: Light and heavy intensity
  66: { label: "Light Freezing Rain", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  67: { label: "Heavy Freezing Rain", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  
  // Snow fall: Slight, moderate, and heavy intensity
  71: { label: "Slight Snow Fall", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  73: { label: "Moderate Snow Fall", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  75: { label: "Heavy Snow Fall", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  
  // Snow grains
  77: { label: "Snow Grains", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  
  // Rain showers: Slight, moderate, and violent
  80: { label: "Slight Rain Showers", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  81: { label: "Moderate Rain Showers", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  82: { label: "Violent Rain Showers", theme: "rain", icon: CloudRain, nightIcon: CloudRain },
  
  // Snow showers slight and heavy
  85: { label: "Slight Snow Showers", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  86: { label: "Heavy Snow Showers", theme: "snow", icon: CloudSnow, nightIcon: CloudSnow },
  
  // Thunderstorm: Slight or moderate
  95: { label: "Thunderstorm", theme: "thunderstorm", icon: CloudLightning, nightIcon: CloudLightning },
  
  // Thunderstorm with slight and heavy hail
  96: { label: "Thunderstorm with Hail", theme: "thunderstorm", icon: CloudLightning, nightIcon: CloudLightning },
  99: { label: "Severe Thunderstorm", theme: "thunderstorm", icon: CloudLightning, nightIcon: CloudLightning },
};

/**
 * Resolves a weather code and day/night state into a structured Condition object.
 */
export function getCondition(code: number, isDay: boolean = true): WeatherCondition {
  const condition = weatherCodeMap[code] || {
    label: "Unknown Conditions",
    theme: isDay ? "sunny" : ("night" as WeatherTheme),
    icon: Sun,
    nightIcon: Moon,
  };
  return condition;
}

/**
 * Resolves active atmospheric visual style keywords based on theme and isDay status.
 */
export function getBackgroundTheme(theme: WeatherTheme, isDay: boolean): WeatherTheme {
  if (!isDay) {
    return "night";
  }
  return theme;
}
