import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/context/SettingsContext";
import { WeatherProvider } from "@/context/WeatherContext";
import ClientWrapper from "@/components/ClientWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AuraWeather | Premium Live Weather Experience",
  description: "A beautiful, premium, and real-time weather analytics application featuring advanced details, forecasts, interactive maps, and climate archives.",
  keywords: "weather, local time, climate comparison, interactive maps, forecast, hourly",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">
        <SettingsProvider>
          <WeatherProvider>
            <ClientWrapper>{children}</ClientWrapper>
          </WeatherProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
