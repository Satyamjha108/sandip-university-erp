import { useId } from "react";

export function AttendanceRing({ value, label = "Overall Attendance", size = 122 }) {
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  const titleId = useId();
  const isSafe = clamped >= 75;

  return (
    <figure className="ring-figure">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-labelledby={titleId}
        className="ring-svg"
      >
        <title id={titleId}>{`${label}: ${clamped}%`}</title>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--track-bg)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isSafe ? "var(--sage)" : "var(--accent)"}
          strokeWidth={stroke}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          dominantBaseline="central"
          className="ring-value"
        >
          {clamped}%
        </text>
        <text
          x="50%"
          y="67%"
          textAnchor="middle"
          dominantBaseline="central"
          className="ring-sub"
        >
          {isSafe ? "≥ 75% OK" : "Low"}
        </text>
      </svg>
      <figcaption className="sr">{`${label}: ${clamped}% (minimum required 75%)`}</figcaption>
    </figure>
  );
}

export function SgpaChart({ data }) {
  const titleId = useId();
  const width = 340;
  const height = 148;
  const padX = 28;
  const padTop = 22;
  const padBottom = 28;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;
  const minVal = 6.5;
  const maxVal = 10;

  const points = data.map((item, idx) => {
    const x = padX + (data.length === 1 ? chartW / 2 : (idx / (data.length - 1)) * chartW);
    const y = padTop + ((maxVal - item.sgpa) / (maxVal - minVal)) * chartH;
    return { ...item, x, y };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${padTop + chartH} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(" L ")} L ${points[points.length - 1].x},${padTop + chartH} Z`
      : "";

  return (
    <figure className="chart-figure">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby={titleId}
        className="sgpa-svg"
      >
        <title id={titleId}>Semester SGPA progression from Sem I to Sem IV</title>
        <line
          x1={padX}
          y1={padTop + chartH}
          x2={width - padX}
          y2={padTop + chartH}
          stroke="var(--line)"
          strokeWidth="1"
        />
        <path d={areaPath} fill="var(--accent-soft)" />
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          points={polyline}
        />
        {points.map((p) => (
          <g key={p.semester}>
            <rect
              x={p.x - 4}
              y={p.y - 4}
              width="8"
              height="8"
              fill="var(--bg-plane)"
              stroke="var(--accent)"
              strokeWidth="2"
            />
            <text x={p.x} y={p.y - 10} textAnchor="middle" className="chart-val">
              {p.sgpa.toFixed(2)}
            </text>
            <text x={p.x} y={height - 8} textAnchor="middle" className="chart-axis">
              {p.semester}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="sr">
        {data.map((d) => `${d.semester}: ${d.sgpa}`).join(", ")}
      </figcaption>
    </figure>
  );
}

export function QrCodeSvg({ seed = "SU-230105130048", size = 76 }) {
  const cells = 11;
  const grid = [];

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= cells - 3;
      const inBottomLeft = r >= cells - 3 && c < 3;
      let filled = false;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= cells - 3 ? r - (cells - 3) : r;
        const lc = c >= cells - 3 ? c - (cells - 3) : c;
        filled = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        const bit = ((hash >>> ((r * cells + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        filled = bit === 1;
      }
      if (filled) {
        grid.push(<rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      role="img"
      aria-label={`Verification QR code for ${seed}`}
      className="qr-svg"
    >
      <rect width={cells} height={cells} fill="#eae6dc" />
      <g fill="#11110e">{grid}</g>
    </svg>
  );
}
