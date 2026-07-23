function ArcGauge({ pct, color, size = 64, stroke = 6 }) {
  const r = size / 2 - stroke;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(234,241,245,0.1)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function CompassGauge({ deg, size = 64 }) {
  const r = size / 2 - 8;
  const rad = ((deg - 90) * Math.PI) / 180;
  const x2 = size / 2 + r * 0.8 * Math.cos(rad);
  const y2 = size / 2 + r * 0.8 * Math.sin(rad);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(234,241,245,0.15)"
        strokeWidth="1.5"
      />
      <text
        x={size / 2}
        y="10"
        textAnchor="middle"
        fontSize="7"
        fill="rgba(234,241,245,0.4)"
        fontFamily="IBM Plex Mono"
      >
        N
      </text>
      <line
        x1={size / 2}
        y1={size / 2}
        x2={x2}
        y2={y2}
        stroke="var(--tide)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={size / 2} cy={size / 2} r="2.5" fill="var(--mist)" />
    </svg>
  );
}

export { ArcGauge, CompassGauge };
