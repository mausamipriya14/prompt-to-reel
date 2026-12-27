import { useCurrentFrame } from "remotion";
import type { SceneProps } from "../types";
import { Actor } from "./Actor";
import {
  Camera,
  Heading,
  Stage,
  performanceAt,
  impact,
  smooth,
} from "./Direction";
import { Lab, NightRoom, Counter, Sunburst } from "./Sets";

// Optional starting point for script imports. Every pose uses word-anchored time.
export function Presenter({ scene, meta, events, duration }: SceneProps) {
  const f = useCurrentFrame(),
    p = performanceAt(scene, f),
    number = Number(scene.id.split("-")[1]) - 1;
  const label = meta.headings?.[number] ?? meta.title;
  const move = smooth(f, 0, duration);
  const space = label.lastIndexOf(" ", Math.floor(label.length * 0.56));
  const two = label.length > 15 && space > 0;
  return (
    <Stage>
      <Camera
        zoom={1 + 0.055 * move}
        shake={p.mood === "shock" ? impact(p.age) * 8 : 0}
      >
        {number % 3 === 0 ? (
          <NightRoom />
        ) : number % 3 === 1 ? (
          <Lab />
        ) : (
          <Sunburst />
        )}
        <Actor
          x={525}
          y={925}
          scale={1.22}
          pose={p}
          left={[-188, 315 - 184 * impact(p.age)]}
          right={[193, 201 + 45 * Math.cos(f / 13)]}
        />
        <Counter />
      </Camera>
      <Heading
        kicker={
          two
            ? label.slice(0, space)
            : (meta.category?.toUpperCase() ?? "STORY")
        }
        title={two ? label.slice(space + 1) : label}
        width={Math.min(800, label.length * 99)}
        at={events.save ?? 0}
      />
    </Stage>
  );
}
