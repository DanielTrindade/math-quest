import { newId } from "./id.js";

const QUEUE_KEY = "mathquest:fila";
const FEEDBACK_TIMEOUT_MS = 10000;
const MAX_BATCH = 50;
const SEND_TIMEOUT_MS = 20000;
export const DEMO = new URLSearchParams(location.search).has("demo");

export async function requestFeedback(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FEEDBACK_TIMEOUT_MS);
  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.texto || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeQueue(queue) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function record(evento) {
  if (DEMO) return;
  const registro = { id: newId(), registrado_em: new Date().toISOString(), ...evento };
  writeQueue([...readQueue(), registro]);
  flushQueue();
}

let inFlight = null;

// Quem chama durante um envio recebe o mesmo resultado, para saber o que ainda falta.
export function flushQueue() {
  inFlight ??= sendQueue().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function sendQueue() {
  while (navigator.onLine) {
    const batch = readQueue().slice(0, MAX_BATCH);
    if (batch.length === 0) break;
    try {
      const res = await fetch("/api/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventos: batch }),
        signal: AbortSignal.timeout?.(SEND_TIMEOUT_MS),
      });
      if (!res.ok) break;
    } catch {
      break;
    }
    const sent = new Set(batch.map((e) => e.id));
    writeQueue(readQueue().filter((e) => !sent.has(e.id)));
  }
  return readQueue().length;
}

window.addEventListener("online", flushQueue);
