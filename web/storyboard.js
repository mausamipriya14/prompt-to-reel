const engine = "http://127.0.0.1:4174";
export async function checkArtist() {
  if (
    typeof location === "undefined" ||
    location.origin !== "http://127.0.0.1:4173"
  )
    return false;
  try {
    return (
      (await (
        await fetch(engine + "/ready", { signal: AbortSignal.timeout(1600) })
      ).text()) === "reelroom-mac"
    );
  } catch {
    return false;
  }
}
export async function requestArt(operation, prompt, style, signal) {
  if (location.origin !== "http://127.0.0.1:4173")
    throw Error("Use the local Mac app to generate images.");
  const res = await fetch(engine + "/scene", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ operation, prompt, style }),
    signal,
  });
  if (!res.ok)
    throw Error(
      (await res.text()).slice(0, 300) ||
        "The local model could not finish this scene.",
    );
  return operation === "paint" ? res.blob() : res.text();
}
const pizza = [
  "A miniature pizzeria with a red scooter parked outside in a rainy city at blue hour",
  "Cream order tickets tangled in a restaurant receipt printer with a red flashing alarm",
  "A retro industrial order dispatch machine with copper pipes printing a new receipt",
  "Three conveyor belts sorting small cardboard parcels in a dark teal factory",
  "Fresh margherita pizzas baking inside a glowing brick oven with flames",
  "A red delivery scooter with pizza box outside an apartment on a rainy evening",
  "The warm neon pizzeria in the rain after a successful delivery",
];
const prompts = {
  shop: "Close-up of a golden shopping bag in a busy online retail warehouse, tiny boxes flying down a chute",
  load: "Overheated towering server racks, a warning beacon washes a dark data center in red light",
  cache:
    "Three translucent ruby memory chips stacked above a luminous computer motherboard",
  network:
    "Tiny courier robots sorting parcels in a midnight data warehouse with bright blue light trails",
  miss: "A red robot opening an empty gold drawer in a gigantic data library, surprised expression",
  hit: "A tiny red robot lifting a sparkling gold cube from a memory drawer in a giant library",
  speed:
    "A streamlined red express train racing past an old steam train at sunset",
  ruins:
    "Extreme close-up of weathered red bricks in ancient Indian monastery ruins at sunrise",
  temple:
    "Grand ancient red brick Buddhist stupa in Bihar surrounded by green trees, morning light",
  court:
    "An aerial view of an ancient brick monastery, open square courtyard with small rooms around it",
  book: "An open ancient palm leaf manuscript on a carved wooden table by an oil lamp",
  years:
    "An antique brass hourglass beside a row of stacked ancient manuscripts at sunset",
  noodle:
    "A steaming bowl of golden instant noodles on a messy college dorm desk at midnight",
  kettle:
    "A little silver electric kettle beside a flashlight on a dark dormitory desk",
  chat: "Close-up of a phone glowing on a desk beside a hot bowl of noodles at night",
  plate: "A white empty plate sliding underneath a wooden dormitory door",
  crowd:
    "A queue of adult college students in a hostel corridor each carrying a bright dinner plate",
};
export function isSet(script) {
  return (
    /kafka/i.test(script) &&
    /pizza/i.test(script) &&
    /OrderPlaced/i.test(script)
  );
}
export function promptFor(s, script) {
  if (
    isSet(script) &&
    s.i < 7 &&
    ["pizza", "delay", "publish", "log", "split", "replay", "follow"][s.i] ===
      s.kind
  )
    return pizza[s.i];
  if (/redis/i.test(script) && /Amazon/i.test(script) && s.kind === "follow")
    return "A tiny red robot waving from the top of a computer server, blue lights";
  if (/हॉस्टल/.test(script) && s.kind === "follow")
    return "A foamy sponge inside an empty noodle bowl by a dormitory sink";
  if (/नालंदा/.test(script) && s.kind === "question")
    return "Ancient red brick monastery at sunset, stone steps leading up through trees";
  if (/हॉस्टल/.test(script) && s.kind === "chat" && s.i === 5)
    return "A stern middle aged hostel warden sheepishly holding a small fork in a dorm corridor";
  if (/हॉस्टल/.test(script) && s.kind === "noodle" && s.i === 6)
    return "An empty electric kettle covered in soap bubbles in a sink";
  if (/नालंदा/.test(script) && s.i === 4)
    return "An ancient stone relief of lotus flowers beside a red brick shrine, warm evening light";
  return /नालंदा|हॉस्टल|amazon/i.test(script) ? prompts[s.kind] || "" : "";
}
export function atmosphereFor(description) {
  if (/\brain|storm|बारिश/i.test(description)) return "rain";
  if (/snow|winter|बर्फ/i.test(description)) return "snow";
  if (/oven|fire|lava|flame|आग/i.test(description)) return "fire";
  if (
    /sky|mountain|landscape|sunset|sunrise|valley|lake|पहाड़/i.test(description)
  )
    return "sky";
  return "dust";
}
export async function bitmap(file) {
  const source = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1600 / Math.max(source.width, source.height)),
      canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(source.width * ratio));
    canvas.height = Math.max(1, Math.round(source.height * ratio));
    canvas
      .getContext("2d")
      .drawImage(source, 0, 0, canvas.width, canvas.height);
    return { canvas, thumb: thumbnail(canvas) };
  } finally {
    source.close();
  }
}
function thumbnail(canvas) {
  const c = document.createElement("canvas");
  c.width = 156;
  c.height = 196;
  const scale = Math.max(c.width / canvas.width, c.height / canvas.height);
  c.getContext("2d").drawImage(
    canvas,
    (156 - canvas.width * scale) / 2,
    (196 - canvas.height * scale) / 2,
    canvas.width * scale,
    canvas.height * scale,
  );
  return c.toDataURL("image/jpeg", 0.82);
}
let cached;
export async function loadSet() {
  if (cached) return cached;
  const sheet = new Image();
  sheet.src = "/art/pizzeria.png";
  await sheet.decode();
  cached = pizza.map((description, i) => {
    const cell = i % 6,
      canvas = document.createElement("canvas");
    const w = sheet.naturalWidth / 3,
      h = sheet.naturalHeight / 2;
    canvas.width = Math.floor(w - 9);
    canvas.height = Math.floor(h - 9);
    canvas
      .getContext("2d")
      .drawImage(
        sheet,
        Math.floor((cell % 3) * w) + 4,
        Math.floor(Math.floor(cell / 3) * h) + 4,
        canvas.width,
        canvas.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    return {
      canvas,
      shot: i,
      motion: atmosphereFor(description),
      thumb: thumbnail(canvas),
      description,
    };
  });
  return cached;
}
export async function makeShot({
  scene,
  topic,
  description,
  style,
  signal,
  notify,
}) {
  let prompt = description.trim();
  if (!prompt || /[ऀ-ॿ]/.test(prompt)) {
    notify("Directing scene " + (scene.i + 1));
    const framing = [
      "Wide establishing shot",
      "Close-up detail",
      "Overhead view",
      "Low angle view",
      "Wide shot",
      "Side view",
    ][scene.i % 6];
    const line = prompt || scene.words.join(" ");
    const context = topic
      .replace(/[^a-zA-Z .-]/g, " ")
      .trim()
      .slice(0, 100);
    const brief =
      "Create an English visual based on this Indian phrase, in one short English sentence. Objects and scenery only. " +
      framing +
      ". " +
      (context ? "Film theme: " + context + ". " : "") +
      "The scene is: " +
      line.slice(0, 520);
    try {
      prompt = (await requestArt("direct", brief, style, signal))
        .trim()
        .replace(/^["“]|["”]$/g, "")
        .slice(0, 300);
    } catch (error) {
      if (!error.message.includes("unsupportedLanguage")) throw error;
      throw Error(
        "Add a short visual description in English. You can keep the narration in Hindi.",
      );
    }
  }
  if (!prompt) throw Error("Add a short English description of the shot.");
  notify("Drawing scene " + (scene.i + 1) + " on your Mac…");
  let blob;
  try {
    blob = await requestArt("paint", prompt, style, signal);
  } catch (e) {
    if (!e.message.includes("window in front")) throw e;
    notify(
      "Drawing scene " + (scene.i + 1) + " · keep the Mac window in front",
    );
    await new Promise((resolve) => setTimeout(resolve, 1500));
    signal.throwIfAborted();
    blob = await requestArt("paint", prompt, style, signal);
  }
  return {
    ...(await bitmap(blob)),
    description: prompt,
    motion: atmosphereFor(prompt),
  };
}
