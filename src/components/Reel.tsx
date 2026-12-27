import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  staticFile,
  getStaticFiles,
} from "remotion";
import {
  AnimatedBackground,
  Captions,
  SceneTransition,
  type Video,
} from "./index";
export const selectTiming = (video: Video, draft: boolean) =>
  draft ||
  !getStaticFiles().some(
    (file) =>
      file.name === "videos/" + video.meta.slug + "/voiceover.mp3" ||
      (video.timing.soundtrack.endsWith("/source.m4a") &&
        file.name === video.timing.soundtrack),
  )
    ? video.draft
    : video.timing;
export function Reel({ video, draft }: { video: Video; draft: boolean }) {
  const t = selectTiming(video, draft);
  if (t.scenes.length !== video.scenes.length)
    throw Error("Scene count mismatch: " + video.meta.slug);
  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Arial Black",Arial,sans-serif',
        fontWeight: 900,
        textAlign: "center",
        color: "white",
      }}
    >
      {!video.meta.cinematic && <AnimatedBackground />}
      {video.scenes.map((Scene, i) => {
        const scene = t.scenes[i],
          duration = scene.end - scene.start;
        return (
          <Sequence
            key={scene.id}
            name={scene.id}
            from={scene.start}
            durationInFrames={duration}
          >
            <SceneTransition
              cut={video.meta.cinematic}
              duration={duration + (i === t.scenes.length - 1 ? 10 : 0)}
            >
              <Scene
                meta={video.meta}
                scene={scene}
                duration={duration}
                events={scene.events as Record<string, number>}
              />
            </SceneTransition>
          </Sequence>
        );
      })}
      <Captions timeline={t} cinematic={video.meta.cinematic} />
      {getStaticFiles().some((file) => file.name === t.soundtrack) && (
        <Html5Audio src={staticFile(t.soundtrack)} />
      )}
    </AbsoluteFill>
  );
}
