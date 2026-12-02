import { el, render, button, options, setProgress, setScore, celebrateScore, shuffle } from "./ui.js";
import { requestFeedback, record, flushQueue, DEMO } from "./api.js";
import { newId } from "./id.js";
import { speakButton } from "./speech.js";
import { loadProgress, saveProgress, clearProgress } from "./storage.js";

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
  porId: new Map(),
  etapa: null,
  questoes: [],
  sessao: null,
  aluno: null,
  ano: null,
  indice: 0,
  pontos: 0,
  aguardando: null,
};

async function init() {
  if (DEMO) {
    document.querySelector(".topbar").before(el("p", { class: "demo" }, "Modo demonstração: nada é registrado"));
  }
  render(el("p", { class: "loading" }, "Carregando a missão..."));
  const res = await fetch("data/questoes.json");
  const data = await res.json();
  state.missao = data.missao;
  state.porId = new Map(data.questoes.map((q) => [q.id, q]));
  flushQueue();
  const saved = loadProgress(state.missao.id);
  // Recarregou na explicação: a resposta ainda não foi registrada.
  if (saved?.aguardando) {
    record(saved.aguardando);
    delete saved.aguardando;
    saveProgress(saved);
  }
  // Progresso salvo antes das missões por ano não tem "etapa" e não dá para retomar.
  if (saved && useStage(saved.ano, saved.etapa)) {
    showResume(saved);
    return;
  }
  clearProgress();
  showStart();
}

function stagesOf(ano) {
  return (state.missao.missoes_por_ano[ano] || []).filter((m) => m.questoes.length > 0);
}

function useStage(ano, etapaId) {
  const etapa = stagesOf(ano).find((m) => m.id === etapaId);
  if (!etapa) return false;
  Object.assign(state, { ano, etapa, questoes: etapa.questoes.map((id) => state.porId.get(id)) });
  return true;
}

function nextStage() {
  const etapas = stagesOf(state.ano);
  return etapas[etapas.indexOf(state.etapa) + 1] || null;
}

function startStage(etapa) {
  useStage(state.ano, etapa.id);
  state.indice = 0;
  setProgress(0, state.questoes.length);
  persist();
  record({ tipo: "inicio", sessao: state.sessao, aluno: state.aluno, missao: etapa.id, ano: state.ano });
}

function persist(pendente) {
  saveProgress({
    missao: state.missao.id,
    sessao: state.sessao,
    aluno: state.aluno,
    ano: state.ano,
    etapa: state.etapa.id,
    indice: state.indice,
    pontos: state.pontos,
    pendente,
    aguardando: state.aguardando,
  });
}

function showResume(saved) {
  const restart = () => {
    clearProgress();
    showStart();
  };
  render(
    el("h1", {}, "Você já começou a missão"),
    el("p", {}, `Código ${saved.aluno}, ${saved.ano}º ano, ${state.etapa.titulo}: ${saved.indice} de ${state.questoes.length} desafios respondidos.`),
    button("Continuar", () => resume(saved), "primary"),
    button("Começar de novo", restart),
  );
}

function resume({ sessao, aluno, indice, pontos, pendente }) {
  Object.assign(state, { sessao, aluno, indice, pontos });
  setScore(pontos);
  setProgress(indice, state.questoes.length);
  if (!pendente) {
    showCurrent();
    return;
  }
  const q = currentQuestion();
  const alternativa = q.alternativas.find((a) => a.id === pendente.alternativa_id);
  showHowYouThought(q, alternativa, pendente);
}

// O índice avança já aqui: recarregar na explicação não repete a questão nem os pontos.
// Com explicação na tela, o registro espera o "Continuar" para levar a opinião do aluno sobre ela.
function complete(resposta, comExplicacao) {
  const evento = { tipo: "resposta", registrado_em: new Date().toISOString(), explicacao_ajudou: "", ...resposta };
  state.indice += 1;
  if (comExplicacao) state.aguardando = evento;
  else record(evento);
  persist();
}

function sendAnswer() {
  if (!state.aguardando) return;
  record(state.aguardando);
  state.aguardando = null;
  persist();
}

function listenToExplanation(texto) {
  return speakButton(texto, () => {
    state.aguardando.ouviu = true;
    persist();
  });
}

function helpfulQuestion() {
  const opcoes = el("div", { class: "faces", role: "group", "aria-labelledby": "ajudou-label" },
    [["👍", "sim", "Sim, ajudou"], ["👎", "nao", "Não ajudou"]].map(([icone, valor, rotulo]) => {
      const b = button(icone, () => {
        state.aguardando.explicacao_ajudou = valor;
        persist();
        opcoes.querySelectorAll(".btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      });
      b.setAttribute("aria-label", rotulo);
      b.setAttribute("aria-pressed", "false");
      return b;
    }));
  return el("div", { class: "options" }, el("p", { id: "ajudou-label" }, "Essa explicação te ajudou?"), opcoes);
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
  let ano = null;
  const anos = el("div", { class: "options", role: "group", "aria-labelledby": "ano-label" },
    Object.keys(state.missao.missoes_por_ano).filter((a) => stagesOf(a).length > 0).map((a) => {
      const b = button(`${a}º ano`, () => {
        ano = a;
        anos.querySelectorAll(".btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      });
      b.setAttribute("aria-pressed", "false");
      return b;
    }));
  const start = () => {
    const codigo = DEMO ? "DEMO" : input.value.trim().toUpperCase();
    if (!DEMO && !ALUNO_PATTERN.test(codigo)) {
      erro.textContent = "Digite o código que está no seu cartão, como A01.";
      return;
    }
    if (!ano) {
      erro.textContent = "Escolha o seu ano.";
      return;
    }
    Object.assign(state, { sessao: newId(), aluno: codigo, ano, pontos: 0 });
    setScore(0);
    startStage(stagesOf(ano)[0]);
    showQuestion();
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && start());
  render(
    el("div", { class: "hero" },
      el("span", { class: "hero__art", "aria-hidden": "true" }, "🧮"),
      el("h1", {}, "MathQuest"),
      el("p", { class: "hero__sub" }, `${state.missao.titulo} ⚡`),
    ),
    el("p", {}, "Quando errar, conte como pensou: a gente te ajuda a entender!"),
    DEMO ? null : el("label", { for: "aluno", class: "tag" }, "Seu código"),
    DEMO ? null : input,
    el("p", { id: "ano-label", class: "tag" }, "Seu ano na escola"),
    anos,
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

// Só conta o tempo com a questão na tela: celular bloqueado ou aba trocada inflariam a média.
function startTimer() {
  let total = 0;
  let inicio = document.hidden ? null : performance.now();
  const onVisibility = () => {
    if (document.hidden && inicio !== null) {
      total += performance.now() - inicio;
      inicio = null;
    } else if (!document.hidden && inicio === null) {
      inicio = performance.now();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    return Math.round(total + (inicio === null ? 0 : performance.now() - inicio));
  };
}

function showQuestion() {
  const q = currentQuestion();
  let ouviu = false;
  const elapsed = startTimer();
  render(
    el("span", { class: "tag" }, `${state.etapa.titulo} · Desafio ${state.indice + 1} de ${state.questoes.length}`),
    el("h2", {}, q.enunciado),
    speakButton(q.enunciado, () => { ouviu = true; }),
    q.figura ? el("img", { class: "figura", src: q.figura, alt: q.figura_descricao }) : null,
    options(shuffle(q.alternativas), (alt) => answer(q, alt, ouviu, elapsed())),
  );
}

function answer(q, alternativa, ouviu, tempoMs) {
  const base = {
    sessao: state.sessao,
    aluno: state.aluno,
    ano: state.ano,
    missao: state.etapa.id,
    questao_id: q.id,
    habilidade: q.habilidade,
    contexto: q.contexto,
    alternativa_id: alternativa.id,
    correta: Boolean(alternativa.correta),
    erro_alternativa: alternativa.erro || "",
    ouviu: ouviu || "",
    tempo_resposta_ms: tempoMs,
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
    // Quem já soube que errou não pode recarregar e responder de novo.
    persist(base);
    showHowYouThought(q, alternativa, base);
    return;
  }
  const acertoInseguro = base.certeza !== CONFIDENT;
  state.pontos += state.missao.pontos_por_acerto;
  setScore(state.pontos);
  celebrateScore(state.missao.pontos_por_acerto);
  complete({ ...base, acerto_inseguro: acertoInseguro }, acertoInseguro);
  showCorrect(q, acertoInseguro);
}

function showCorrect(q, acertoInseguro) {
  const pontos = el("p", {}, `+${state.missao.pontos_por_acerto} pontos`);
  if (!acertoInseguro) {
    render(
      el("div", { class: "feedback feedback--ok celebrate" }, el("h2", {}, "Mandou bem! 🎉"), pontos),
      button("Continuar", next, "primary"),
    );
    return;
  }
  render(
    el("div", { class: "feedback feedback--ok celebrate" }, el("h2", {}, "Você acertou! 🎉"), pontos),
    el("h2", {}, "Ficou em dúvida? Veja por que está certo:"),
    el("p", {}, q.explicacao_acerto),
    listenToExplanation(q.explicacao_acerto),
    helpfulQuestion(),
    button("Continuar", next, "primary"),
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
    figura: q.figura_descricao || "",
    resposta_aluno: alternativa.texto,
    resposta_correta: correta.texto,
    raciocinio: q.como_pensou.find((p) => p.erro === base.como_pensou)?.texto || "",
    certeza: base.certeza,
    explicacao_referencia: reserva,
  });
  const fonte = textoIA ? "ia" : "reserva";
  complete({ ...base, feedback_fonte: fonte, feedback_texto: textoIA || reserva }, true);
  render(
    el("div", { class: "feedback feedback--erro" },
      el("h2", {}, "Olha só:"),
      el("p", {}, textoIA || reserva),
      el("p", {}, `Resposta certa: ${correta.texto}`),
    ),
    listenToExplanation(`${textoIA || reserva} Resposta certa: ${correta.texto}`),
    helpfulQuestion(),
    button("Continuar", next, "primary"),
  );
}

function next() {
  sendAnswer();
  setProgress(state.indice, state.questoes.length);
  showCurrent();
}

function showCurrent() {
  if (state.indice < state.questoes.length) showQuestion();
  else showEnd();
}

function showEnd() {
  const proxima = nextStage();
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
      ano: state.ano,
      missao: state.etapa.id,
      pontos: state.pontos,
      nota: avaliacao.nota ?? "",
      outra_missao: avaliacao.outra_missao ?? "",
      comentario: comentario.value.trim(),
    });
    if (proxima && avaliacao.outra_missao) {
      showNextStage(proxima);
      return;
    }
    clearProgress();
    showSent();
  };
  render(
    el("h1", {}, `${state.etapa.titulo} concluída! 🏆`),
    el("p", {}, `Você fez ${state.pontos} pontos.`),
    el("h2", {}, "O que você achou da missão?"),
    faces,
    proxima ? el("h2", {}, "Quer fazer outra missão?") : null,
    proxima ? outra : null,
    el("label", { for: "comentario", class: "tag" }, "Conta pra gente (opcional)"),
    comentario,
    button("Enviar", enviar, "primary"),
  );
}

// A próxima missão é salva já aqui: recarregar não volta para a avaliação que já foi enviada.
function showNextStage(etapa) {
  startStage(etapa);
  render(
    el("h1", {}, `${etapa.titulo} 🚀`),
    el("p", {}, `Mais ${etapa.questoes.length} desafios. Seus pontos continuam somando!`),
    button("Começar", showQuestion, "primary"),
  );
}

function showSent() {
  const status = el("div", { class: "status", "aria-live": "polite" });
  const send = async () => {
    status.replaceChildren(el("p", {}, "Enviando respostas..."));
    const pendentes = await flushQueue();
    if (pendentes === 0) {
      status.replaceChildren(el("p", { class: "status__ok" }, "✓ Respostas enviadas"));
      return;
    }
    const texto = pendentes === 1 ? "1 resposta aguardando" : `${pendentes} respostas aguardando`;
    status.replaceChildren(el("p", {}, `⏳ ${texto} internet`), button("Tentar de novo", send));
  };
  if (DEMO) {
    render(
      el("h1", {}, "Valeu! 🚀"),
      el("p", {}, "Demonstração concluída. Nenhuma resposta foi registrada."),
      button("Recomeçar", () => location.reload()),
    );
    return;
  }
  window.addEventListener("online", send);
  render(el("h1", {}, "Valeu! 🚀"), el("p", {}, "Missão concluída. Pode chamar a equipe."), status);
  send();
}

init();
