const app = document.getElementById("app");
const progressFill = document.getElementById("progress-fill");
// O painel da professora também importa este módulo e não tem barra de progresso.
const progressBar = progressFill?.parentElement;
const scoreEl = document.getElementById("score");

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return node;
}

export function render(...nodes) {
  window.speechSynthesis?.cancel();
  app.replaceChildren(...nodes.filter((n) => n !== null && n !== undefined));
  const target = app.querySelector("input") || app.querySelector("h1, h2");
  if (target) {
    target.setAttribute("tabindex", target.tagName === "INPUT" ? "0" : "-1");
    target.focus({ preventScroll: true });
  }
}

export function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function button(texto, onClick, variant) {
  return el("button", { class: variant ? `btn btn--${variant}` : "btn", type: "button", onClick }, texto);
}

export function options(items, onPick) {
  return el("div", { class: "options" }, items.map((item) => button(item.texto, () => onPick(item))));
}

export function setProgress(done, total) {
  progressFill.style.width = `${(done / total) * 100}%`;
  progressBar.setAttribute("aria-valuenow", String(done));
  progressBar.setAttribute("aria-valuemax", String(total));
}

export function setScore(points) {
  scoreEl.textContent = String(points);
}

// Com movimento reduzido o CSS esconde a animação e "animationend" não dispara; por isso o timeout.
export function celebrateScore(ganho) {
  const score = scoreEl.parentElement;
  score.classList.remove("score--bump");
  void score.offsetWidth;
  score.classList.add("score--bump");
  const float = el("span", { class: "score__float", "aria-hidden": "true" }, `+${ganho}`);
  score.append(float);
  setTimeout(() => float.remove(), 1000);
}
