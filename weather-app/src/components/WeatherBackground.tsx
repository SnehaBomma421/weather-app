"use client";

interface WeatherBackgroundProps {
  condition?: string;
}

export function WeatherBackground({ condition = "Clear" }: WeatherBackgroundProps) {
  const backgroundConfig = {
    Clear: "bg-gradient-to-b from-yellow-300 via-orange-200 to-yellow-100",
    Sunny: "bg-gradient-to-b from-yellow-300 via-orange-200 to-yellow-100",
    "Partly Cloudy": "bg-gradient-to-b from-blue-200 via-cyan-100 to-blue-50",
    Cloudy: "bg-gradient-to-b from-gray-400 via-gray-300 to-gray-200",
    Rainy: "bg-gradient-to-b from-blue-600 via-blue-700 to-blue-900",
    Showers: "bg-gradient-to-b from-blue-600 via-blue-700 to-blue-900",
    Snowy: "bg-gradient-to-b from-blue-200 via-white to-blue-300",
    Thunderstorm: "bg-gradient-to-b from-gray-700 via-gray-800 to-black",
    Foggy: "bg-gradient-to-b from-gray-300 via-gray-400 to-gray-500",
  };

  const getBackgroundClass = () => {
    const key = Object.keys(backgroundConfig).find(k =>
      k.toLowerCase() === condition.toLowerCase()
    );
    return (key ? backgroundConfig[key as keyof typeof backgroundConfig] : backgroundConfig.Cloudy);
  };

  const isNight = condition.includes("Night") || condition.includes("Clear") && !condition.includes("Sunny");

  return (
    <div
      className={`relative w-full h-[300px] md:h-full rounded-2xl overflow-hidden ${getBackgroundClass()}`}
    >
      {/* Background particles for visual effect */}
      <div className="absolute inset-0 pointer-events-none">
        {isNight && (
          <>
            {/* Stars for night conditions */}
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full opacity-70"
                style={{
                  width: `${Math.random() * 3}px`,
                  height: `${Math.random() * 3}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </>
        )}
      </div>

      {/* Clouds for cloudy/partly cloudy conditions */}
      {condition.includes("Cloudy") && (
        <div className="absolute top-1/4 left-0 w-full h-20 opacity-30">
          <Cloud className="absolute w-20 h-10 text-gray-200" style={{ left: "20%" }} />
          <Cloud className="absolute w-16 h-8 text-gray-200" style={{ left: "50%" }} />
          <Cloud className="absolute w-24 h-12 text-gray-200" style={{ left: "70%" }} />
        </div>
      )}

      {/* Rain drops for rainy conditions */}
      {condition.includes("Rain") && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 100 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-blue-300 rounded-full animate-pulse"
              style={{
                width: "1px",
                height: "8px",
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `fall ${0.5 + Math.random()}s linear infinite`,
                opacity: Math.random() * 0.4 + 0.1,
              }}
            />
          ))}
        </div>
      )}

      {/* Snow flakes for snowy conditions */}
      {condition.includes("Snow") && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 80 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full"
              style={{
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `fall ${2 + Math.random() * 3}s linear infinite`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Reusable weather icons used in background
const Cloud = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 12c0-3.3-.7-6.3-2-8.8-.3.4-.7.8-1.1 1.2C20.2 5.3 21 6.6 21 8c0 3.3-2.7 6-6 6h-.3.3C14.3 15.3 14 15.8 14 16.4c0 2.3-1.9 4.2-4.3 4.2-2.4 0-4.2-1.9-4.2-4.3 0-1.6 1-3 2.4-3.7C7 11.9 6 10.6 6 9.2 6 6.9 7.8 5 10 5c1.6 0 3 .6 4.1 1.6.7-.3 1.4-.5 2.2-.5 3.3 0 6 2.7 6 6Z" />
  </svg>
);

export default WeatherBackground;