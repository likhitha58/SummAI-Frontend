
(function () {
  // simple sentence splitter
  function splitSentences(text) {
    if (!text) return [];
    return text.match(/[^.!?]+[.!?]?/g)?.map(s => s.trim()).filter(Boolean) || [text.trim()];
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  // Dummy extractive: pick top N sentences by length * position weight
  function extractiveSummary(text, ratio = 0.15) {
    const sentences = splitSentences(text);
    if (!sentences.length) return "";

    const scored = sentences.map((s, i) => {
      const posWeight = 1 + (sentences.length - i) / sentences.length;
      return { s, score: s.length * posWeight, index: i };
    });

    scored.sort((a, b) => b.score - a.score);
    const pickCount = Math.max(1, Math.round(sentences.length * clamp(ratio, 0.05, 0.5)));
    const picked = scored.slice(0, pickCount)
      .sort((a, b) => a.index - b.index)
      .map(x => x.s);

    return picked.join(' ').replace(/\s+/g, ' ').trim();
  }

  // Dummy abstractive: compress first N words of first 3 sentences
  function abstractiveSummary(text, maxWords = 60) {
    const sentences = splitSentences(text);
    if (!sentences.length) return "";

    const head = sentences.slice(0, 3).join(' ');
    const words = head.split(/\s+/).filter(Boolean);
    const capped = words.slice(0, clamp(maxWords, 20, 400)).join(' ');
    return capped + (words.length > maxWords ? '…' : '');
  }

  // Public API: returns a promise like a real fetch
  window.summarize = async function ({ text = "", mode = "extractive", options = {} } = {}) {
    // simulate network latency
    return new Promise((resolve) => {
      setTimeout(() => {
        const trimmed = (text || "").trim();
        if (!trimmed) {
          resolve({ summary: "No input text provided.", type: mode });
          return;
        }

        if (mode === "abstractive") {
          resolve({ summary: "Abstractive: " + abstractiveSummary(trimmed, options.maxWords || 60), type: "abstractive" });
        } else {
          resolve({ summary: "Extractive: " + extractiveSummary(trimmed, options.ratio || 0.14), type: "extractive" });
        }
      }, options.delay || 650);
    });
  };
})();
