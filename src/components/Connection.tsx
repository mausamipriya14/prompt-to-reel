import { DataPacket } from "./DataPacket";
import { violet } from "./theme";
export type Point = [number, number];
export function AnimatedConnection({
  a,
  b,
  color = violet,
  progress = [],
  dim = false,
}: {
  a: Point;
  b: Point;
  color?: string;
  progress?: number[];
  dim?: boolean;
}) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  return (
    <div
      style={{
        position: "absolute",
        left: a[0],
        top: a[1],
        rotate: Math.atan2(dy, dx) + "rad",
        transformOrigin: "left center",
        width: Math.hypot(dx, dy),
        height: 7,
        background: color + "55",
        opacity: dim ? 0.23 : 1,
      }}
    >
      {progress.map((p, i) => (
        <div key={i}>
          <div
            style={{
              position: "absolute",
              width: "30%",
              height: 7,
              left: (p - 0.3) * 100 + "%",
              background: "linear-gradient(90deg,transparent," + color + ")",
            }}
          />
          <DataPacket p={p} color={color} />
        </div>
      ))}
    </div>
  );
}
