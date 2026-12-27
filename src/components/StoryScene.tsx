import { getStaticFiles, Img, staticFile, useCurrentFrame } from "remotion";
import { pos, pop, pulse, type SceneProps } from "./index";
const colors: Record<string, string> = {
  history: "#ffc477",
  comedy: "#fc729c",
  travel: "#56f5cc",
  biography: "#a3c7ff",
  facts: "#e2ff70",
  story: "#ce99ff",
};
export function StoryScene({ meta, scene, duration, events }: SceneProps) {
  const f = useCurrentFrame(),
    n = Number(scene.id.split("-")[1]),
    label = meta.headings?.[n - 1] ?? meta.title,
    category = meta.category ?? "story",
    accent = colors[category] ?? "#ffeeaa";
  const path = "videos/" + meta.slug + "/scene-" + n;
  const image = getStaticFiles().find((x) =>
    [".jpg", ".png", ".webp", ".jpeg"].some((ext) => x.name === path + ext),
  );
  return (
    <>
      <div
        style={{ ...pos(328), color: accent, letterSpacing: 7, fontSize: 34 }}
      >
        {category.toUpperCase()} • {String(n).padStart(2, "0")}
      </div>
      <div
        style={{
          ...pos(430, 780),
          height: 660,
          overflow: "hidden",
          borderRadius: category === "history" ? "390px 390px 40px 40px" : 65,
          border: "3px solid " + accent,
          background: "linear-gradient(145deg," + accent + "40,#100e21)",
          scale: pop(f + 4),
          rotate: category === "comedy" ? 3 * Math.sin(f / 15) + "deg" : "0deg",
        }}
      >
        {image ? (
          <Img
            src={staticFile(image.name)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              scale: 1 + (f / duration) * 0.12,
            }}
          />
        ) : (
          <svg viewBox="0 0 780 660">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                cx="390"
                cy="330"
                rx={210 + i * 19}
                ry={165 + i * 10}
                fill="none"
                stroke={accent}
                opacity={0.22 + i * 0.035}
                strokeDasharray="12 7"
                transform={`rotate(${f * 0.42 + i * 12} 390 330)`}
              />
            ))}
            <text
              x="390"
              y="400"
              textAnchor="middle"
              fill={accent}
              fontSize={205 + 20 * pulse(f, events.save)}
            >
              {category === "comedy" ? "?!" : String(n).padStart(2, "0")}
            </text>
          </svg>
        )}
      </div>
      <div
        style={{
          ...pos(1150, 810),
          fontSize: Math.min(
            89,
            1520 / label.length,
            1180 / Math.max(...label.split(" ").map((x) => x.length)),
          ),
          lineHeight: 1.18,
          textWrap: "balance",
          scale: pop(f + 1),
        }}
      >
        {label}
      </div>
    </>
  );
}
