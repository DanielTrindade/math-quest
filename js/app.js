import { el, render, button, options, setProgress, setScore, shuffle } from "./ui.js";
import { requestFeedback, record, flushQueue } from "./api.js";
import { newId } from "./id.js";

const ALUNO_PATTERN = /^A\d{2}$/;
const CONFIDENT = "muita_certeza";
const FACES = [
  { nota: 1, texto: "😞" },
  { nota: 2, texto: "🙁" },
  { nota: 3, texto: "😐" },
  { nota: 4, texto: "🙂" },
  { nota: 5, texto: "😄" },
];

const state = {
  missao: null,
  questoes: [],
  sessao: newId(),
  aluno: null,
  indice: 0,
  pontos: 0,
};

async function init() {
  render(el("p", { class: "loading" }, "Carregando a missão..."));
  const res = await fetch("data/questoes.json");
  const data = await res.json();
  state.missao = data.missao;
  state.questoes = data.questoes;
  setProgress(0, state.questoes.length);
  flushQueue();
  showStart();
}

function showStart() {
  const input = el("input", {
    class: "input",
    id: "aluno",
    inputmode: "text",
    autocomplete: "off",
    placeholder: "Ex.: A01",
    maxlength: "3",
  });
  const erro = el("p", { class: "loading", "aria-live": "polite" });
  const start = () => {
    const codigo = input.value.trim().toUpperCase();
    if (!ALUNO_PATTERN.test(codigo)) {
      erro.textContent = "Digite o código que está no seu cartão, como A01.";
      return;
    }
    state.aluno = codigo;
    record({ tipo: "inicio", sessao: state.sessao, aluno: state.aluno, missao: state.missao.id });
    showQuestion();
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && start());
  render(
    el("h1", {}, state.missao.titulo),
    el("p", {}, `São ${state.questoes.length} desafios. Quando errar, conte como pensou: a gente te ajuda a entender!`),
    el("label", { for: "aluno", class: "tag" }, "Seu código"),
    input,
    erro,
    button("Começar", start, "primary"),
  );
}

function withGuessLast(items) {
  return [...shuffle(items.filter((p) => p.erro !== "chute")), ...items.filter((p) => p.erro === "chute")];
}

function currentQuestion() {
  return state.questoes[state.indice];
}

function showQuestion() {
  const q = currentQuestion();
  render(
    el("span", { class: "tag" }, `Desafio ${state.indice + 1} de ${state.questoes.length}`),
    el("h2", {}, q.enunciado),
    options(shuffle(q.alternativas), (alt) => answer(q, alt)),
  );
}

function answer(q, alternativa) {
  const base = {
    sessao: state.sessao,
    aluno: state.aluno,
    questao_id: q.id,
    habilidade: q.habilidade,
    contexto: q.contexto,
    alternativa_id: alternativa.id,
    correta: Boolean(alternativa.correta),
    erro_alternativa: alternativa.erro || "",
  };
  showCertainty(q, alternativa, base);
}

function showCertainty(q, alternativa, base) {
  render(
    el("p", {}, `Você escolheu: ${alternativa.texto}`),
    el("h2", {}, "Qual é o seu grau de certeza sobre essa resposta?"),
    options(state.missao.certeza, (certeza) => reveal(q, alternativa, { ...base, certeza: certeza.id })),
  );
}

function reveal(q, alternativa, base) {
  if (!alternativa.correta) {
    showHowYouThought(q, alternativa, base);
    return;
  }
  const acertoInseguro = base.certeza !== CONFIDENT;
  state.pontos += state.missao.pontos_por_acerto;
  setScore(state.pontos);
  record({ tipo: "resposta", ...base, acerto_inseguro: acertoInseguro });
  showCorrect(q, acertoInseguro);
}

function showCorrect(q, acertoInseguro) {
  const pontos = el("p", {}, `+${state.missao.pontos_por_acerto} pontos`);
  if (!acertoInseguro) {
    render(
      el("div", { class: "feedback feedback--ok" }, el("h2", {}, "Mandou bem! 🎉"), pontos),
      button("Continuar", next, "primary"),
    );
    return;
  }
  render(
    el("div", { class: "feedback feedback--ok" }, el("h2", {}, "Você acertou! 🎉"), pontos),
    el("h2", {}, "Ficou em dúvida? Veja por que está certo:"),
    el("p", {}, q.explicacao_acerto),
    button("Entendi", next, "primary"),
  );
}

function showHowYouThought(q, alternativa, base) {
  render(
    el("div", { class: "feedback feedback--erro" },
      el("h2", {}, "Quase! Vamos entender juntos."),
      el("p", {}, `Você escolheu: ${alternativa.texto}`),
    ),
    el("h2", {}, "Como você pensou?"),
    options(withGuessLast(q.como_pensou), (pensou) => showFeedback(q, alternativa, { ...base, como_pensou: pensou.erro })),
  );
}

async function showFeedback(q, alternativa, base) {
  render(el("p", { class: "loading" }, "Preparando uma explicação para você..."));
  const correta = q.alternativas.find((a) => a.correta);
  const reserva = q.explicacao_reserva[base.como_pensou] || q.explicacao_reserva.chute;
  const textoIA = await requestFeedback({
    questao_id: q.id,
    enunciado: q.enunciado,
    resposta_aluno: alternativa.texto,
    resposta_correta: correta.texto,
    raciocinio: q.como_pensou.find((p) => p.erro === base.como_pensou)?.texto || "",
    certeza: base.certeza,
    explicacao_referencia: reserva,
  });
  const fonte = textoIA ? "ia" : "reserva";
  record({ tipo: "resposta", ...base, feedback_fonte: fonte, feedback_texto: textoIA || reserva });
  render(
    el("div", { class: "feedback feedback--erro" },
      el("h2", {}, "Olha só:"),
      el("p", {}, textoIA || reserva),
      el("p", {}, `Resposta certa: ${correta.texto}`),
    ),
    button("Continuar", next, "primary"),
  );
}

function next() {
  state.indice += 1;
  setProgress(state.indice, state.questoes.length);
  if (state.indice < state.questoes.length) showQuestion();
  else showEnd();
}

function showEnd() {
  const avaliacao = { nota: null, outra_missao: null };
  const faces = el("div", { class: "faces" }, FACES.map((f) => {
    const b = button(f.texto, () => {
      avaliacao.nota = f.nota;
      faces.querySelectorAll(".btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    });
    b.setAttribute("aria-label", `Nota ${f.nota}`);
    b.setAttribute("aria-pressed", "false");
    return b;
  }));
  const outra = el("div", { class: "options" }, ["Sim", "Não"].map((texto) => {
    const b = button(texto, () => {
      avaliacao.outra_missao = texto === "Sim";
      outra.querySelectorAll(".btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    });
    b.setAttribute("aria-pressed", "false");
    return b;
  }));
  const comentario = el("textarea", { class: "textarea", id: "comentario", maxlength: "500" });
  const enviar = () => {
    record({
      tipo: "avaliacao",
      sessao: state.sessao,
      aluno: state.aluno,
      pontos: state.pontos,
      nota: avaliacao.nota ?? "",
      outra_missao: avaliacao.outra_missao ?? "",
      comentario: comentario.value.trim(),
    });
    render(el("h1", {}, "Valeu! 🚀"), el("p", {}, "Missão concluída. Pode chamar a equipe."));
  };
  render(
    el("h1", {}, "Missão concluída! 🏆"),
    el("p", {}, `Você fez ${state.pontos} pontos.`),
    el("h2", {}, "O que você achou da missão?"),
    faces,
    el("h2", {}, "Quer fazer outra missão?"),
    outra,
    el("label", { for: "comentario", class: "tag" }, "Conta pra gente (opcional)"),
    comentario,
    button("Enviar", enviar, "primary"),
  );
}

init();
