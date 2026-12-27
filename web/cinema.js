// Portrait cinematography. Coordinates for the pizza set use local atlas tile units.
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
const fract = (x) => x - Math.floor(x);
const seed = (n) => fract(Math.sin(n * 91.177 + 3.45) * 14388.224);
const bell = (x) => Math.exp(-x * x);
const pi = Math.PI;
function layer(c, fn) {
  c.save();
  fn();
  c.restore();
}
function light(c, x, y, r, rgb, strength) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "rgba(" + rgb + "," + strength + ")");
  g.addColorStop(1, "rgba(" + rgb + ",0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function box(c, x, y, w, h, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function ink(c, text, x, y, size, color, max = 330) {
  c.font = "900 " + size + "px Arial,sans-serif";
  c.textBaseline = "middle";
  c.textAlign = "center";
  c.fillStyle = color;
  c.fillText(text, x, y, max);
}
function path(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function packet(c, x, y, z, id) {
  layer(c, () => {
    c.translate(x, y);
    c.scale(z, z);
    const w = 58,
      h = 40;
    c.shadowBlur = 14;
    c.shadowColor = "#000a";
    c.shadowOffsetY = 9;
    box(c, -29, -39, w, h, 3, "#aa4d28");
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    path(
      c,
      [
        [-29, -38],
        [27, -38],
        [35, -49],
        [-20, -49],
      ],
      "#ffdfa0",
    );
    path(
      c,
      [
        [27, -38],
        [35, -49],
        [35, -9],
        [27, 1],
      ],
      "#924521",
    );
    box(c, -29, -38, 56, 36, 2, "#e99b58");
    box(c, -6, -38, 10, 36, 0, "#ffd289");
    box(c, -21, -31, 41, 23, 2, "#203241");
    ink(c, id, 0, -18, 14, "#f7f6e7");
  });
}
function receipt(c, x, y, length, label) {
  if (length <= 0) return;
  layer(c, () => {
    c.translate(x, y);
    c.shadowColor = "#1d090caa";
    c.shadowBlur = 20;
    c.shadowOffsetY = 12;
    const paper = c.createLinearGradient(0, 0, 0, length);
    paper.addColorStop(0, "#9d4f24");
    paper.addColorStop(0.12, "#fff0c9");
    paper.addColorStop(0.82, "#fffae6");
    paper.addColorStop(1, "#edc493");
    box(c, -73, 0, 146, length, 2, paper);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.clip();
    c.translate(0, length - 162);
    ink(c, label, 0, 45, 17, "#342324", 132);
    ink(c, "# 017", 0, 80, 28, "#391f1b");
    for (let j = 0; j < 40; j++) {
      box(c, -53 + j * 2.7, 107, seed(j) * 2.2 + 0.4, 24, 0, "#422721");
    }
  });
}
function envelope(c, x, y, scale, success) {
  layer(c, () => {
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(-0.12);
    c.shadowColor = "#0007";
    c.shadowBlur = 13;
    c.shadowOffsetY = 8;
    box(c, -52, -36, 104, 72, 8, "#ffca66");
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    path(
      c,
      [
        [-50, -30],
        [0, 12],
        [50, -30],
        [50, -36],
        [-50, -36],
      ],
      "#fff0b9",
    );
    path(
      c,
      [
        [-51, 33],
        [0, 0],
        [51, 33],
      ],
      "#ffdd80",
    );
    c.beginPath();
    c.arc(45, -36, 21, 0, pi * 2);
    c.fillStyle = success ? "#0bc297" : "#ec3f31";
    c.fill();
    ink(c, success ? "✓" : "!", 45, -34, 26, "white");
  });
}
function pizzaAction(c, shot, time, p) {
  const pulse = 0.5 + 0.5 * Math.cos(time * 8);
  c.save();
  c.globalCompositeOperation = "screen";
  if (shot === 0 || shot === 6) {
    light(c, 249, 114, 117, "255,132,25", 0.22 + 0.13 * pulse);
    light(c, 136, 335, 60, "255,112,18", 0.4 + 0.22 * Math.sin(time * 13));
  }
  if (shot === 1) light(c, 154, 53, 188, "255,30,5", 0.25 + 0.7 * pulse);
  if (shot === 2) light(c, 213, 280, 116, "255,153,24", 0.5 + 0.28 * pulse);
  if (shot === 4)
    light(
      c,
      278,
      154,
      144,
      "255,131,13",
      0.5 + 0.2 * Math.sin(time * 11) + 0.08 * Math.sin(time * 24),
    );
  if (shot === 5) light(c, 130, 314, 90, "255,205,116", 0.46 + 0.24 * pulse);
  c.restore();
  if (shot === 0) {
    const u = ease((p - 0.17) * 4);
    envelope(c, 200, 728 - 320 * u, 1.1 + 0.07 * Math.sin(8 * time), false);
  }
  if (shot === 1) {
    receipt(c, 201, 130, 230 * ease(p * 1.9), "WAITING");
  }
  if (shot === 2) {
    const u = clamp(p * 1.7);
    receipt(
      c,
      205,
      267 + 185 * ease((p - 0.72) * 4),
      177 * ease(u),
      "OrderPlaced",
    );
  }
  if (shot === 3) {
    for (let lane = 0; lane < 3; lane++) {
      const y = [192, 294, 423][lane];
      layer(c, () => {
        box(c, 33, y - 75, 351, 94, 4, "#0000");
        c.clip();
        const drift = time * [38, 81, 56][lane];
        for (let j = -2; j < 7; j++) {
          const x = 365 - j * 94 + (drift % 94);
          packet(c, x, y, 0.94, "#" + (17 + Math.floor(drift / 94) + j));
        }
      });
      light(
        c,
        350,
        y - 4,
        27,
        "42,255,242",
        0.45 + 0.42 * Math.sin(time * 6 + lane),
      );
    }
  }
  if (shot === 4) {
    envelope(c, 282, 384 - 25 * Math.sin(time * 2), 0.87 * ease(p * 5), false);
  }
  if (shot === 5) {
    envelope(
      c,
      221,
      190 - 22 * Math.sin(time * 2),
      1.2 * ease(p * 5),
      p > 0.35,
    );
    if (p > 0.35) {
      const z = fract((p - 0.35) * 3.1);
      c.strokeStyle = "rgba(95,255,222," + (1 - z) + ")";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(221, 190 - 22 * Math.sin(time * 2), 70 + 85 * z, 0, 2 * pi);
      c.stroke();
    }
  }
  if (shot === 6) {
    light(c, 251, 115, 110, "255,169,44", 0.18 + 0.15 * pulse);
  }
}
export function atmosphere(c, t, mode) {
  if (mode === "clean") return;
  if (mode === "rain") {
    c.strokeStyle = "#c7edff52";
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < 135; i++) {
      const d = seed(i),
        y = fract(seed(i + 96) + t * (0.47 + d * 0.39)) * 2100 - 80,
        x = fract(seed(i + 147) - y * 0.000084) * 1220 - 20;
      c.moveTo(x, y);
      c.lineTo(x - 5 - 3 * d, y + 22 + 51 * d);
    }
    c.stroke();
    return;
  }
  if (mode === "sky") {
    for (let i = 0; i < 6; i++)
      layer(c, () => {
        const f = t * 5 + i;
        c.translate(
          fract(0.095 * t + i * 0.042) * 1550 - 190,
          300 + i * 38 + Math.sin(t + i) * 48,
        );
        c.scale(0.83 + i * 0.05, 0.83 + i * 0.05);
        c.lineWidth = 5;
        c.strokeStyle = "#152235bd";
        c.beginPath();
        c.moveTo(-32, -16 * Math.sin(f));
        c.quadraticCurveTo(-13, -14, 0, 4);
        c.quadraticCurveTo(13, -14, 32, -16 * Math.sin(f));
        c.stroke();
      });
    return;
  }
  const snow = mode === "snow",
    ember = mode === "fire";
  for (let i = 0; i < (ember ? 76 : 45); i++) {
    const d = seed(i),
      age = fract(seed(i + 55) + t * (0.045 + d * (ember ? 0.31 : 0.09))),
      x = 1080 * seed(i + 22) + 70 * Math.sin(i + age * 7),
      y = snow ? age * 1920 : (1 - age) * 1920;
    c.globalAlpha = (0.23 + 0.54 * d) * Math.sin(age * pi);
    c.fillStyle = snow ? "#fff" : ember ? "#ffab49" : "#fff7be";
    c.beginPath();
    c.arc(x, y, 1 + d * d * (ember ? 4 : 7), 0, pi * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}
export function cinema(c, s, pic, t) {
  const time = t - s.start,
    p = clamp(time / Math.max(0.01, s.end - s.start)),
    u = ease(p);
  const { canvas: img, shot, motion } = pic;
  const zoom = 1.045 + 0.135 * (s.i % 2 ? 1 - u : u);
  const ww = img.width,
    hh = img.height,
    scale = Math.max(1080 / ww, 1920 / hh) * zoom;
  const drift = (s.i % 2 ? -1 : 1) * (u - 0.5);
  const x = 540 - (ww * scale) / 2 + drift * Math.min(ww * scale - 1080, 245),
    y = 960 - (hh * scale) / 2 + (hh * scale - 1920) * (0.45 - u * 0.9);
  layer(c, () => {
    c.translate(x, y);
    c.scale(scale, scale);
    c.imageSmoothingQuality = "high";
    c.drawImage(img, 0, 0);
    if (shot != null) {
      c.scale(ww / 418, hh / 627);
      pizzaAction(c, shot, time, p);
    }
  });
  atmosphere(c, t, motion);
  const shadow = c.createLinearGradient(0, 970, 0, 1920);
  shadow.addColorStop(0, "#070b1700");
  shadow.addColorStop(0.68, "#050816a3");
  shadow.addColorStop(1, "#030615dd");
  c.fillStyle = shadow;
  c.fillRect(0, 970, 1080, 950);
  if (s.i > 0 && time < 0.23) {
    c.fillStyle = "rgba(255,212,132," + 0.32 * bell(time * 10) + ")";
    c.fillRect(0, 0, 1080, 1920);
  }
}
export function subtitle(c, s, t, color) {
  const n = Math.max(
      0,
      s.marks.findLastIndex((v) => v <= t),
    ),
    k = Math.floor(n / 4) * 4,
    part = s.words.slice(k, k + 4);
  c.save();
  c.font = "900 77px Arial, sans-serif";
  c.textBaseline = "middle";
  c.textAlign = "center";
  c.lineJoin = "round";
  c.lineWidth = 8;
  c.strokeStyle = "#070610bb";
  const len = (xs) =>
    xs.reduce((sum, w) => sum + c.measureText(w).width + 21, 0);
  const lines = len(part) <= 840 ? [part] : [part.slice(0, 2), part.slice(2)];
  let idx = k;
  lines.forEach((words, j) => {
    if (!words.length) return;
    layer(c, () => {
      const width = len(words),
        sc = Math.min(1, 837 / width);
      c.translate(
        515,
        1490 +
          (j - (lines.length - 1) / 2) * 105 +
          14 * (1 - ease((t - s.marks[k]) / 0.16)),
      );
      c.scale(sc, sc);
      let x = -width / 2;
      for (const word of words) {
        const w = c.measureText(word).width + 21;
        c.strokeText(word, x + w / 2, 0);
        c.fillStyle = idx === n ? color : "#fff";
        c.fillText(word, x + w / 2, 0);
        idx++;
        x += w;
      }
    });
  });
  c.restore();
}
