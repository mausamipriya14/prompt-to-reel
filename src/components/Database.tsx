import { orange } from "./theme";
export function DatabaseIcon({ color = orange }: { color?: string }) {
  return (
    <svg viewBox="0 0 200 180" width="100%" height="100%">
      {[90, 50, 10].map((y) => (
        <g key={y} transform={"translate(0 " + y + ")"} fill={color}>
          <path d="M25 26V58A75 23 0 0 0 175 58V26" opacity=".55" />
          <ellipse
            cx="100"
            cy="26"
            rx="75"
            ry="23"
            stroke="#ffffff99"
            strokeWidth="3"
          />
          <path
            d="M43 54Q60 62 88 63"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="152" cy="55" r="5" fill="white" />
        </g>
      ))}
    </svg>
  );
}
