import { useCurrentFrame } from "remotion";
import type { SceneProps } from "./types";
import {
  glass,
  gradient,
  ink,
  mint,
  orange,
  pink,
  pop,
  pos,
  pulse,
  violet,
} from "./theme";
import { AnimatedText } from "./AnimatedText";
export function CTA({ meta, events: e }: SceneProps) {
  const f = useCurrentFrame(),
    send = e.follow ?? e.pop + 36;
  return (
    <>
      <div
        style={{
          ...pos(362, 334),
          height: 338,
          scale: pop(f + 6),
          translate: "0 " + 10 * Math.sin(f / 14) + "px",
        }}
      >
        {[2, 1, 0].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 55,
              top: 12,
              width: 224,
              height: 280,
              borderRadius: 27,
              rotate:
                (i === 2 ? -17 : i === 1 ? 18 : -4) * pop(f + i * 4) + "deg",
              background:
                i === 0
                  ? "linear-gradient(130deg,white,#cec6f6)"
                  : i === 1
                    ? pink
                    : violet,
              boxShadow: "0 16px 50px #12062070",
            }}
          >
            {!i && (
              <>
                {[0, 1, 2].map((j) => (
                  <div
                    key={j}
                    style={{
                      position: "absolute",
                      top: 48 + j * 29,
                      left: 35,
                      width: j === 2 ? 89 : 153,
                      height: 11,
                      borderRadius: 9,
                      background: "#786ca5",
                    }}
                  />
                ))}
                <div
                  style={{
                    position: "absolute",
                    left: -26,
                    top: 150,
                    background: gradient,
                    fontSize: 60,
                    borderRadius: 20,
                    padding: "7px 34px",
                  }}
                >
                  PDF
                </div>
              </>
            )}
          </div>
        ))}
        <svg
          viewBox="0 0 100 100"
          style={{
            position: "absolute",
            top: 186,
            left: 211,
            width: 142,
            scale: pop(f - send + 6),
            filter: "drop-shadow(0 6px 20px #19052c)",
          }}
        >
          <circle cx="50" cy="50" r="48" fill={mint} />
          <path d="M17 43L81 20L60 81L46 55L70 31L40 50Z" fill="#171837" />
        </svg>
      </div>
      <div style={{ ...pos(765), scale: 1 + 0.044 * pulse(f, e.pop) }}>
        <AnimatedText size={117}>COMMENT</AnimatedText>
        <AnimatedText
          size={Math.min(170, 1040 / meta.keyword.length)}
          accent
          delay={4}
        >
          {meta.keyword}
        </AnimatedText>
      </div>
      <div
        style={{
          ...pos(1150, 790),
          ...glass(orange),
          fontSize: 46,
          padding: "29px 0",
          scale: pop(f - 10),
        }}
      >
        Detailed PDF <span style={{ color: mint }}>→ Your DMs</span>
      </div>
      <div style={{ ...pos(1350), fontSize: 42, opacity: pop(f - 15) }}>
        FOLLOW <span style={ink}>{meta.brand.toUpperCase()}</span>
      </div>
    </>
  );
}

export function FollowCTA({ meta, events }: SceneProps) {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        ...pos(700),
        scale: pop(f + 4) + 0.045 * pulse(f, events.follow ?? 12),
      }}
    >
      <AnimatedText size={148} accent>
        FOLLOW
      </AnimatedText>
      <div style={{ fontSize: 62, marginTop: 38, scale: pop(f - 3) }}>
        {meta.brand}
      </div>
    </div>
  );
}
