import { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import Sky from "./components/Sky";
import Instruments from "./components/Instruments";
import "./App.css";

function skyColorsAt(hour) {
  if (hour < 5 || hour >= 21) return { top: "#0C1B2A", bot: "#1B3A57" };
  if (hour < 7) return { top: "#1B3A57", bot: "#FFA94D" };
  if (hour < 10) return { top: "#4FC3F7", bot: "#81D4FA" };
  if (hour < 17) return { top: "#2196F3", bot: "#4FC3F7" };
  if (hour < 19) return { top: "#FFA94D", bot: "#FF6F6B" };
  if (hour < 21) return { top: "#1B3A57", bot: "#FFA94D" };
  return { top: "#0C1B2A", bot: "#1B3A57" };
}

function formatCoord(lat, lon) {
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}\u00B0${latDir}, ${Math.abs(lon).toFixed(2)}\u00B0${lonDir}`;
}

function toDecimalHours(ts) {
  const d = new Date(ts * 1000);
  return d.getHours() + d.getMinutes() / 60;
}

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hour, setHour] = useState(new Date().getHours());
  const [unit, setUnit] = useState("C");
  const [time, setTime] = useState(new Date());
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timerRef.current);
  }, []);

  function fetchWeather(city) {
    setLoading(true);
    setError(null);
    fetch(`/api/weather?city=${encodeURIComponent(city || "Abuja")}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.error) {
          setError(json.error);
          setData(null);
        } else {
          setData(json);
        }
      })
      .catch(() => {
        setError("Failed to fetch weather data");
        setData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchWeather();
  }, []);

  function displayTemp(tempC) {
    if (unit === "F") return Math.round((tempC * 9) / 5 + 32);
    return Math.round(tempC);
  }

  if (error && !data) {
    return (
      <div className="app">
        <Header
          country={null}
          time={time}
          onSearch={fetchWeather}
          loading={loading}
        />
        <div className="error-msg">{error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="app">
        <div className="loading-msg">Loading...</div>
      </div>
    );
  }

  const sunriseDecimal = toDecimalHours(data.sunriseTs);
  const sunsetDecimal = toDecimalHours(data.sunsetTs);

  const country = {
    city: data.city,
    name: data.country,
    coords: formatCoord(data.lat, data.lon),
    sunrise: sunriseDecimal,
    sunset: sunsetDecimal,
    condition: data.condition,
    tempMax: data.temperature + 3,
    tempMin: data.temperature - 4,
    unitTemp: unit,
    unitWind: unit === "F" ? "mph" : "km/h",
    wind: {
      deg: data.windDeg,
      value: unit === "F" ? Math.round(data.wind * 0.621371) : data.wind,
      dir: data.windDir,
    },
    humidity: data.humidity,
    pressure: data.pressure,
    uv: data.uv,
  };

  const hourly = data.hourly.map((h) => ({
    h: h.hour,
    tempC: h.temp,
  }));

  const weekly = data.weekly || [];

  return (
    <div className="app">
      <Header
        country={country}
        time={time}
        onSearch={fetchWeather}
        loading={loading}
      />

      <div className="sky-controls">
        <button
          className="unit-toggle"
          onClick={() => setUnit(unit === "C" ? "F" : "C")}
        >
          &deg;{unit === "C" ? "F" : "C"}
        </button>
      </div>

      <Sky
        country={country}
        hourly={hourly}
        hour={hour}
        setHour={setHour}
        displayTemp={displayTemp}
      />

      <Instruments country={country} />

      {weekly.length > 0 && (
        <>
          <div className="section-label">7-Day Forecast</div>
          <div className="forecast">
            {(() => {
              const maxTemp = Math.max(...weekly.map((d) => d.high));
              const minTemp = Math.min(...weekly.map((d) => d.low));
              const range = maxTemp - minTemp || 1;
              return weekly.map((day, i) => {
                const barLeft = ((day.low - minTemp) / range) * 100;
                const barWidth = ((day.high - day.low) / range) * 100;

              return (
                <div className="f-row" key={i}>
                  <div className="day">{day.day}</div>
                  <div className="f-cond">
                    {day.rain > 0 && <span className="precip-dot" />}
                    {day.icon} {day.condition}
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        left: `${barLeft}%`,
                        width: `${barWidth}%`,
                      }}
                    />
                  </div>
                  <div className="f-hilo">
                    <span className="hi">{displayTemp(day.high)}&deg;</span>
                    <span className="lo">{displayTemp(day.low)}&deg;</span>
                  </div>
                </div>
              );
              });
            })()}
          </div>
        </>
      )}

      <div className="footer-note">
        <span>Weather data from OpenWeatherMap</span>
        <span>
          {data.city}, {data.country}
        </span>
      </div>
    </div>
  );
}

export { skyColorsAt };
export default App;
