const PROGRESS_KEY = "mathquest:missao";

export function loadProgress(missao) {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
    return saved?.missao === missao ? saved : null;
  } catch {
    return null;
  }
}

// Navegador sem armazenamento disponível não pode travar a missão.
export function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    return;
  }
}
