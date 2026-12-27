import React, { useState } from "react";
import { promptFor } from "./storyboard.js";
export function Board({
  script,
  scenes,
  art,
  local,
  style,
  setStyle,
  descriptions,
  change,
  create,
  select,
  clear,
  upload,
  atmosphere,
  choices,
}) {
  const [selected, choose] = useState(0);
  const i = Math.min(selected, scenes.length - 1),
    scene = scenes[i];
  if (!scene) return null;
  const missing = scenes.filter((s) => !art[s.i] && !choices[s.i]);
  const prompt =
    descriptions[i] ?? art[i]?.description ?? promptFor(scene, script);
  function show(n) {
    choose(n);
    select(n);
  }
  return (
    <div className="board">
      <div className="between">
        <h2>
          <b>04</b>Storyboard
        </h2>
        <span className="spec">{scenes.length} scenes</span>
      </div>
      <div className="shots">
        {scenes.map((s, j) => (
          <button
            key={j}
            onClick={() => show(j)}
            className={j === i ? "selected" : ""}
            aria-label={"Edit scene " + (j + 1)}
          >
            {art[j] && !choices[j] ? (
              <img src={art[j].thumb} />
            ) : (
              <span>
                {choices[j] || !s.unillustrated ? "Motion" : "Add art"}
              </span>
            )}
            <b>{j + 1}</b>
          </button>
        ))}
      </div>
      <div className="shotEdit">
        <div>
          <small>
            SHOT {i + 1} / {scenes.length}
          </small>
          <p>{scene.words.join(" ")}</p>
          <div className="tools">
            <label className="fileButton">
              Upload image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => upload(e, i)}
              />
            </label>
            {art[i] && <button onClick={() => clear(i)}>Reset shot</button>}
          </div>
          {art[i] && (
            <label>
              Atmosphere
              <select
                value={art[i].motion || "clean"}
                onChange={(e) => atmosphere(i, e.target.value)}
              >
                {["clean", "dust", "rain", "fire", "sky", "snow"].map((x) => (
                  <option value={x} key={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div>
          {local ? (
            <>
              <label>
                Visual direction
                <textarea
                  value={prompt}
                  placeholder="Auto-direct from narration, or describe this shot in English…"
                  maxLength={350}
                  onChange={(e) => change(i, e.target.value)}
                />
              </label>
              <div className="tools">
                <select
                  aria-label="Art style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="clay">3D illustration</option>
                  <option value="print">Illustration</option>
                  <option value="ink">Sketch</option>
                </select>
                <button onClick={() => create([i])}>
                  {art[i] ? "Redraw" : "Draw"} scene {i + 1}
                </button>
              </div>
            </>
          ) : (
            <p>
              Upload a picture for this scene or select an illustration in the
              preview. AI drawing runs in the local Mac app.
            </p>
          )}
        </div>
      </div>
      {local && (
        <div className="between batch">
          <p>
            Apple Intelligence · Keep the drawing window in front. Pictures are
            generated one at a time.
          </p>
          <button
            className="primary"
            disabled={!missing.length}
            onClick={() => create(missing.map((s) => s.i))}
          >
            {missing.length
              ? "Generate " + missing.length + " images"
              : "All scenes illustrated"}
          </button>
        </div>
      )}
    </div>
  );
}
