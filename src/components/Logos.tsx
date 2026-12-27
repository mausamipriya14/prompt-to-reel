import { useCurrentFrame } from "remotion";
import { red } from "./theme";
export function RedisIcon({ color = red }: { color?: string }) {
  const f = useCurrentFrame();
  return (
    <svg
      viewBox="0 0 200 180"
      width="100%"
      height="100%"
      style={{ filter: "drop-shadow(0 6px 15px " + color + "66)" }}
    >
      {[2, 1, 0].map((i) => (
        <g
          key={i}
          transform={
            "translate(0 " + (i * (35 + 3 * Math.sin(f / 13)) + 5) + ")"
          }
        >
          <path
            d="M9 40V56Q9 61 16 64L94 96Q100 99 106 96L184 64Q191 61 191 56V40Z"
            fill={color}
          />
          <path
            d="M9 40V56Q9 61 16 64L100 98V77Z"
            fill="#190022"
            opacity=".44"
          />
          <path
            d="M13 36L94 4Q100 2 106 4L187 36Q196 40 187 45L106 78Q100 81 94 78L13 45Q4 40 13 36"
            fill={color}
            stroke="#ffffff77"
            strokeWidth="1.5"
          />
          {i === 0 && (
            <g fill="white">
              <ellipse cx="60" cy="42" rx="18" ry="8" />
              <path d="M90 13L98 21L119 21L104 26L109 34L90 29L73 33L79 25L65 20L84 21ZM77 54L127 46L107 68Z" />
              <path d="M121 37L146 27L170 37L146 47Z" fill="#341933" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

export function KafkaIcon({ color = "#fff" }: { color?: string }) {
  const f = useCurrentFrame();
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 180 210"
      style={{ filter: "drop-shadow(0 0 12px #ab72ff88)" }}
    >
      {[
        [65, 28],
        [65, 182],
        [137, 60],
        [137, 150],
      ].map(([x, y], i) => (
        <g key={i} stroke={color} strokeWidth="12">
          <path d={`M65 105L${x} ${y}`} />
          <circle
            cx={x}
            cy={y}
            r={18 + 1.6 * Math.sin(f / 9 + i)}
            fill="#221637"
          />
        </g>
      ))}
      <circle
        cx={65}
        cy={105}
        r={30}
        stroke={color}
        strokeWidth={15}
        fill="#211635"
      />
    </svg>
  );
}
