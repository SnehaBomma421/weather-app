import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Weather App",
  description: "Real-time weather forecast and historical data",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white font-sans">
        {children}
      </body>
    </html>
  );
}