import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { Scene, Beat } from "../types";
import { pop, ramp } from "../theme";

const idle: Beat = { at: 0, mood: "calm", speak: false, look: 0, tilt: 0 };
export function performanceAt(scene: Scene, frame: number) {
  const beats = scene.beats ?? [];
  const index = beats.filter((b) => b.at <= frame).length - 1;
  const active = beats[index] ?? idle,
    prev = beats[index - 1] ?? active;
  const age = frame - active.at;
  const t = pop(age);
  const mouth = active.speak ? (scene.mouth?.[frame] ?? 0) / 100 : 0;
  return {
    ...active,
    age,
    mouth,
    look: prev.look + (active.look - prev.look) * Math.min(t, 1),
    tilt: prev.tilt + (active.tilt - prev.tilt) * t,
  };
}
export type Performance = ReturnType<typeof performanceAt>;
export const acting = (
  mood: string,
  age: number,
  look = 0,
  tilt = 0,
  mouth = 0,
): Performance => ({ ...idle, mood, age, look, tilt, mouth });
export const smooth = (f: number, a: number, b: number) => {
  const t = ramp(f, a, b);
  return t * t * (3 - 2 * t);
};
export const impact = (f: number) =>
  f < 0 ? 0 : Math.sin(Math.min(1, f / 12) * Math.PI) * Math.exp(-f / 13);
export const count = (n: number) => Array.from({ length: n }, (_, i) => i);
export const dark = "#15132b",
  milk = "#fff1ca",
  gold = "#ffc136",
  coral = "#ff4e46",
  teal = "#54efc4";
export function Camera({
  x = 540,
  y = 960,
  zoom = 1,
  shake = 0,
  roll = 0,
  children,
}: {
  x?: number;
  y?: number;
  zoom?: number;
  shake?: number;
  roll?: number;
  children: ReactNode;
}) {
  const f = useCurrentFrame();
  return (
    <g
      transform={`translate(${540 + shake * Math.sin(f * 2.5)} ${960 + shake * Math.cos(f * 1.7)}) rotate(${roll}) scale(${zoom}) translate(${-x} ${-y})`}
    >
      {children}
    </g>
  );
}
export function Stage({ children }: { children: ReactNode }) {
  const f = useCurrentFrame();
  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        background: dark,
        fontFamily: '"Avenir Next",Arial,sans-serif',
        fontWeight: 900,
      }}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="shade" x2="0" y2="1">
          <stop stopColor="#090921" stopOpacity=".47" />
          <stop offset=".16" stopColor="#090921" stopOpacity="0" />
          <stop offset=".7" stopColor="#090921" stopOpacity="0" />
          <stop offset=".81" stopColor="#090921" stopOpacity=".94" />
          <stop offset="1" stopColor="#07071b" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#ffdd76" stopOpacity=".65" />
          <stop offset="1" stopColor="#ffb043" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="dots"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(25)"
        >
          <circle cx="3" cy="3" r="2.5" fill="#141026" />
        </pattern>
      </defs>
      {children}
      <rect
        width="1080"
        height="1920"
        fill="url(#shade)"
        pointerEvents="none"
      />
      {count(22).map((j) => (
        <circle
          key={j}
          cx={(j * 593 + Math.sin(f / 35 + j) * 20) % 1080}
          cy={1850 - ((j * 271 + f * (1 + (j % 3)) * 0.48) % 1850)}
          r={1.8 + (j % 4)}
          fill="#ffedb9"
          opacity={0.2 + 0.14 * Math.sin(f / 10 + j)}
        />
      ))}
    </svg>
  );
}
export function Letter({
  x = 518,
  y,
  size,
  children,
  fill = milk,
  outline = 0,
  width,
  italic = false,
}: {
  x?: number;
  y: number;
  size: number;
  children: ReactNode;
  fill?: string;
  outline?: number;
  width?: number;
  italic?: boolean;
}) {
  return (
    <text
      transform={`translate(${x} ${y}) skewX(${italic ? -7 : 0})`}
      fontSize={size}
      fontWeight={900}
      textAnchor="middle"
      fill={fill}
      stroke={outline ? dark : "none"}
      strokeWidth={outline}
      paintOrder="stroke"
      textLength={width}
      lengthAdjust="spacingAndGlyphs"
    >
      {children}
    </text>
  );
}
export function Heading({
  kicker,
  title,
  at = 0,
  color = gold,
  width = 800,
}: {
  kicker: string;
  title: string;
  at?: number;
  color?: string;
  width?: number;
}) {
  const f = useCurrentFrame() - at,
    entry = interpolate(f, [0, 5, 10], [0.9, 1.04, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const tab = Math.min(828, kicker.length * 28 + 95);
  return (
    <g
      transform={`translate(520 ${370 - 12 * impact(f)}) rotate(-4) scale(${entry})`}
    >
      <path
        d={`M${-tab / 2 + 15} -124h${tab}l-22 78h${-tab}Z`}
        fill={dark}
        stroke={dark}
        strokeWidth="12"
      />
      <path d={`M${-tab / 2 + 9} -132h${tab}l-22 78h${-tab}Z`} fill={milk} />
      <Letter x={-3} y={-76} size={49} width={tab - 65} fill={dark} italic>
        {kicker}
      </Letter>
      <g transform="translate(0 18)">
        <Letter
          x={0}
          y={83}
          width={width}
          size={149}
          outline={25}
          italic
          fill={dark}
        >
          {title}
        </Letter>
        <Letter
          x={0}
          y={70}
          width={width}
          size={149}
          outline={18}
          italic
          fill={color}
        >
          {title}
        </Letter>
      </g>
    </g>
  );
}
export function Spark({
  x,
  y,
  scale = 1,
  color = milk,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
}) {
  const f = useCurrentFrame();
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${10 * Math.sin(f / 8 + x)}) scale(${scale * (1 + 0.24 * Math.cos(f / 7 + y))})`}
      d="M0 -42 Q4 -5 30 0Q5 5 0 42Q-5 5 -30 0Q-4 -5 0 -42"
      fill={color}
    />
  );
}
