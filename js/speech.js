import { el } from "./ui.js";

const synth = window.speechSynthesis;

function portugueseVoice() {
  const voices = synth?.getVoices().filter((v) => v.lang.toLowerCase().startsWith("pt")) || [];
  return voices.find((v) => v.lang.replace("_", "-").toLowerCase() === "pt-br") || voices[0];
}

// As vozes leem mal os símbolos matemáticos.
function spoken(text) {
  return text
    .replace(/(\d+)\/(\d+)/g, "$1 sobre $2")
    .replaceAll("×", " vezes ")
    .replaceAll("÷", " dividido por ")
    .replaceAll("−", " menos ")
    .replaceAll("cm²", "centímetros quadrados")
    .replaceAll("m²", "metros quadrados");
}

export function speakButton(text, onUse) {
  let playing = false;
  const node = el("button", { class: "btn btn--listen", type: "button" }, "🔊 Ouvir");
  const reset = () => {
    playing = false;
    node.textContent = "🔊 Ouvir";
  };
  node.addEventListener("click", () => {
    const wasPlaying = playing;
    synth.cancel();
    reset();
    if (wasPlaying) return;
    const utterance = new SpeechSynthesisUtterance(spoken(text));
    utterance.voice = portugueseVoice();
    utterance.lang = utterance.voice.lang;
    utterance.onend = reset;
    utterance.onerror = reset;
    playing = true;
    node.textContent = "⏹ Parar";
    synth.speak(utterance);
    onUse();
  });
  // No Chrome as vozes chegam depois do carregamento da página.
  const update = () => {
    node.hidden = !portugueseVoice();
  };
  update();
  if (node.hidden) synth?.addEventListener?.("voiceschanged", update, { once: true });
  return node;
}
