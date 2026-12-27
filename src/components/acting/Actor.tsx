import { useCurrentFrame } from "remotion";
import { dark, milk, gold, impact, type Performance } from "./Direction";
import { pop, ramp } from "../theme";
type Point = [number, number];
type Props = {
  x: number;
  y: number;
  scale?: number;
  chef?: boolean;
  pose: Performance;
  left?: Point;
  right?: Point;
  lookDown?: number;
};
const skin = "#ed975d",
  light = "#ffc184",
  shadow = "#b84e35";
function Hair({ chef }: { chef: boolean }) {
  return (
    <>
      <path
        d="M-187 21Q-235 -81 -203 -173L-228 -171Q-204 -217 -171 -224Q-197 -253 -161 -279Q-130 -236 -74 -269Q40 -362 155 -275L131 -268Q226 -237 206 -159L229 -170Q227 -110 182 12L162 -59Q144 -87 154 -146C104 -102 7 -84 -35 -132Q-92 -80 -136 -77L-122 -120Q-165 -102 -165 5Z"
        fill="#241a34"
        stroke={dark}
        strokeWidth="10"
      />
      <path
        d="M-190 -165Q-123 -187 -45 -246Q61 -318 136 -253Q70 -271 26 -245Q125 -243 168 -182Q64 -240 -12 -189L30 -229Q-89 -143 -149 -140L-124 -173Z"
        fill="#4a3654"
      />
      <path
        d="M-165 -206Q-90 -230 -54 -259Q36 -321 107 -286M157 -238Q196 -215 196 -180"
        stroke="#ff9962"
        strokeWidth="6"
        fill="none"
      />
      {chef && (
        <g transform="rotate(-7 0 -197)">
          <path
            d="M-164 -153L-173 -231C-273 -254 -234 -396 -119 -365C-92 -465 72 -465 113 -369C242 -400 264 -257 160 -239L157 -161Q-6 -206 -164 -153Z"
            fill="#fff7dc"
            stroke={dark}
            strokeWidth="10"
          />
          <path
            d="M-196 -336Q-222 -256 -139 -265Q-7 -297 161 -268Q213 -286 200 -330Q265 -268 160 -231L157 -161Q3 -206 -164 -153L-170 -233Q-248 -248 -196 -336"
            fill="#c4cbe5"
          />
          <path
            d="M-168 -229Q-10 -273 160 -235M-72 -320L-58 -260M71 -312L56 -254"
            stroke={dark}
            strokeWidth="8"
            fill="none"
          />
        </g>
      )}
    </>
  );
}
function Expression({
  pose,
  chef,
  lookDown,
}: {
  pose: Performance;
  chef: boolean;
  lookDown: number;
}) {
  const f = useCurrentFrame(),
    { mood: m, look, mouth, age } = pose;
  const amazed = m === "shock",
    nervous = m === "worry" || m === "doubt",
    angry = m === "annoyed",
    happy = ["joy", "wink", "relief"].includes(m);
  const blink = (f + (chef ? 33 : 14)) % 103;
  const opening =
    m === "sleep" || m === "relief"
      ? 0
      : blink < 6
        ? Math.abs(3 - blink) / 3
        : 1;
  const dy = amazed ? -6 : nervous ? -3 : 0;
  const w = amazed ? 21 : happy ? 50 : 32,
    h = amazed ? 34 : happy ? 26 : 5;
  return (
    <g transform={`translate(${look * 17} ${dy + lookDown * 7})`}>
      {[-1, 1].map((i) => {
        const lift =
          (nervous && i === -1 ? -16 : 0) +
          (amazed ? -19 : angry ? 11 : 0) -
          impact(age) * 14;
        const closed = (m === "wink" && i === 1) || opening < 0.4;
        const cx = i * 82,
          cy = 4;
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <ellipse
              cx={i * 23}
              cy="57"
              rx="36"
              ry="15"
              fill="#ea5850"
              opacity=".5"
            />
            {closed ? (
              <path
                d={m === "sleep" ? "M-42 0Q0 31 42 0" : "M-39 10Q0 -27 39 10"}
                fill="none"
                stroke={dark}
                strokeWidth="11"
              />
            ) : (
              <g
                transform={`scale(1 ${opening * (amazed ? 1.13 : angry ? 0.72 : 1)})`}
              >
                <ellipse
                  rx="48"
                  ry="54"
                  fill="#fffdf1"
                  stroke={dark}
                  strokeWidth="6"
                />
                <g
                  transform={`translate(${look * 16 - i * 6} ${7 + lookDown * 11})`}
                >
                  <ellipse
                    rx={amazed ? 14 : 26}
                    ry={amazed ? 19 : 34}
                    fill={dark}
                  />
                  <ellipse
                    cy={16}
                    rx={amazed ? 7 : 16}
                    ry={amazed ? 3 : 8}
                    fill="#88514a"
                  />
                  <circle cx="-7" cy="-11" r={amazed ? 5 : 9} fill="white" />
                  <circle cx="9" cy="3" r="4" fill="white" />
                </g>
              </g>
            )}
            {!chef && (
              <>
                <rect
                  x="-69"
                  y="-61"
                  width="138"
                  height="122"
                  rx="44"
                  fill="#7be7ff"
                  fillOpacity=".08"
                  stroke={dark}
                  strokeWidth="11"
                />
                <path
                  d="M-42 -45L-55 -31M-21 -47L-54 -7"
                  stroke="white"
                  strokeWidth="6"
                  opacity=".58"
                />
              </>
            )}
            <path
              d={`M-40 0Q0 -15 40 0`}
              transform={`translate(0 ${-79 + lift}) rotate(${(angry ? -27 : nervous ? 23 : happy ? 6 : 0) * i})`}
              fill="none"
              stroke={dark}
              strokeWidth="16"
            />
          </g>
        );
      })}
      {!chef && (
        <path
          d="M-14 -5Q0 -16 14 -5M-151 -13L-187 -26M151 -13L187 -26"
          stroke={dark}
          strokeWidth="10"
          fill="none"
        />
      )}
      <path
        d="M-6 11Q-4 29 -16 37Q-1 48 14 38"
        fill="#df7547"
        stroke="#9d4936"
        strokeWidth="5"
      />
      <g transform={`translate(0 ${chef ? 111 : 91})`}>
        {mouth > 0.05 || amazed || happy ? (
          <g transform={`scale(${w / 46} ${(h + mouth * 27) / 30})`}>
            <path
              d="M-46 -11Q0 -4 46 -11Q41 41 0 41Q-41 41 -46 -11Z"
              fill="#571e30"
              stroke={dark}
              strokeWidth="7"
            />
            <path d="M-26 28Q-4 10 23 26Q4 44 -26 28" fill="#ff7881" />
            {!amazed && (
              <path d="M-39 -7Q0 -1 39 -7L32 7Q0 13 -32 7Z" fill="#fff9e3" />
            )}
          </g>
        ) : (
          <path
            d={nervous || angry ? "M-31 8Q-4 -15 31 9" : "M-28 1Q0 19 28 1"}
            stroke={dark}
            strokeWidth="8"
            fill="none"
          />
        )}
      </g>
      {chef && (
        <path
          d="M0 64C-28 31 -62 94 -98 58Q-78 126 0 89Q78 126 98 58C62 94 28 31 0 64"
          fill="#322035"
          stroke={dark}
          strokeWidth="6"
        />
      )}
      {(nervous || amazed) && (
        <g
          transform={`translate(162 ${-78 + (age % 41) * 1.9}) scale(${pop(age)})`}
        >
          <path
            d="M0 -38Q-42 12 -14 26Q21 47 20 8Z"
            fill="#61d7fd"
            stroke={dark}
            strokeWidth="6"
          />
          <path d="M-10 2L-12 10" stroke="white" strokeWidth="6" />
        </g>
      )}
    </g>
  );
}
function Sleeve({
  side,
  hand,
  coat,
}: {
  side: number;
  hand: Point;
  coat: string;
}) {
  const [x, y] = hand;
  const d = `M${side * 137} 257Q${side * 252} ${Math.max(292, y + 83)} ${x} ${y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={dark} strokeWidth="104" />
      <path d={d} fill="none" stroke={coat} strokeWidth="83" />
      <path
        d={d}
        fill="none"
        stroke="#fff"
        opacity=".15"
        strokeWidth="13"
        transform="translate(0 -22)"
      />
      <g transform={`translate(${x} ${y}) rotate(${side * 20})`}>
        <ellipse rx="47" ry="46" fill={skin} stroke={dark} strokeWidth="8" />
        <path d="M-33 5Q-34 -36 2 -38Q34 -37 39 -6Q5 -17 -33 5" fill={light} />
        <path
          d="M-18 11Q-4 2 11 13M-17 25Q-2 17 12 26"
          stroke={shadow}
          fill="none"
          strokeWidth="5"
        />
      </g>
    </g>
  );
}
// Coordinates are relative to the actor's eyes. Hands move independently of the head.
export function Actor({
  x,
  y,
  scale = 1,
  chef = false,
  pose,
  left = [-177, 375],
  right = [177, 375],
  lookDown = 0,
}: Props) {
  const f = useCurrentFrame(),
    bob = Math.sin((f + (chef ? 7 : 0)) * 0.11) * 4,
    coat = chef ? "#eee8dc" : "#6f56e7";
  const jump = impact(pose.age) * (pose.mood === "shock" ? 34 : 12);
  const turn = pose.look * 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g transform={`translate(0 ${bob - jump * 0.3})`}>
        <path
          d="M-184 484L-183 262Q-180 189 -75 177H75Q180 189 183 262L184 484Z"
          fill={coat}
          stroke={dark}
          strokeWidth="11"
        />
        <path
          d="M-177 270L-111 376L-22 394L177 302L177 484H-177"
          fill={chef ? "#b3b3c5" : "#422c98"}
        />
        <path
          d="M-68 134H68V204Q0 261 -68 204Z"
          fill={shadow}
          stroke={dark}
          strokeWidth="9"
        />
        {chef ? (
          <>
            <path
              d="M-90 184L-77 298H77L90 184M-122 475L-114 292H114L122 475"
              fill="#e54737"
              stroke={dark}
              strokeWidth="11"
            />
            <path
              d="M-104 339H106"
              stroke={milk}
              strokeWidth="10"
              strokeDasharray="20 12"
            />
          </>
        ) : (
          <>
            <path
              d="M-117 180Q-203 139 -164 246L-4 294L155 241Q198 158 116 180L0 235Z"
              fill="#927bfd"
              stroke={dark}
              strokeWidth="10"
            />
            {[-1, 1].map((i) => (
              <path
                key={i}
                d={`M${i * 39} 278l${i * 6} ${65 + i * 16}`}
                stroke={milk}
                strokeWidth="7"
              />
            ))}
            <path
              d="M-116 395L-84 363H84L116 395"
              stroke={dark}
              strokeWidth="8"
              fill="none"
            />
          </>
        )}
      </g>
      <g
        transform={`translate(${turn} ${bob - jump}) rotate(${pose.tilt + 1.4 * Math.sin(f / 17)})`}
      >
        {[-1, 1].map((i) => (
          <g key={i}>
            <ellipse
              cx={i * 183}
              cy="25"
              rx="39"
              ry="49"
              fill={skin}
              stroke={dark}
              strokeWidth="9"
            />
            <circle cx={i * 191} cy="27" r="17" fill={shadow} />
          </g>
        ))}
        <path
          d="M-181 -98Q-193 -225 0 -228Q193 -225 181 -98L178 48C176 207 -169 222 -178 49Z"
          fill={skin}
          stroke={dark}
          strokeWidth="11"
        />
        <path
          d="M-168 -69Q-174 -173 -29 -177L154 -156L166 34C170 166 -121 188 -154 52Z"
          fill={light}
        />
        <path
          d="M-155 62Q-120 163 25 154"
          stroke="#ffce93"
          strokeWidth="7"
          fill="none"
        />
        <Hair chef={chef} />
        <Expression pose={pose} chef={chef} lookDown={lookDown} />
        {(pose.mood === "shock" || pose.mood === "annoyed") && (
          <g
            transform={`translate(-218 -145) scale(${pop(pose.age) * (0.92 + 0.12 * ramp(pose.age, 0, 12))})`}
            stroke={dark}
            strokeWidth="6"
            fill={gold}
          >
            <path d="M-10 -5L-62 -95L-18 -98Z" />
            <path d="M-25 29L-108 6L-89 -30Z" />
          </g>
        )}
      </g>
      <Sleeve side={-1} hand={left} coat={coat} />
      <Sleeve side={1} hand={right} coat={coat} />
    </g>
  );
}
