let writer;
self.onmessage = async ({ data }) => {
  try {
    const { pipeline, env } =
      await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
    env.allowLocalModels = false;
    writer ??= await pipeline(
      "text-generation",
      "onnx-community/Qwen2.5-1.5B-Instruct",
      {
        device: "webgpu",
        dtype: "q4f16",
        progress_callback: (e) => {
          if (e.status === "progress" && e.total > 10000000)
            self.postMessage({
              status: "Downloading model " + Math.floor(e.progress) + "%",
            });
        },
      },
    );
    self.postMessage({ status: "Writing on your device…" });
    const answer = await writer([{ role: "user", content: data }], {
      max_new_tokens: 520,
      return_full_text: false,
      repetition_penalty: 1.12,
    });
    const text = answer[0].generated_text;
    self.postMessage({
      text: Array.isArray(text) ? text.at(-1)?.content : text,
    });
  } catch (e) {
    self.postMessage({ error: e.message });
  }
};
