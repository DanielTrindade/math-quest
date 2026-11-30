import { newId } from "./id.js";

const QUEUE_KEY = "mathquest:fila";
const FEEDBACK_TIMEOUT_MS = 10000;
const MAX_BATCH = 50;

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
  const registro = { id: newId(), registrado_em: new Date().toISOString(), ...evento };
  writeQueue([...readQueue(), registro]);
  flushQueue();
}

let flushing = false;

export async function flushQueue() {
  if (flushing || !navigator.onLine) return;
  const queue = readQueue().slice(0, MAX_BATCH);
  if (queue.length === 0) return;
  flushing = true;
  try {
    const res = await fetch("/api/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventos: queue }),
    });
    if (res.ok) {
      const sent = new Set(queue.map((e) => e.id));
      writeQueue(readQueue().filter((e) => !sent.has(e.id)));
    }
  } catch {
    return;
  } finally {
    flushing = false;
  }
}

window.addEventListener("online", flushQueue);
