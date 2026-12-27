import type { ComponentType } from "react";
type Meta = {
  cinematic?: boolean;
  category?: string;
  headings?: string[];
  title: string;
  slug: string;
  keyword: string;
  brand: string;
  id: string;
};
export type Beat = {
  at: number;
  mood: string;
  look: number;
  speak: boolean;
  tilt: number;
};
export type Scene = {
  mouth?: number[];
  beats?: Beat[];
  id: string;
  start: number;
  end: number;
  events: Record<string, number | undefined>;
};
export type Timeline = {
  duration: number;
  provider: string;
  soundtrack: string;
  scenes: Scene[];
  captions: {
    text: string;
    start: number;
    end: number;
    words: { text: string; start: number; end: number }[];
  }[];
};
export type SceneProps = {
  meta: Meta;
  scene: Scene;
  events: Record<string, number>;
  duration: number;
};
export type Video = {
  meta: Meta;
  scenes: ComponentType<SceneProps>[];
  timing: Timeline;
  draft: Timeline;
};
