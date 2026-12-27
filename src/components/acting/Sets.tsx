import { useCurrentFrame } from "remotion";
import { dark, milk, coral, gold, count, teal } from "./Direction";

function Lamp({ x, y }: { x: number; y: number }) {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} 0) rotate(${Math.sin(x + f * 0.034) * 1.4})`}>
      <path d={`M0 -330V${y}`} stroke={dark} strokeWidth="11" />
      <g transform={`translate(0 ${y})`}>
        <path d="M-78 25L-263 684H263L78 25" fill="#ffcd70" opacity=".09" />
        <circle cy="49" r="235" fill="url(#halo)" />
        <rect
          x="-26"
          y="-63"
          width="52"
          height="53"
          fill={gold}
          stroke={dark}
          strokeWidth="8"
          rx="8"
        />
        <path
          d="M-104 26Q-90 -36 0 -36Q90 -36 104 26Z"
          fill={coral}
          stroke={dark}
          strokeWidth="9"
        />
        <ellipse
          cy="30"
          rx="104"
          ry="19"
          fill="#ffb63a"
          stroke={dark}
          strokeWidth="8"
        />
        <ellipse cy="31" rx="72" ry="13" fill="#fff8d4" />
        <path
          d="M-70 5Q-54 -15 -29 -17"
          stroke={milk}
          strokeWidth="8"
          fill="none"
        />
      </g>
    </g>
  );
}
export function NightRoom() {
  const f = useCurrentFrame();
  return (
    <>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#292454" />
          <stop offset=".55" stopColor="#6f58ae" />
          <stop offset="1" stopColor="#ff9c83" />
        </linearGradient>
        <pattern
          id="windows"
          width="52"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <rect width="18" height="32" rx="3" fill="#9397ff" opacity=".28" />
          <rect
            x="26"
            width="15"
            height="32"
            rx="3"
            fill="#ffe3a0"
            opacity=".58"
          />
        </pattern>
        <linearGradient id="wall" x2="1" y2=".3">
          <stop stopColor="#61345a" />
          <stop offset="1" stopColor="#25214b" />
        </linearGradient>
      </defs>
      <rect x="-440" y="-400" width="2050" height="2800" fill="url(#wall)" />
      <rect
        x="29"
        y="90"
        width="1000"
        height="1126"
        rx="50"
        stroke={dark}
        strokeWidth="32"
        fill="url(#sky)"
      />
      <circle cx="828" cy="566" r="157" fill="url(#halo)" />
      <circle cx="828" cy="566" r="66" fill="#ffe4ad" />
      {count(32).map((i) => (
        <circle
          key={i}
          cx={55 + ((i * 137) % 923)}
          cy={110 + ((i * 367) % 640)}
          r={1.8 + (i % 4)}
          opacity={0.6 + 0.3 * Math.sin(f / 13 + i)}
          fill="#fff"
        />
      ))}
      <g transform={`translate(${Math.sin(f * 0.012) * 13} 0)`}>
        {count(9).map((i) => {
          const y = 668 + ((i * 313) % 210);
          return (
            <g key={i} transform={`translate(${44 + i * 108} ${y})`}>
              <path d="M40 0V-79M23 -32H62" stroke="#2c2b5a" strokeWidth="6" />
              <circle cx="40" cy="-79" r="5" fill={coral} />
              <rect
                width="115"
                height="410"
                fill={i % 2 ? "#434778" : "#38355e"}
              />
              <rect
                x="7"
                y="12"
                width="101"
                height="368"
                fill="url(#windows)"
              />
            </g>
          );
        })}
      </g>
      <path
        d="M35 1110H1006M283 90V1109M772 90V1109M34 466H1011"
        stroke="#221d43"
        strokeWidth="25"
      />
      <path
        d="M38 1123H1024M295 482V1084M784 482V1084"
        stroke="#ac85cc"
        strokeWidth="5"
      />
      {[-1, 1].map((i) => (
        <g
          key={i}
          transform={`translate(${i < 0 ? 0 : 1080} 0) scale(${-i} 1)`}
        >
          <path
            d="M-300 -200H271Q212 499 95 879L192 1233H-300Z"
            stroke={dark}
            strokeWidth="11"
            fill="#302958"
          />
          <path
            d="M61 -99Q108 502 75 844M222 -60Q174 607 91 850"
            stroke="#4d437c"
            strokeWidth="29"
            fill="none"
          />
          <path
            d="M-11 840L114 865L104 907L-10 891"
            fill={gold}
            stroke={dark}
            strokeWidth="8"
          />
        </g>
      ))}
      <Lamp x={123} y={493} />
      <g transform="translate(958 1190)">
        {count(7).map((i) => (
          <path
            key={i}
            transform={`rotate(${i * 23 - 69 + Math.sin(f / 28 + i) * 2})`}
            d={`M0 0Q-70 -94 0 ${-202 - (i % 3) * 55}Q65 -106 0 0`}
            stroke={dark}
            strokeWidth="6"
            fill={i % 2 ? "#259d86" : "#49c49a"}
          />
        ))}
        <path
          d="M-112 -5H112L89 156H-89Z"
          fill="#ff9164"
          stroke={dark}
          strokeWidth="10"
        />
        <path d="M-101 23H106" stroke={dark} strokeWidth="10" />
      </g>
    </>
  );
}
export function Counter({
  y = 1355,
  kitchen = false,
}: {
  y?: number;
  kitchen?: boolean;
}) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect
        x="-450"
        y="0"
        width="1980"
        height="900"
        fill={kitchen ? "#cc6950" : "#744263"}
        stroke={dark}
        strokeWidth="14"
      />
      <path
        d="M-320 11H1480"
        stroke={kitchen ? "#ffb161" : "#da8482"}
        strokeWidth="10"
      />
      {count(10).map((i) => (
        <path
          key={i}
          d={`M${50 + i * 175 - 350} 24l${(i - 4) * 66} 730`}
          stroke={dark}
          strokeWidth="6"
          opacity=".24"
        />
      ))}
      <path
        d="M-320 170H1500V900H-320Z"
        fill="#261a39"
        stroke={dark}
        strokeWidth="14"
      />
    </g>
  );
}
export function Pizzeria() {
  const f = useCurrentFrame();
  return (
    <>
      <defs>
        <pattern
          id="brick"
          patternUnits="userSpaceOnUse"
          width="256"
          height="126"
        >
          <rect width="256" height="126" fill="#54223a" />
          <path
            d="M5 4H251V59H5ZM-57 67H121V122H-57ZM130 67H320V122H130Z"
            fill="#a43f3e"
          />
          <path
            d="M14 11H238M142 75H253"
            stroke="#de6a45"
            strokeWidth="5"
            opacity=".6"
          />
        </pattern>
        <radialGradient id="fire">
          <stop stopColor="#fff5a0" />
          <stop offset=".6" stopColor="#ff8821" />
          <stop offset="1" stopColor="#9a2d32" />
        </radialGradient>
        <pattern
          id="check"
          width="86"
          height="86"
          patternUnits="userSpaceOnUse"
        >
          <rect width="86" height="86" fill="#ffdb9d" />
          <path d="M0 0H43V43H0ZM43 43H86V86H43Z" fill="#d93536" />
        </pattern>
      </defs>
      <rect x="-300" y="-300" width="1780" height="2600" fill="url(#brick)" />
      <path d="M-310 0H1400V1120H-310Z" fill="#241730" opacity=".37" />
      <path
        d="M-300 720H1400V814H-300Z"
        stroke={dark}
        strokeWidth="10"
        fill="url(#check)"
      />
      <path
        d="M212 1280V961A338 338 0 0 1 888 961V1280Z"
        stroke={dark}
        strokeWidth="27"
        fill="url(#fire)"
      />
      {count(13).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 15 - 90} 550 961)`}
          d="M505 625L492 534H608L595 625Z"
          fill={i % 2 ? "#ffab5e" : "#e57c42"}
          stroke={dark}
          strokeWidth="8"
        />
      ))}
      <circle
        cx="540"
        cy="996"
        r="596"
        fill="url(#halo)"
        opacity={0.7 + 0.13 * Math.sin(f / 4)}
      />
      {count(8).map((i) => (
        <path
          key={i}
          transform={`translate(${275 + i * 75} 1260) scale(1 ${1 + 0.18 * Math.sin(f / 4 + i)})`}
          d="M-44 0Q-87 -120 15 -193Q6 -112 41 -91L59 -133Q79 -48 45 0Z"
          fill={i % 2 ? gold : "#ff6728"}
        />
      ))}
      <Lamp x={127} y={474} />
      <Lamp x={940} y={469} />
      <path
        d="M-212 159Q533 314 1292 150"
        stroke={dark}
        strokeWidth="10"
        fill="none"
      />
      {count(13).map((i) => (
        <g
          key={i}
          transform={`translate(${i * 94 - 30} ${234 - (i - 6) ** 2 * 1.5})`}
        >
          <circle cy="15" r="49" fill="url(#halo)" />
          <circle cy="15" r="12" fill={milk} />
        </g>
      ))}
    </>
  );
}
export function Sunburst({ warm = false }: { warm?: boolean }) {
  const f = useCurrentFrame();
  return (
    <>
      <defs>
        <radialGradient id="burst">
          <stop stopColor={warm ? "#ffcd46" : "#5642c6"} />
          <stop offset="1" stopColor={warm ? "#ee482f" : "#151831"} />
        </radialGradient>
      </defs>
      <rect x="-400" y="-500" width="2000" height="3100" fill="url(#burst)" />
      <g transform={`rotate(${f * 0.18} 540 935)`}>
        {count(27).map((i) => (
          <path
            key={i}
            d="M540 935L454 -1000H735Z"
            fill={warm ? "#c12244" : "#9991ff"}
            opacity=".13"
            transform={`rotate(${(i * 360) / 27} 540 935)`}
          />
        ))}
      </g>
      <rect width="1080" height="1920" fill="url(#dots)" opacity=".38" />
    </>
  );
}
export function Lab() {
  const f = useCurrentFrame();
  return (
    <>
      <defs>
        <linearGradient id="room" x2="0" y2="1">
          <stop stopColor="#181c44" />
          <stop offset=".55" stopColor="#37477c" />
          <stop offset="1" stopColor="#10152d" />
        </linearGradient>
        <pattern
          id="floor"
          width="87"
          height="87"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M87 0H0V87"
            stroke="#858dc6"
            strokeWidth="2"
            opacity=".22"
            fill="none"
          />
        </pattern>
      </defs>
      <rect x="-320" y="-320" width="1720" height="2690" fill="url(#room)" />
      <rect width="1080" height="1920" fill="url(#floor)" />
      {[-1, 1].map((i) => (
        <g
          key={i}
          transform={`translate(${i < 0 ? 0 : 1080} 0) scale(${-i} 1)`}
        >
          <path
            d="M-7 1560H48V596Q48 540 150 540H202"
            stroke={dark}
            strokeWidth="35"
            fill="none"
          />
          <path
            d="M-7 1560H48V596Q48 540 150 540H202"
            stroke="#525391"
            strokeWidth="19"
            fill="none"
          />
          <path
            d="M-7 1560H48V596Q48 540 150 540H202"
            stroke={teal}
            strokeWidth="7"
            strokeDasharray="46 136"
            strokeDashoffset={-f * 3}
            fill="none"
          />
          {count(8).map((j) => (
            <rect
              key={j}
              x="22"
              y={675 + j * 110}
              width="50"
              height="18"
              rx="4"
              stroke={dark}
              strokeWidth="6"
              fill="#716eb3"
            />
          ))}
        </g>
      ))}
    </>
  );
}
