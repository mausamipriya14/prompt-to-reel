import type { CSSProperties } from "react";
import { interpolate, spring } from "remotion";
export const violet = "#ad8aff",
  pink = "#ff5683",
  orange = "#ff9955",
  mint = "#55f5bb",
  red = "#ff394d";
export const gradient =
  "linear-gradient(105deg,#ffc16b 4%,#ff6168 37%,#fc57b0 65%,#a580ff 95%)";
export const ink: CSSProperties = {
  background: gradient,
  backgroundClip: "text",
  color: "transparent",
};
export const pos = (top: number, width = 860, x = 520): CSSProperties => ({
  position: "absolute",
  top,
  width,
  left: x - width / 2,
});
export const glass = (c = violet): CSSProperties => ({
  background: "linear-gradient(145deg," + c + "26,#101427 78%)",
  border: "2px solid " + c + "60",
  borderRadius: 44,
  boxShadow: "inset 0 2px 3px #ffffff22,0 20px 45px #02030a66",
});
export const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
export const pop = (frame: number) =>
  spring({ frame, fps: 30, config: { damping: 15, stiffness: 155 } });
export const pulse = (frame: number, at: number) =>
  frame >= at && frame < at + 21 ? Math.sin(((frame - at) * Math.PI) / 21) : 0;
