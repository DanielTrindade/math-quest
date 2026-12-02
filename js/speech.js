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
    // No Safari do iPhone, cancel() seguido de speak() às vezes descarta a fala sem erro.
    if (synth.speaking || synth.pending) synth.cancel();
    reset();
    if (wasPlaying) return;
    const utterance = new SpeechSynthesisUtterance(spoken(text));
    const voice = portugueseVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang.replace("_", "-") || "pt-BR";
    utterance.onend = reset;
    utterance.onerror = reset;
    playing = true;
    node.textContent = "⏹ Parar";
    // O iOS pausa a fila de fala quando a aba vai para segundo plano e não retoma sozinho.
    if (synth.paused) synth.resume();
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
