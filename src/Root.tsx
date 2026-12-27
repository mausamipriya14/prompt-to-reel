import { AbsoluteFill, Composition } from "remotion";
import { Reel, selectTiming } from "./components/Reel";
import { videos } from "./videos/registry";

const Welcome = () => (
  <AbsoluteFill
    style={{
      background: "#0a1023",
      justifyContent: "center",
      padding: 84,
      color: "white",
      fontFamily: "system-ui, sans-serif",
      fontSize: 44,
      gap: 40,
    }}
  >
    <strong style={{ fontSize: 76 }}>Create your first reel</strong>
    <div>Run this in the project folder to add a composition.</div>
    <code style={{ color: "#ffbd73", fontSize: 34 }}>
      npm run reel:new -- --slug my-story
    </code>
    <div>See README.md for scripts, prompts and voiceover setup.</div>
  </AbsoluteFill>
);

const entries = videos.map((video) => ({
  video,
  Component: ({ draft }: { draft: boolean }) => (
    <Reel video={video} draft={draft} />
  ),
}));
export const RemotionRoot = () => (
  <>
    {!entries.length && (
      <Composition
        id="Welcome"
        component={Welcome}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    )}
    {entries.map(({ video, Component }) => (
      <Composition
        key={video.meta.slug}
        id={video.meta.id}
        component={Component}
        defaultProps={{ draft: false }}
        durationInFrames={video.timing.duration}
        calculateMetadata={({ props }) => ({
          durationInFrames: selectTiming(video, props.draft).duration,
        })}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
