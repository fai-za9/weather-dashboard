import { ArcGauge, CompassGauge } from "./GaugeCard";

function Instruments({ country }) {
  const uvColor =
    country.uv >= 8
      ? "var(--rose)"
      : country.uv >= 6
        ? "var(--ember)"
        : country.uv >= 3
          ? "var(--gold)"
          : "var(--mint)";

  const uvLabel =
    country.uv >= 8
      ? "Very High"
      : country.uv >= 6
        ? "High"
        : country.uv >= 3
          ? "Moderate"
          : "Low";

  return (
    <div className="instruments">
      <div className="gauge-card" style={{ "--accent": "var(--tide)" }}>
        <CompassGauge deg={country.wind.deg} />
        <div className="label">Wind</div>
        <div className="value mono">
          {country.wind.value}{" "}
          <span style={{ fontSize: 11, opacity: 0.6 }}>{country.unitWind}</span>
        </div>
        <div className="sub">{country.wind.dir}</div>
      </div>

      <div className="gauge-card" style={{ "--accent": "var(--sky-blue)" }}>
        <ArcGauge pct={country.humidity / 100} color="var(--sky-blue)" />
        <div className="label">Humidity</div>
        <div className="value mono">{country.humidity}%</div>
        <div className="sub">relative</div>
      </div>

      <div className="gauge-card" style={{ "--accent": "var(--violet)" }}>
        <ArcGauge
          pct={Math.max(0, Math.min(1, (country.pressure - 980) / (1040 - 980)))}
          color="var(--violet)"
        />
        <div className="label">Pressure</div>
        <div className="value mono">{country.pressure}</div>
        <div className="sub">hPa</div>
      </div>

      <div className="gauge-card" style={{ "--accent": uvColor }}>
        <ArcGauge pct={country.uv / 11} color={uvColor} />
        <div className="label">UV Index</div>
        <div className="value mono">{country.uv}</div>
        <div className="sub">{uvLabel}</div>
      </div>
    </div>
  );
}

export default Instruments;
