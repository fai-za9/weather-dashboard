import { useRef } from "react";
import { skyColorsAt } from "../App";

const stars = Array.from({ length: 40 }, () => ({
  left: `${Math.round(Math.random() * 1000) / 10}%`,
  top: `${Math.round(Math.random() * 700) / 10}%`,
  opacity: (Math.round((Math.random() * 0.6 + 0.3) * 100) / 100).toFixed(2),
}));

function Sky({ country, hourly, hour, setHour, displayTemp }) {
  const starsRef = useRef(null);

  const isNight = hour < country.sunrise - 0.3 || hour > country.sunset + 0.3;
  const sky = skyColorsAt(hour);

  const t = Math.max(
    0,
    Math.min(
      1,
      (hour - (country.sunrise - 1.5)) /
        (country.sunset + 1.5 - (country.sunrise - 1.5)),
    ),
  );
  const x0 = 10,
    y0 = 150,
    cx = 300,
    cy = -40,
    x1 = 590,
    y1 = 150;
  const mt = 1 - t;
  const bx = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
  const by = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
  const dotX = Math.max(10, Math.min(590, bx));
  const dotY = isNight ? 150 : Math.max(by, -10);
  const dotOpacity =
    hour < country.sunrise - 1.5 || hour > country.sunset + 1.5 ? 0.35 : 1;
  const dotFill = isNight ? "#DCE6EE" : "var(--ember)";

  const item =
    hourly.find((h) => h.h === hour) ||
    hourly.reduce((closest, h) =>
      Math.abs(h.h - hour) < Math.abs(closest.h - hour) ? h : closest,
    );

  const riseH = Math.floor(country.sunrise);
  const riseM = Math.round((country.sunrise % 1) * 60);
  const setH = Math.floor(country.sunset);
  const setM = Math.round((country.sunset % 1) * 60);

  const formatScrubLabel = (h) => {
    if (h === 0) return "12:00 AM";
    if (h < 12) return `${h}:00 AM`;
    if (h === 12) return "12:00 PM";
    return `${h - 12}:00 PM`;
  };

  const conditionLabel = isNight
    ? "Clear Night"
    : hour > 15 && hour < 19
      ? "Golden Hour"
      : country.condition || "Partly Cloudy";

  return (
    <div
      className="sky"
      style={{
        background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.bot} 100%)`,
      }}
    >
      <div
        className="sky-stars"
        ref={starsRef}
        style={{ opacity: isNight ? 1 : 0 }}
      >
        {stars.map((s, i) => (
          <span
            key={i}
            style={{ left: s.left, top: s.top, opacity: s.opacity }}
          />
        ))}
      </div>

      <div className="arc-wrap">
        <svg viewBox="0 0 600 168" preserveAspectRatio="none">
          <path
            d="M 10 150 Q 300 -40 590 150"
            fill="none"
            stroke="rgba(234,241,245,0.18)"
            strokeWidth="1.5"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
          <circle
            cx={dotX}
            cy={dotY}
            r="9"
            fill={dotFill}
            opacity={dotOpacity}
          />
        </svg>
        <div className="horizon-label rise mono">
          RISE {String(riseH).padStart(2, "0")}:{String(riseM).padStart(2, "0")}
        </div>
        <div className="horizon-label set mono">
          SET {String(setH).padStart(2, "0")}:{String(setM).padStart(2, "0")}
        </div>
      </div>

      <div className="hero-readout">
        <div className="temp-block">
          <div className="temp-num display">
            {item ? displayTemp(item.tempC) : "--"}
          </div>
          <div className="temp-unit">&deg;{country.unitTemp}</div>
        </div>
        <div className="cond-block">
          <div className="cond-label">{conditionLabel}</div>
          <div className="cond-hilo mono">
            <span className="hi">H {displayTemp(country.tempMax)}&deg;</span>{" "}
            &nbsp;{" "}
            <span className="lo">L {displayTemp(country.tempMin)}&deg;</span>
          </div>
        </div>
      </div>

      <div className="scrub-row">
        <label>
          Drag to preview the day &mdash; <span>{formatScrubLabel(hour)}</span>
        </label>
        <input
          type="range"
          min="0"
          max="23"
          value={hour}
          onChange={(e) => setHour(parseInt(e.target.value, 10))}
        />
      </div>

      <div className="hourly">
        {hourly.map((h) => {
          const label =
            h.h === 0
              ? "12am"
              : h.h < 12
                ? `${h.h}am`
                : h.h === 12
                  ? "12pm"
                  : `${h.h - 12}pm`;
          return (
            <div
              key={h.h}
              className={`hour-cell${h.h === hour ? " active" : ""}`}
              onClick={() => setHour(h.h)}
            >
              <div className="hour-time mono">{label}</div>
              <div className="hour-temp mono">{displayTemp(h.tempC)}&deg;</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Sky;
