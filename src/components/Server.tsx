import { useCurrentFrame } from "remotion";
import { mint } from "./theme";
export function ServerIcon() {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 200 180" width="100%" height="100%">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"translate(0 " + (i * 46 + 22) + ")"}>
          <rect
            x="16"
            width="168"
            height="40"
            rx="11"
            fill="#6444bc"
            stroke="#cebaff"
            strokeWidth="3"
          />
          <rect x="30" y="12" width="65" height="14" rx="7" fill="#211443" />
          <circle
            cx="157"
            cy="20"
            r="7"
            fill={mint}
            opacity={0.65 + 0.35 * Math.sin(f / 4 + i)}
          />
          <circle cx="134" cy="20" r="5" fill="white" />
        </g>
      ))}
    </svg>
  );
}
export function Users() {
  return (
    <svg viewBox="0 0 200 180" width="100%" height="100%">
      {[46, 154, 100].map((x) => (
        <g
          key={x}
          fill={x === 100 ? "#ffad79" : "#e56475"}
          stroke="#311b37"
          strokeWidth="6"
        >
          <circle cx={x} cy={x === 100 ? 49 : 70} r="31" />
          <path d={`M${x - 44} 150v-12a44 44 0 0 1 88 0v12Z`} />
        </g>
      ))}
    </svg>
  );
}
