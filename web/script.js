import { checkArtist, requestArt } from "./storyboard.js";
export const samples = __REEL_SAMPLES__;
let worker;
export async function draft(prompt, tone, mode, notify, signal) {
  const sample = samples.find((x) => x[1] === prompt);
  if (sample && mode === "auto") return [sample[2], "Example script"];
  const instruction =
    "Write a complete spoken Hinglish Instagram reel in natural Hindi (Devanagari) with English terms. 120 to 140 words in 6 short paragraphs separated by blank lines. No headings, instructions, invented statistics, PDF or DM promises. Open with a hook. End naturally. Return narration only. Tone: " +
    tone +
    ". Brief: " +
    prompt;
  if ((mode === "mac" || mode === "auto") && (await checkArtist())) {
    const raw = await requestArt("script", instruction, "", signal);
    const unique = new Set();
    const paragraphs = raw
      .split(/\n+/)
      .map((part) =>
        part
          .split(/(?<=[।.!?])\s+/)
          .filter((line) => {
            const key = line.trim().toLowerCase();
            if (!key || unique.has(key)) return false;
            unique.add(key);
            return true;
          })
          .join(" "),
      )
      .filter(Boolean);
    const text = paragraphs.join("\n\n").trim();
    if (!text) throw Error("Try a more specific script prompt.");
    return [text, "Mac draft · review wording"];
  }
  if (mode === "gpu") {
    if (
      !navigator.gpu ||
      !(await navigator.gpu.requestAdapter())?.features.has("shader-f16")
    )
      throw Error("WebGPU is unavailable. Try Chrome or paste your script.");
    signal.throwIfAborted();
    worker ??= new Worker("/ai.js", { type: "module" });
    return new Promise((resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => {
          worker?.terminate();
          worker = null;
          reject(signal.reason);
        },
        { once: true },
      );
      worker.onmessage = ({ data }) => {
        if (data.status) notify(data.status);
        else if (typeof data.text === "string" && data.text.trim())
          resolve([data.text.trim(), "Local AI • review facts and wording"]);
        else reject(Error(data.error || "Model unavailable"));
      };
      worker.onerror = () => {
        worker.terminate();
        worker = null;
        reject(Error("Model could not load. Try pasting your script."));
      };
      worker.postMessage(instruction);
    });
  }
  if (mode === "ollama") {
    const r = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5:3b",
        prompt: instruction,
        stream: false,
      }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(180000)]),
    });
    if (!r.ok)
      throw Error("Check that Ollama and qwen2.5:3b are running locally.");
    const result = await r.json();
    return [result.response.trim(), "Local Ollama"];
  }
  if (
    mode === "auto" &&
    window.LanguageModel &&
    (await window.LanguageModel.availability()) === "available"
  ) {
    const model = await window.LanguageModel.create({ signal });
    try {
      return [
        (await model.prompt(instruction, { signal })).trim(),
        "On-device AI • review before recording",
      ];
    } finally {
      model.destroy();
    }
  }
  const topic = prompt
    .replace(/^(explain|tell me about|make a reel about|how does)\s+/i, "")
    .slice(0, 100);
  return [
    tone === "Funny"
      ? `मैंने सोचा था कि आज बस पाँच मिनट में ${topic} समझ लूँगा। फिर मैंने अपना फोन खोला।

पहले वीडियो में बोला, बेसिक्स तो आपको पता ही होंगे। मुझे वहीं से डर लगने लगा।

दूसरे वीडियो में बंदे ने कहा, पहले मेरा पहला वीडियो देखो। उसका पहला वीडियो तीन घंटे का था।

मैंने दोस्त को फोन किया। भाई, तू ही समझा दे। उसने कहा, एक मिनट, लिंक भेजता हूँ।

पता है उसने क्या भेजा? वही पहला वीडियो।

अब मुझे एक बात बिल्कुल साफ़ समझ आ गई। अगली बार पाँच मिनट बोलने से पहले मैं कैलेंडर चेक करूँगा।

ऐसी और कॉमेडी के लिए फॉलो कर लो!`
      : `अगर कोई आपसे पूछे, “${topic}”, तो आप इसे एक लाइन में कैसे समझाएँगे?

चलिए, रोज़मर्रा की एक छोटी सी मिसाल से शुरू करते हैं।

पहले सोचिए कि इस कहानी में सबसे बड़ी उलझन कहाँ है।

अब उसी चीज़ को एक दूसरे नज़रिए से देखिए। यहाँ कौन सी बात बदल जाती है?

इस फर्क को समझने के लिए शुरुआत वाले सवाल पर वापस आते हैं।

अब आपकी बारी। आप इसे अपने दोस्त को कैसे समझाएँगे?`,
    "Editable outline • add your facts before recording",
  ];
}
