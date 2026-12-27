import { useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import { gradient, glass, mint, orange, pop, pos, ramp, violet } from "./theme";
import { AnimatedText } from "./AnimatedText";
import { AnimatedConnection, type Point } from "./Connection";
import type { SceneProps } from "./types";
export function Heading({
  top,
  bottom,
  size = 110,
}: {
  top: string;
  bottom: string;
  size?: number;
}) {
  return (
    <div style={pos(310)}>
      <AnimatedText size={Math.min(size, 1150 / top.length)} delay={-6}>
        {top}
      </AnimatedText>
      <AnimatedText size={Math.min(size + 7, 1150 / bottom.length)} accent>
        {bottom}
      </AnimatedText>
    </div>
  );
}
export function Progress({
  value,
  color = gradient,
}: {
  value: number;
  color?: string;
}) {
  return (
    <div style={{ background: "#ffffff20", borderRadius: 15 }}>
      <div
        style={{
          height: 13,
          width: 100 * value + "%",
          background: color,
          borderRadius: 15,
        }}
      />
    </div>
  );
}
export function Counter({
  to,
  start = 0,
  span = 30,
}: {
  to: number;
  start?: number;
  span?: number;
}) {
  return (
    <>
      {Math.round(
        to * ramp(useCurrentFrame(), start, start + span),
      ).toLocaleString("en-IN")}
    </>
  );
}
export function Chart({ values }: { values: number[] }) {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {values.map((v, i) => (
        <Progress
          key={i}
          value={(v / Math.max(1, ...values)) * ramp(f, i * 5, i * 5 + 23)}
        />
      ))}
    </div>
  );
}
export function Cursor({ at = 0 }: { at?: number }) {
  const p = pop(useCurrentFrame() - at);
  return (
    <svg
      viewBox="0 0 80 90"
      style={{
        width: 86,
        translate: (1 - p) * 100 + "px " + (1 - p) * 100 + "px",
        filter: "drop-shadow(0 6px 9px #080520)",
      }}
    >
      <path
        d="M8 6L71 50L42 53L26 79Z"
        fill="white"
        stroke="#291435"
        strokeWidth="5"
      />
    </svg>
  );
}
export function Notification({
  children,
  at = 0,
  color = mint,
}: {
  children: ReactNode;
  at?: number;
  color?: string;
}) {
  return (
    <div
      style={{
        ...glass(color),
        color,
        padding: "23px 28px",
        fontSize: 39,
        scale: pop(useCurrentFrame() - at),
      }}
    >
      {children}
    </div>
  );
}
export function Mockup({
  children,
  mobile = false,
}: {
  children: ReactNode;
  mobile?: boolean;
}) {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        ...glass(),
        background: "linear-gradient(145deg,#27233f,#121327)",
        padding: 32,
        borderRadius: mobile ? 60 : 34,
        translate: "0 " + 8 * Math.sin(f / 14) + "px",
      }}
    >
      <div
        style={{
          height: 14,
          width: mobile ? 115 : 65,
          margin: mobile ? "0 auto 38px" : "0 0 30px",
          background: mobile ? "#0b0a19" : gradient,
          borderRadius: 20,
        }}
      />
      {children}
    </div>
  );
}
export function CodeEditor({ line, at = 0 }: { line: string; at?: number }) {
  const f = useCurrentFrame();
  return (
    <Mockup>
      <div
        style={{
          color: mint,
          fontFamily: "monospace",
          textAlign: "left",
          fontSize: 35,
          whiteSpace: "pre-wrap",
        }}
      >
        {line.slice(0, Math.ceil(line.length * ramp(f, at, at + 30)))}
        <span style={{ opacity: f % 24 < 14 ? 1 : 0 }}>▌</span>
      </div>
    </Mockup>
  );
}
export function Arrow({
  a,
  b,
  at = 0,
  color = orange,
}: {
  a: Point;
  b: Point;
  at?: number;
  color?: string;
}) {
  const f = useCurrentFrame();
  return (
    <>
      <AnimatedConnection
        a={a}
        b={b}
        color={color}
        progress={f < at ? [] : [((f - at) % 34) / 34]}
      />
      <div
        style={{
          ...pos(b[1] - 10, 22, b[0]),
          height: 22,
          borderTop: "7px solid " + color,
          borderRight: "7px solid " + color,
          rotate: Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 4 + "rad",
        }}
      />
    </>
  );
}
export function MessageQueue({
  items,
  active,
  at = 0,
}: {
  items: string[];
  active: number;
  at?: number;
}) {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {items.map((item, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            ...glass(active === i ? mint : violet),
            borderRadius: 19,
            padding: "22px 0",
            color: active === i ? mint : "white",
            fontSize: 35,
            scale: pop(f - at - i * 4),
          }}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
export function Starter({ meta, scene, duration }: SceneProps) {
  const f = useCurrentFrame();
  return (
    <>
      <Heading top={meta.title.toUpperCase()} bottom={scene.id.toUpperCase()} />
      <div style={pos(738)}>
        <Mockup>
          <MessageQueue
            items={["01", "02", "03", "04"]}
            active={Math.floor(f / 25) % 4}
          />
          <div style={{ margin: "76px 0" }}>
            <Chart values={[3, 7, 10]} />
          </div>
          <Progress value={f / duration} />
        </Mockup>
      </div>
    </>
  );
}
