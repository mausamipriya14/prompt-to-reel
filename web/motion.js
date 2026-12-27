const stories = [
  [
    /kafka|काफ्का/i,
    ["pizza", "delay", "publish", "log", "split", "replay", "follow"],
  ],
  [/redis|रेडिस/i, ["shop", "load", "cache", "miss", "hit", "speed", "follow"]],
  [
    /nalanda|नालंदा/i,
    ["ruins", "temple", "court", "book", "temple", "years", "question"],
  ],
  [
    /हॉस्टल|hostel/i,
    ["noodle", "kettle", "chat", "plate", "crowd", "chat", "noodle", "follow"],
  ],
];
const names = {
  pizza: "Pizza ordered!",
  delay: "Still waiting…",
  publish: "Apache Kafka",
  log: "Event log",
  split: "Consumer groups",
  replay: "Back online",
  shop: "Flash sale",
  load: "Server overload",
  cache: "Redis",
  miss: "Cache miss",
  hit: "Cache hit",
  speed: "Response time",
  ruins: "ईंटों में छिपा राज़",
  temple: "नालंदा",
  court: "आँगन और कमरे",
  book: "ज्ञान का केंद्र",
  years: "ज्ञान की परंपरा",
  noodle: "Midnight Maggi",
  kettle: "Lights out",
  chat: "New message",
  plate: "थोड़ा सा?",
  crowd: "पूरा हॉस्टल!",
  follow: "Follow",
  question: "आपकी बारी",
};
export const options = {
  idea: "Light bulb",
  trip: "Mountain flight",
  network: "Data packets",
  ...names,
};
export function plan(script, lines, choices = {}) {
  const preset = stories.find(
    ([re], i) =>
      re.test(script) && [/pizza/i, /amazon/i, /ईंट/, /मैगी/][i].test(script),
  );
  const tokens = script.trim().split(/\s+/).length;
  let wordIndex = 0;
  return lines.map((words, i) => {
    const text = words.join(" "),
      last = i === lines.length - 1;
    const beat =
      preset?.[1][
        Math.min(
          preset[1].length - 2,
          Math.floor((wordIndex / tokens) * (preset[1].length - 1)),
        )
      ];
    wordIndex += words.length;
    const matched = /in-memory|RAM में/i.test(text)
      ? "cache"
      : /Database.*Server/i.test(text)
        ? "load"
        : /पहली Request/i.test(text)
          ? "network"
          : last && /फॉलो|follow|फ़ॉलो/i.test(text)
            ? "follow"
            : last && /[?？]$/.test(text)
              ? "question"
              : /cache hit/i.test(text)
                ? "hit"
                : /cache miss/i.test(text)
                  ? "miss"
                  : /consumer groups/i.test(text) && /kafka/i.test(script)
                    ? "split"
                    : /saved offset/i.test(text)
                      ? "replay"
                      : /partition/i.test(text) && /kafka/i.test(script)
                        ? "log"
                        : /producer/i.test(text) && /kafka/i.test(script)
                          ? "publish"
                          : /pizza order/i.test(text)
                            ? "pizza"
                            : /मिलीसेकंड/.test(text) && /दो सौ.*पाँच/.test(text)
                              ? "speed"
                              : /आठ सौ साल/.test(text) && /नालंदा/.test(script)
                                ? "years"
                                : null;
    const kind =
      choices[i] ||
      matched ||
      (preset && lines.length === preset[1].length ? preset[1][i] : null) ||
      (/database|server|backend|सर्वर/i.test(text)
        ? "network"
        : /पढ़ाई|किताब|book|study/i.test(text)
          ? "book"
          : /chat|message|मैसेज/i.test(text)
            ? "chat"
            : /pizza|पिज़्ज़ा/i.test(text)
              ? "pizza"
              : /shopping|shopping cart/i.test(text)
                ? "shop"
                : /travel|यात्रा|पहाड़|trip|सफ़र/i.test(text)
                  ? "trip"
                  : beat) ||
      ["spotlight", "cards", "idea", "type", "cards", "spotlight", "idea"][
        i % 7
      ];
    return {
      kind,
      override: !!choices[i],
      unillustrated: !preset && !choices[i],
      title: names[kind] ?? words.slice(0, 4).join(" "),
    };
  });
}
const white = "#fff8ed",
  ink = "#131029",
  red = "#ff5373",
  gold = "#ffc350",
  mint = "#53f7ca",
  sky = "#6adaff";
const clamp = (x) => Math.min(1, Math.max(0, x));
const spring = (x) =>
  1 - Math.exp(-7 * Math.max(0, x)) * Math.cos(10 * Math.max(0, x));
export function illustrate(c, s, t, p, hot, accent) {
  const k = s.kind,
    a = t - s.start,
    sin = Math.sin,
    pi = Math.PI;
  const many = (n, fn) => {
    for (let i = 0; i < n; i++) fn(i);
  };
  function at(x, y, angle, scale, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    fn();
    c.restore();
  }
  function box(x, y, w, h, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fill();
  }
  function line(x, y, u, v, col, w = 9) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function type(value, x, y, size, col = white, width = 730) {
    c.fillStyle = col;
    c.font = "900 " + size + "px Arial,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(value, x, y, width);
  }
  function card(x, y, w, h, col = white) {
    box(x - w / 2, y - h / 2 + 14, w, h, 32, ink);
    box(x - w / 2, y - h / 2, w, h, 32, col);
  }
  function badge(value, y, color = hot, w = 560) {
    at(0, y, -0.035, 0.92 + 0.08 * spring(a), () => {
      card(0, 0, w, 108, color);
      type(value, 0, 3, 52, ink, w - 50);
    });
  }
  function cable(x, y, u, v, color, phase = 0) {
    line(x, y, u, v, "#ffffff40", 12);
    many(3, (i) => {
      const m = (a * 0.74 + i / 3 + phase) % 1;
      const X = x + (u - x) * m,
        Y = y + (v - y) * m;
      dot(X, Y, 25, color + "40");
      dot(X, Y, 12, color);
      dot(X, Y, 5, white);
    });
  }
  function rack(x, y, label, col) {
    at(x, y, 0, 1, () => {
      card(0, 0, 224, 185, ink);
      many(3, (j) => {
        box(-88, -70 + j * 43, 176, 34, 9, col);
        dot(-67, -53 + j * 43, 7, ink);
        line(0, -54 + j * 43, 62, -54 + j * 43, ink, 5);
      });
      type(label, 0, 66, 28, white, 203);
    });
  }
  function rays() {
    many(14, (i) =>
      at(0, 0, (i * pi) / 7 + t * 0.13, 1, () => {
        const d = 315 + 28 * sin(t * 4 + i);
        line(0, d, 0, d + 35, i % 2 ? hot : white, 10);
      }),
    );
  }
  function face(x, y, r, happy = true) {
    at(x, y, 0, r / 100, () => {
      dot(0, 0, 100, gold);
      for (const d of [-1, 1]) {
        dot(d * 34, -18, 11, ink);
        dot(d * 60, 12, 11, "#ff8b54");
      }
      c.beginPath();
      c.moveTo(-37, 31);
      c.quadraticCurveTo(0, happy ? 74 : 0, 37, 31);
      c.strokeStyle = ink;
      c.lineWidth = 11;
      c.stroke();
    });
  }
  function phone() {
    card(0, 0, 494, 780, ink);
    box(-226, -365, 452, 730, 32, white);
    box(-84, -344, 168, 26, 20, ink);
    box(-78, 325, 156, 9, 6, ink);
  }
  function pizza() {
    dot(0, 10, 212, ink);
    dot(0, 0, 210, "#e77a37");
    dot(0, 0, 183, "#e34240");
    dot(0, 0, 168, gold);
    many(8, (j) =>
      at(0, 0, (j * pi) / 4, 1, () => {
        dot(38, -115, 29, "#bf302b");
        dot(21, -57, 10, "#519b55");
        line(0, 0, 0, -200, "#9c411e", 5);
      }),
    );
  }
  if (k === "pizza" || k === "shop") {
    phone();
    type(k === "pizza" ? "PIZZA CLUB" : "SHOP", 0, -251, 41, ink);
    at(0, -48, sin(t * 2) * 0.12, 0.78 * spring(a + 0.1), () => {
      if (k === "pizza") pizza();
      else {
        card(0, 28, 300, 275, gold);
        c.beginPath();
        c.arc(0, -100, 76, pi, 2 * pi);
        c.strokeStyle = ink;
        c.lineWidth = 21;
        c.stroke();
        type("SALE", 0, 38, 78, ink);
      }
    });
    box(-190, 177, 380, 95, 27, ink);
    type(
      k === "pizza"
        ? "ORDER SENT"
        : Math.round(100000 * clamp(p * 1.7)).toLocaleString("en-US"),
      0,
      226,
      45,
      hot,
    );
    at(155, 130 - 315 * spring(a - 0.5), 0.1, spring(a - 0.5), () => {
      card(0, 0, 342, 112, red);
      type(k === "pizza" ? "NO REPLY" : "REQUESTS", 0, 2, 43, ink);
    });
  } else if (k === "delay" || k === "load") {
    card(0, 0, 700, 700, ink);
    many(24, (j) => {
      const r = pi * 0.72 + j * 0.211;
      line(
        Math.cos(r) * 212,
        Math.sin(r) * 212 - 30,
        Math.cos(r) * 245,
        Math.sin(r) * 245 - 30,
        j < Math.floor(p * 36) ? (j < 14 ? gold : red) : "#433869",
        19,
      );
    });
    const angle = pi * 0.72 + Math.min(1, p * 1.6) * 4.81 + 0.04 * sin(a * 25);
    line(0, -30, 175 * Math.cos(angle), -30 + 175 * Math.sin(angle), red, 22);
    dot(0, -30, 34, white);
    type(
      k === "load" ? "OVERLOAD" : "WAITING" + ".".repeat(Math.floor(a * 3) % 4),
      0,
      217,
      66,
      red,
    );
  } else if (k === "publish") {
    rack(0, -284, "PRODUCER", sky);
    cable(0, -195, 0, 212, mint);
    at(0, -140 + 290 * ((a * 0.49) % 1), 0.06 * sin(t * 5), 1, () => {
      card(0, 0, 415, 112, hot);
      type("OrderPlaced", 0, 2, 48, ink);
    });
    card(0, 290, 660, 152, ink);
    many(5, (j) => {
      box(
        -296 + j * 122,
        240,
        104,
        100,
        16,
        j <= Math.floor(p * 5) ? gold : "#494062",
      );
      type(String(j), -244 + j * 122, 291, 42, ink);
    });
  } else if (
    [
      "publish",
      "delay",
      "network",
      "miss",
      "hit",
      "split",
      "replay",
      "load",
    ].includes(k)
  ) {
    const fail = ["delay", "miss", "load"].includes(k),
      split = k === "split" || k === "replay",
      cache = ["miss", "hit"].includes(k);
    const col = fail ? red : mint;
    cable(0, -255, -225, 66, sky);
    if (cache) {
      if (k === "miss" && p > 0.38) cable(0, -255, 220, 66, gold);
      if (p > 0.23) cable(-225, 66, 0, -255, col, 0.19);
    } else if (split) {
      if (k === "replay" || p < 0.3) cable(0, -255, 220, 66, mint);
    } else cable(-225, 66, 220, 66, col);

    rack(
      0,
      -255,
      split
        ? "KAFKA"
        : cache
          ? "BACKEND"
          : k === "publish"
            ? "PRODUCER"
            : "SERVER",
      sky,
    );
    rack(
      -225,
      66,
      split
        ? "KITCHEN"
        : cache
          ? "REDIS"
          : k === "publish"
            ? "EVENT"
            : "REQUEST",
      col,
    );
    rack(
      220,
      66,
      split ? "ALERTS" : k === "publish" ? "TOPIC" : "DATABASE",
      k === "hit" ? "#666580" : split && k === "split" ? red : gold,
    );
    if (k === "hit") {
      box(99, -42, 242, 228, 35, "#100e28ba");
      type("SKIP", 220, 68, 39, white);
    }
    at(0, 322, 0, spring(a - 0.26), () =>
      badge(
        {
          delay: "SLOW SERVICE",
          load: "HIGH LOAD",
          publish: "OrderPlaced",
          split: "ALERTS OFF",
          replay: "RESUMED",
          miss: "NOT FOUND",
          hit: "FROM RAM",
        }[k] || "DATA FLOW",
        0,
        split && k === "split" ? gold : col,
      ),
    );
  } else if (k === "log") {
    many(3, (j) => {
      const y = -250 + j * 202;
      card(0, y, 740, 166, ink);
      type("P" + j, -300, y, 40, white);
      many(5, (i) => {
        const x = -175 + i * 112;
        at(x, y, 0, spring(a - 0.11 * i - 0.12 * j), () => {
          box(-48, -53, 96, 106, 18, j === 1 ? hot : sky);
          type(String(i), 0, 3, 40, ink);
        });
      });
    });
    badge("OFFSET  " + Math.min(4, Math.floor(p * 5)), 353);
    dot(-175 + 112 * Math.min(4, Math.floor(p * 5)), 30, 13, hot);
  } else if (k === "cache") {
    rays();
    for (let j = 2; j >= 0; j--)
      at(
        0,
        -154 + j * 105 - 300 * (1 - spring(a + 0.1 - j * 0.12)),
        0,
        1,
        () => {
          c.scale(1, 0.48);
          c.rotate(pi / 4);
          box(-190, -190, 380, 380, 44, "#a62442");
          box(-210, -210, 380, 380, 44, red);
          if (!j) {
            dot(-81, -66, 52, white);
            box(8, 14, 107, 91, 10, white);
          }
        },
      );
    badge("IN MEMORY", 320);
  } else if (k === "speed") {
    card(0, 0, 745, 638, ink);
    [
      ["DATABASE", 200, red],
      ["CACHE", 5, mint],
    ].forEach(([label, num, col], i) => {
      const v = clamp((p - i * 0.32) * 2.6),
        y = i * 252 - 190;
      type(label, -160, y, 42, white, 280);
      type(Math.round(num * v) + " ms", 190, y, 48, col, 230);
      box(-310, y + 65, 620, 62, 25, "#373050");
      box(-310, y + 65, Math.max(10, (620 * v * num) / 200), 62, 25, col);
    });
    type("ILLUSTRATIVE", 0, 261, 26, white);
  } else if (["temple", "ruins", "court", "years", "trip"].includes(k)) {
    box(-374, -412, 748, 824, 148, "#ff9e66");
    c.save();
    c.clip();
    dot(0, -100 - 174 * p, 152, "#ffebaa");
    many(4, (i) =>
      dot(
        (i % 2 ? 1 : -1) * (300 + 90 * sin(a * 0.4 + i)),
        398 - i * 56,
        360,
        ["#9d405b", "#743653", "#552753", "#432049"][i],
      ),
    );
    if (k === "court") {
      box(-306, -300, 612, 612, 30, ink);
      many(4, (i) =>
        at(0, 0, (i * pi) / 2, 1, () =>
          many(5, (j) => {
            const x = -288 + j * 97;
            box(x, -288, 89, 89, 5, j === Math.floor(p * 5) ? gold : "#cf6242");
            box(x + 26, -218, 32, 22, 2, ink);
          }),
        ),
      );
      type("आँगन", 0, 0, 70);
    } else if (k === "years") {
      type(Math.round(800 * clamp(p * 1.7)), 0, -39, 232, ink);
      badge("YEARS", 183);
    } else if (k === "trip") {
      many(3, (j) =>
        at((j - 1) * 295, 20 + 100 * (j % 2), 0, 1, () => {
          c.fillStyle = j === 1 ? ink : "#3d3a6b";
          c.beginPath();
          c.moveTo(-320, 400);
          c.lineTo(0, -210);
          c.lineTo(320, 400);
          c.fill();
        }),
      );
      at(740 * p - 370, -200 + 70 * sin(a), -0.24, 1, () => {
        line(-80, 0, 70, 0, white, 24);
        line(-40, -48, 25, 0, white, 14);
        line(-40, 48, 25, 0, white, 14);
      });
    } else {
      if (k === "temple") {
        dot(0, 70, 170, "#983837");
        line(0, -95, 0, -263, ink, 13);
        many(3, (j) =>
          line(
            -31 - j * 14,
            -243 + j * 40,
            31 + j * 14,
            -243 + j * 40,
            gold,
            18,
          ),
        );
      }
      many(9, (i) => {
        const w = 800 - i * 76;
        at(
          0,
          374 - i * 40 + 450 * (1 - spring(a + 0.17 - i * 0.074)),
          0,
          1,
          () => {
            box(-w / 2, -26, w, 42, 4, i % 2 ? "#bb4c33" : "#da6a40");
            many(12, (j) =>
              line(
                -w / 2 + (j * w) / 12,
                -26,
                -w / 2 + (j * w) / 12,
                12,
                "#873237",
                3,
              ),
            );
          },
        );
      });
    }
    c.restore();
  } else if (k === "book") {
    rays();
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      box(0, -194, 324, 437, 24, gold);
      box(0, -220, 304, 430, 22, white);
      many(7, (j) =>
        line(
          42,
          -155 + j * 47,
          42 + 215 * clamp(a * 2 - j * 0.19),
          -155 + j * 47,
          ink,
          11,
        ),
      );
      c.restore();
    }
    line(0, -205, 0, 217, ink, 9);
  } else if (["noodle", "plate", "kettle"].includes(k)) {
    rays();
    many(3, (j) =>
      many(15, (i) =>
        dot(
          -86 + j * 83 + 17 * sin(i * 0.3 + t * 4),
          -75 - i * 14 - 30 * (t % 1),
          9,
          "#ffffff77",
        ),
      ),
    );
    if (k === "kettle") {
      dot(189, 0, 111, ink);
      dot(189, 0, 78, accent);
      card(-29, 44, 355, 394, sky);
      box(-231, -170, 405, 53, 20, ink);
      face(-30, 37, 93);
    } else {
      many(18, (j) =>
        dot(-199 + j * 23, 23 + 32 * sin(j * 3 + t * 4), 44, gold),
      );
      box(-260, 28, 520, 240, [15, 15, 190, 190], white);
      line(-270, 34, 270, 34, red, 33);
      face(0, 150, 70);
      for (const x of [0, 40])
        line(40 + x, 6, 196 + x + 28 * sin(t * 5), -245, ink, 16);
    }
  } else if (k === "crowd") {
    many(9, (i) =>
      face(
        (i % 3) * 225 - 225,
        Math.floor(i / 3) * 230 - 224 + 25 * sin(t * 4 + i),
        98 * spring(a + 0.1 - i * 0.12),
        i % 4 !== 0,
      ),
    );
  } else if (k === "chat") {
    phone();
    many(3, (j) =>
      at(
        j % 2 ? 25 : -25,
        -199 + 191 * j,
        0,
        spring(a + 0.12 - 0.45 * j),
        () => {
          card(0, 0, 338, 135, j % 2 ? mint : accent);
          many(3, (i) =>
            dot(-53 + 53 * i, 10 * sin(t * 7 + i), 15, j % 2 ? ink : white),
          );
        },
      ),
    );
  } else if (k === "follow" || k === "question") {
    rays();
    face(0, -118, 201, true);
    badge(k === "follow" ? "FOLLOW +" : "?", 223, hot, 520);
  } else {
    const n = Math.max(
        0,
        s.marks.findLastIndex((v) => v <= t),
      ),
      chunk = Math.floor(n / 3) * 3;
    if (k === "idea") {
      rays();
      dot(0, -85, 182, gold);
      box(-75, 58, 150, 100, 28, ink);
      line(-45, 116, 45, 116, white, 14);
      line(-67, -95, 0, 12, ink, 15);
      line(67, -95, 0, 12, ink, 15);
    } else if (k === "cards") {
      many(3, (j) =>
        at(
          0,
          -210 + j * 185,
          (j - 1) * 0.09,
          spring(a + 0.15 - j * 0.16),
          () => {
            card(0, 0, 655, 158, [gold, white, hot][j]);
            type(s.words[(chunk + j) % s.words.length], 0, 3, 68, ink, 565);
          },
        ),
      );
    } else if (k === "type") {
      for (let j = -1; j <= 1; j++) {
        const word = s.words[n + j];
        if (!word) continue;
        at(
          0,
          -65 + 139 * j + 0.12 * 120 * (1 - spring(t - s.marks[n])),
          0,
          1,
          () => {
            if (j === 0) card(0, 0, 710, 139, hot);
            type(word, 0, 0, j ? 75 : 106, j ? "#ffffff88" : ink, 654);
          },
        );
      }
    } else {
      rays();
      at(0, -50, 0.1 * sin(t * 4), spring(a + 0.16), () => {
        card(0, 0, 662, 353, white);
        type(s.words[n], 0, 0, 119, ink, 590);
      });
    }
    if (k !== "cards")
      badge(s.words.slice(chunk, chunk + 3).join(" "), 285, hot, 680);
  }
}
