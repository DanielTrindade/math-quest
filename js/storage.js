import { DEMO } from "./api.js";

const PROGRESS_KEY = "mathquest:missao";

// A demonstração não pode ler nem apagar a missão de um aluno salva no mesmo aparelho.
export function loadProgress(missao) {
  if (DEMO) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
    return saved?.missao === missao ? saved : null;
  } catch {
    return null;
  }
}

// Navegador sem armazenamento disponível não pode travar a missão.
export function saveProgress(progress) {
  if (DEMO) return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function clearProgress() {
  if (DEMO) return;
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    return;
  }
}
