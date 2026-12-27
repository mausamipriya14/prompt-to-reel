import { useCurrentFrame } from "remotion";
import { pos, pop } from "./theme";
import type { Timeline } from "./types";
export function Captions({
  timeline,
  cinematic,
}: {
  timeline: Timeline;
  cinematic?: boolean;
}) {
  const f = useCurrentFrame(),
    c = timeline.captions.find((c) => c.start <= f && f < c.end);
  if (!c) return null;
  return (
    <div
      style={{
        ...pos(cinematic ? 1458 : 1480, cinematic ? 866 : 840),
        fontFamily: 'Arial, "Kohinoor Devanagari",sans-serif',
        fontSize: cinematic ? 58 : 55,
        fontWeight: 900,
        textWrap: "balance",
        lineHeight: 1.32,
        textShadow: cinematic
          ? "0 5px 0 #10132c,0 2px 12px #10132c,0 2px 26px #080a19"
          : "0 3px 12px #000",
        translate: "0 " + 14 * (1 - pop(f - c.start)) + "px",
      }}
    >
      {c.text.split(/\s+/).map((w, i) => {
        const word = c.words[i],
          lit = word ? word.start <= f && f < word.end : /[A-Za-z0-9]/.test(w);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginInline: 7,
              color: lit ? "#ffdc46" : "white",
              scale: lit ? 1.025 : 1,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}
