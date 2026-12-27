import { AbsoluteFill, useCurrentFrame } from "remotion";
import { pink, violet } from "./theme";
export function AnimatedBackground() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at " +
          (35 + 20 * Math.sin(f / 100)) +
          "% 46%,#251a49,transparent 58%),radial-gradient(ellipse at 95% 15%,#30152b,transparent 45%),#080B14",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(#b8baff0a 1px, transparent 1px),linear-gradient(90deg,#b8baff0a 1px,transparent 1px)",
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(white,transparent 75%)",
        }}
      />
      {Array.from({ length: 66 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (i * 431) % 1080,
            top: 1920 - ((i * i * 71 + f * (0.3 + (i % 4) * 0.22)) % 1950),
            width: 2 + (i % 5),
            aspectRatio: "1",
            borderRadius: 10,
            background: i % 2 ? pink : violet,
            opacity: 0.35 + 0.28 * Math.sin(i + f / 25),
          }}
        />
      ))}
    </AbsoluteFill>
  );
}
