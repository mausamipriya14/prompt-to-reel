import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { ReactNode } from "react";
import { ink, ramp, pop } from "./theme";
export function AnimatedText({
  children,
  delay = 0,
  size = 112,
  accent = false,
}: {
  children: ReactNode;
  delay?: number;
  size?: number;
  accent?: boolean;
}) {
  const p = pop(useCurrentFrame() - delay);
  return (
    <div
      style={{
        fontSize: size,
        letterSpacing: -size * 0.054,
        lineHeight: 1.04,
        fontWeight: 1000,
        translate: "0 " + (1 - p) * 60 + "px",
        opacity: p,
        ...(accent ? ink : {}),
      }}
    >
      {children}
    </div>
  );
}
export function SceneTransition({
  cut,
  children,
  duration,
}: {
  children: ReactNode;
  cut?: boolean;
  duration: number;
}) {
  const f = useCurrentFrame(),
    out = ramp(f, duration - 9, duration);
  if (cut) return <>{children}</>;
  return (
    <AbsoluteFill
      style={{
        scale: 1 + 0.04 * out + 0.019 * Math.sin(f / 32),
        opacity: 1 - out * 0.62,
      }}
    >
      {children}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(115deg,transparent 34%,#ff558944,transparent 63%)",
          translate: ramp(f, 0, 19) * 220 - 110 + "% 0",
        }}
      />
    </AbsoluteFill>
  );
}
