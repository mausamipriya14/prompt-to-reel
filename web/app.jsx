import { Board } from "./Board.jsx";
import {
  checkArtist,
  bitmap,
  makeShot,
  isSet,
  loadSet,
  promptFor,
} from "./storyboard.js";
import { groupScenes } from "./render.js";
import { plan } from "./motion.js";
import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { draft, samples } from "./script.js";
import { decode, render, timeline, draw } from "./render.js";
import "./style.css";
import { options } from "./motion.js";
const paths = {
  copy: "M9 8h11v13H9z M15 5V3H4v13h2",
  audio: "M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4",
  photo: "M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M15 8h1",
  spark: "M10 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9M19 2v6M16 5h6",
  down: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  lock: "M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3",
  play: "M7 4v16l13-8Z",
  edit: "M5 15 17 3l4 4L9 19l-6 2z M14 6l4 4",
};
function Icon({ name }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Head({ n, children }) {
  return (
    <h2>
      <b>{n}</b>
      {children}
    </h2>
  );
}
function MotionPreview({
  captions,
  seek,
  script,
  clip,
  pics,
  theme,
  busy,
  choices,
  onChoose,
}) {
  const canvas = useRef(),
    scrub = useRef(),
    title = useRef(),
    clock = useRef(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const handled = useRef(null);
  useEffect(() => {
    if (seek) setPlaying(false);
  }, [seek]);
  useEffect(() => {
    clock.current = 0;
  }, [script, clip]);
  useEffect(() => {
    if (busy) return;
    const duration =
      clip?.duration ?? Math.max(4, script.trim().split(/\s+/).length / 2.5);
    const scenes = timeline(
      script,
      clip ?? {
        duration,
        getChannelData: () => new Float32Array(Math.ceil(duration * 50) * 960),
      },
      choices,
    );
    if (seek && handled.current !== seek) {
      const scene = scenes[seek.index];
      if (scene) clock.current = scene.start + (scene.end - scene.start) * 0.28;
      handled.current = seek;
    }
    const ctx = canvas.current.getContext("2d"),
      images = pics;
    let frame,
      last = performance.now();
    function paint(now) {
      if (playing)
        clock.current =
          (clock.current + Math.min(100, now - last) / 1000) % duration;
      last = now;
      const t = clock.current;
      draw(ctx, t, scenes, images, theme, captions);
      scrub.current.value = t / duration;
      const active = scenes.find((s) => s.end > t) ?? scenes.at(-1);
      setCurrent(active.i);
      title.current.textContent =
        active.unillustrated && !pics[active.i]
          ? "Generate or upload artwork"
          : "Scene " + (active.i + 1) + " of " + scenes.length;
    }
    function tick(now) {
      if (now - last >= 33) paint(now);
      frame = requestAnimationFrame(tick);
    }
    paint(last);
    if (playing) frame = requestAnimationFrame(tick);
    const slider = scrub.current;
    slider.oninput = () => {
      clock.current = Number(slider.value) * duration;
      paint(last);
    };
    return () => {
      cancelAnimationFrame(frame);
      slider.oninput = null;
    };
  }, [script, clip, pics, theme, busy, playing, choices, captions, seek]);
  return (
    <div className="motion">
      <canvas ref={canvas} width="324" height="576" />
      <div>
        <small>MOTION PREVIEW</small>
        <h2 ref={title} />
        <p>Silent preview · {clip ? "Voiceover timing" : "Estimated timing"}</p>
        <input
          type="range"
          aria-label="Preview time"
          ref={scrub}
          min="0"
          max="1"
          step="0.001"
        />
        <label>
          Scene {current + 1} animation
          <select
            value={choices[current] || ""}
            onFocus={() => setPlaying(false)}
            onChange={(e) => onChoose(current, e.target.value)}
          >
            <option value="">Auto{pics[current] ? " · artwork" : ""}</option>
            {Object.entries(options).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
function App() {
  const [prompt, P] = useState(""),
    [choices, setChoices] = useState({}),
    [script, S] = useState(""),
    [tone, T] = useState("Explainer"),
    [mode, M] = useState("auto"),
    [source, L] = useState(""),
    [busy, B] = useState(""),
    [error, E] = useState(""),
    [audio, A] = useState(null),
    [pics, I] = useState({}),
    [setArt, changeSet] = useState([]),
    [local, setLocal] = useState(false),
    [captions, setCaptions] = useState(true),
    [style, setStyle] = useState("clay"),
    [descriptions, D] = useState({}),
    [seek, jump] = useState(null),
    [theme, H] = useState("Electric"),
    [fx, F] = useState(true),
    [video, V] = useState(""),
    [pct, R] = useState(0),
    [copy, C] = useState(false);
  const stop = useRef(),
    preview = useRef(),
    editor = useRef();
  const words = script.trim() ? script.trim().split(/\s+/).length : 0;
  useEffect(
    () => () => {
      if (video) URL.revokeObjectURL(video);
    },
    [video],
  );
  useEffect(
    () => () => {
      if (audio) URL.revokeObjectURL(audio.url);
    },
    [audio],
  );
  useEffect(() => {
    checkArtist().then(setLocal);
  }, []);
  const scenes = React.useMemo(() => {
    if (!script.trim() || words > 450) return [];
    const groups = groupScenes(script);
    return plan(script, groups, choices).map((s, i) => ({
      ...s,
      i,
      words: groups[i],
    }));
  }, [script, choices, words]);
  useEffect(() => {
    let live = true;
    if (__REEL_ARTWORK__ && isSet(script))
      loadSet()
        .then((sheet) => {
          if (live) changeSet(sheet);
        })
        .catch(() => {
          if (live) E("Sample artwork unavailable. Use Generate images.");
        });
    return () => {
      live = false;
    };
  }, [script]);
  const art = React.useMemo(
    () =>
      scenes.map((s, i) => {
        const pic = pics[i];
        if (pic && pic.source === s.words.join(" ")) return pic;
        return isSet(script) && promptFor(s, script) === setArt[i]?.description
          ? setArt[i]
          : undefined;
      }),
    [scenes, script, pics, setArt],
  );
  const missing = scenes.filter(
    (s) => s.unillustrated && !art[s.i] && !s.override,
  );
  function reset() {
    V("");
    E("");
    R(0);
  }
  async function run(fn) {
    E("");
    try {
      await fn();
    } catch (e) {
      E(
        e.name === "AbortError"
          ? "Operation cancelled."
          : e.message || "Unable to read this file.",
      );
    } finally {
      B("");
    }
  }
  function write() {
    run(async () => {
      B("Writing…");
      stop.current = new AbortController();
      const [text, label] = await draft(
        prompt.trim(),
        tone,
        mode,
        B,
        stop.current.signal,
      );
      reset();
      setChoices({});
      D({});
      I({});
      jump(null);
      S(text);
      L(label);
      editor.current.scrollTop = 0;
    });
  }
  async function loadAudio(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    run(async () => {
      B("Reading audio…");
      const clip = await decode(f);
      reset();
      A({ name: f.name, url: URL.createObjectURL(f), clip });
    });
  }
  function put(i, pic) {
    I((old) => ({
      ...old,
      [i]: pic ? { ...pic, source: scenes[i].words.join(" ") } : null,
    }));
    setChoices((old) => ({ ...old, [i]: "" }));
    V("");
    jump({ index: i });
  }
  function loadImages(e, start) {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    run(async () => {
      B("Preparing images…");
      const slots =
        start === undefined
          ? scenes.filter((s) => !pics[s.i]).map((s) => s.i)
          : [start];
      if (files.length > slots.length)
        throw Error(
          "Select fewer images, or replace artwork on a specific scene.",
        );
      for (const [j, file] of files.entries()) {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 12000000)
          throw Error("Use JPG, PNG or WebP under 12 MB.");
        put(slots[j], {
          ...(await bitmap(file)),
          motion: "clean",
          uploaded: true,
        });
      }
    });
  }
  async function paint(indices, signal) {
    const result = art.slice();
    for (const i of indices) {
      signal.throwIfAborted();
      const scene = scenes[i];
      const description =
        descriptions[i] ?? art[i]?.description ?? promptFor(scene, script);
      try {
        const pic = await makeShot({
          scene,
          topic: prompt,
          description,
          style,
          signal,
          notify: B,
        });
        result[i] = pic;
        put(i, pic);
      } catch (e) {
        if (signal.aborted) throw signal.reason;
        throw Error("Scene " + (i + 1) + " · " + e.message);
      }
    }
    return result;
  }
  function create(indices) {
    run(async () => {
      stop.current = new AbortController();
      await paint(indices, stop.current.signal);
    });
  }
  function generate() {
    run(async () => {
      reset();
      B("Rendering");
      stop.current = new AbortController();
      const images =
        missing.length && local
          ? await paint(
              missing.map((s) => s.i),
              stop.current.signal,
            )
          : art;
      B("Rendering");
      const blob = await render({
        script,
        choices,
        clip: audio.clip,
        images,
        captions,
        theme,
        fx,
        progress: R,
        signal: stop.current.signal,
      });
      V(URL.createObjectURL(blob));
      R(100);
      setTimeout(
        () =>
          preview.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          }),
        60,
      );
    });
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <i>
              <Icon name="play" />
            </i>
            Reelroom
          </strong>
          <span>
            <Icon name="lock" /> Local workspace
          </span>
        </nav>
      </header>
      <main>
        <div className="intro">
          <div>
            <small>CREATOR STUDIO</small>
            <h1>
              Make a reel<span>.</span>
            </h1>
            <p>Write your story, add your voice and export a vertical video.</p>
          </div>
          <div className="spec">
            9:16 &nbsp; / &nbsp; 1080p &nbsp; / &nbsp; 30 fps
          </div>
        </div>
        <fieldset disabled={!!busy}>
          <div className="grid">
            <section>
              <Head n="01">Your idea</Head>
              <textarea
                aria-label="Reel prompt"
                className="prompt"
                maxLength={1200}
                value={prompt}
                onChange={(e) => P(e.target.value)}
                placeholder="What’s your reel about? Try an explainer on how Kafka works using a pizza order…"
              />
              <div className="chips">
                {samples.map(([name, idea]) => (
                  <button
                    key={name}
                    className={prompt === idea ? "active" : ""}
                    onClick={() => {
                      P(idea);
                      T(
                        name === "Hostel life"
                          ? "Funny"
                          : name === "Nalanda"
                            ? "Story"
                            : "Explainer",
                      );
                      M("auto");
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="row">
                <label>
                  Tone
                  <select value={tone} onChange={(e) => T(e.target.value)}>
                    {["Explainer", "Funny", "Story", "Documentary"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Script engine
                  <select value={mode} onChange={(e) => M(e.target.value)}>
                    <option value="auto">Auto</option>
                    <option value="gpu">Local AI · WebGPU</option>
                    <option value="ollama">Ollama · local</option>
                    <option value="manual">Outline</option>
                  </select>
                </label>
              </div>
              <p className="note">
                {
                  {
                    auto: "Auto uses an available on-device model or provides an editable outline.",
                    gpu: "First use downloads a large AI model (~1.22 GB) from Hugging Face. Requires WebGPU.",
                    ollama:
                      "Requires Ollama running on this device with qwen2.5:3b.",
                    manual: "Get a starter outline to fill in yourself.",
                  }[mode]
                }
              </p>
              <button
                className="primary"
                disabled={!prompt.trim()}
                onClick={write}
              >
                <Icon name="spark" />
                {script ? "Rewrite script" : "Generate script"}
              </button>
            </section>
            <section className="editor">
              <div className="between">
                <Head n="02">Voiceover script</Head>
                <button
                  className="copy"
                  disabled={!words}
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(script);
                      C(true);
                      setTimeout(() => C(false), 1700);
                    })
                  }
                >
                  <Icon name="copy" />
                  {copy ? "Copied" : "Copy"}
                </button>
              </div>
              <textarea
                ref={editor}
                aria-label="Voiceover script"
                value={script}
                maxLength={5000}
                onChange={(e) => {
                  S(e.target.value);
                  D({});
                  setChoices({});
                  jump(null);
                  L("Edited script");
                  reset();
                }}
                placeholder="Your editable Hinglish script will appear here. You can also paste your own.&#10;&#10;Start a new paragraph for each scene."
              />
              <div className="between count">
                <span>
                  {words} words · ~{Math.round(words / 2.5)}s
                </span>
                <span>{source || "Editable"}</span>
              </div>
              <a
                href="https://elevenlabs.io/app/speech-synthesis/text-to-speech"
                target="_blank"
                rel="noreferrer"
              >
                Open ElevenLabs ↗
              </a>
            </section>
          </div>
          <section className="media">
            <Head n="03">Add media</Head>
            <div className="grid">
              <div>
                <label className="upload">
                  <Icon name="audio" />
                  <div>
                    {audio ? audio.name : "Upload voiceover"}
                    <p>
                      {audio
                        ? audio.clip.duration.toFixed(1) + "s · Replace audio"
                        : "MP3 or WAV · up to 2 minutes"}
                    </p>
                  </div>
                  <input
                    type="file"
                    accept=".mp3,.wav,audio/mpeg,audio/wav"
                    onChange={loadAudio}
                  />
                </label>
                {audio && <audio src={audio.url} controls />}
              </div>
              <div>
                <label className={"upload " + (!audio ? "off" : "")}>
                  <Icon name="photo" />
                  <div>
                    Add images <em>Optional</em>
                    <p>
                      {audio
                        ? "JPG, PNG or WebP · in scene order"
                        : "Available after voiceover upload"}
                    </p>
                  </div>
                  <input
                    disabled={!audio || !scenes.length}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => loadImages(e)}
                  />
                </label>
              </div>
            </div>
            {scenes.length > 0 && (
              <Board
                script={script}
                scenes={scenes}
                art={art}
                local={local}
                style={style}
                setStyle={setStyle}
                descriptions={descriptions}
                change={(i, v) => D({ ...descriptions, [i]: v })}
                create={create}
                select={(index) => jump({ index })}
                clear={(i) => {
                  put(i, null);
                  D({ ...descriptions, [i]: undefined });
                }}
                upload={loadImages}
                atmosphere={(i, motion) => put(i, { ...art[i], motion })}
                choices={choices}
              />
            )}
            <div className="settings">
              <div className="chips">
                {["Electric", "Sunset", "Ocean"].map((x, j) => (
                  <button
                    key={x}
                    className={theme === x ? "active" : ""}
                    onClick={() => {
                      H(x);
                      reset();
                    }}
                  >
                    <u
                      style={{
                        background: ["#7647f2", "#ff6042", "#04788a"][j],
                      }}
                    />
                    {x}
                  </button>
                ))}
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  checked={captions}
                  onChange={() => {
                    setCaptions(!captions);
                    reset();
                  }}
                />
                Captions
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={fx}
                  onChange={() => {
                    F(!fx);
                    reset();
                  }}
                />{" "}
                Sound effects
              </label>
            </div>
            {words > 0 && words <= 450 && (
              <MotionPreview
                script={script}
                clip={audio?.clip}
                pics={art}
                captions={captions}
                seek={seek}
                theme={theme}
                choices={choices}
                onChoose={(i, value) => {
                  reset();
                  setChoices({ ...choices, [i]: value });
                }}
                busy={busy}
              />
            )}
            <div className="between action">
              <p>
                {words > 450
                  ? "Shorten your script to 450 words or fewer."
                  : missing.length
                    ? local
                      ? "Missing artwork will be drawn on this Mac before export."
                      : "Add an image or choose an illustration for each missing scene."
                    : "Timing estimated from speech pauses. Keep this tab open."}
              </p>
              <button
                className="primary"
                onClick={generate}
                disabled={
                  !words ||
                  !audio ||
                  words > 450 ||
                  (!local && missing.length > 0)
                }
              >
                Generate video <Icon name="arrow" />
              </button>
            </div>
          </section>
        </fieldset>
        <div aria-live="polite">
          {busy && (
            <section className="status">
              {busy}{" "}
              {busy !== "Rendering" &&
                (busy.startsWith("Drawing") ||
                  busy.startsWith("Directing") ||
                  busy.startsWith("Writing") ||
                  busy.startsWith("Downloading")) && (
                  <button onClick={() => stop.current.abort()}>Cancel</button>
                )}
              {busy === "Rendering" && (
                <>
                  {pct}% <progress value={pct} max="100" />
                  <button onClick={() => stop.current.abort()}>Cancel</button>
                </>
              )}
            </section>
          )}
          {error && <div role="alert">{error}</div>}
        </div>
        {video && (
          <section ref={preview} className="preview">
            <video src={video} controls playsInline />
            <div>
              <small>EXPORT COMPLETE</small>
              <h2>Your reel is ready.</h2>
              <p>
                1080 × 1920 · MP4 · {(audio.clip.duration + 0.5).toFixed(1)}s
              </p>
              <a className="primary" download="Reelroom.mp4" href={video}>
                <Icon name="down" />
                Download MP4
              </a>
            </div>
          </section>
        )}
        <footer>
          Generated art uses your Mac. Download the video before refreshing.{" "}
          <a href="/notices.txt" target="_blank" rel="noreferrer">
            Notices
          </a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
