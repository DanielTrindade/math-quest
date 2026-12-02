import { el } from "./ui.js";

const root = document.getElementById("revisao");
const CONTEXTOS = {
  calculo_direto: "Cálculo direto",
  cotidiano: "Cotidiano",
  reconhecer_operacao: "Reconhecer a operação",
};

const state = { missao: null, questoes: new Map(), tiposErro: {}, ano: "todos", soPendentes: false };

function show(...nodes) {
  root.replaceChildren(...nodes.flat().filter((n) => n !== null && n !== undefined));
}

async function init() {
  show(el("p", { class: "loading" }, "Carregando as questões..."));
  const [dados, tipos] = await Promise.all([
    fetch("data/questoes.json").then((r) => r.json()),
    fetch("data/tipos-erro.json").then((r) => r.json()),
  ]);
  state.missao = dados.missao;
  state.questoes = new Map(dados.questoes.map((q) => [q.id, q]));
  state.tiposErro = tipos;
  const ano = new URLSearchParams(location.search).get("ano");
  if (ano && state.missao.missoes_por_ano[ano]) state.ano = ano;
  render();
}

const descricao = (erro) => state.tiposErro[erro] || erro;

function render() {
  const anos = Object.keys(state.missao.missoes_por_ano).filter((a) => state.ano === "todos" || a === state.ano);
  const todas = [...state.questoes.values()];
  const revisadas = todas.filter((q) => q.revisado_pela_especialista).length;
  show(
    header(todas.length, revisadas),
    anos.map((a) => yearSection(a)),
  );
}

function header(total, revisadas) {
  const chip = (valor, texto) => el("button", {
    class: "btn btn--chip",
    type: "button",
    "aria-pressed": String(state.ano === valor),
    onClick: () => {
      state.ano = valor;
      const url = new URL(location.href);
      if (valor === "todos") url.searchParams.delete("ano");
      else url.searchParams.set("ano", valor);
      history.replaceState(null, "", url);
      render();
    },
  }, texto);
  const pendentes = el("input", { type: "checkbox", id: "so-pendentes" });
  pendentes.checked = state.soPendentes;
  pendentes.addEventListener("change", () => {
    state.soPendentes = pendentes.checked;
    render();
    document.getElementById("so-pendentes")?.focus();
  });
  return el("header", { class: "revisao__topo" },
    el("h1", {}, "Revisão das questões"),
    el("p", {}, `${total} questões, ${revisadas} já revisadas pela especialista. Para cada questão, confira se o enunciado e o contexto fazem sentido para os alunos, se as opções de "Como você pensou?" cobrem os erros que você vê em sala e se as explicações estão claras. Marque "Aprovada" ou anote os ajustes no espaço de cada questão.`),
    el("div", { class: "revisao__controles no-print" },
      el("div", { class: "revisao__chips", role: "group", "aria-label": "Ano" },
        chip("todos", "Todos os anos"),
        Object.keys(state.missao.missoes_por_ano).map((a) => chip(a, `${a}º ano`)),
      ),
      el("label", { class: "revisao__check", for: "so-pendentes" }, pendentes, "Só as que faltam revisar"),
      el("button", { class: "btn btn--primary btn--imprimir", type: "button", onClick: () => window.print() }, "Imprimir ou salvar em PDF"),
    ),
  );
}

function yearSection(ano) {
  const missoes = state.missao.missoes_por_ano[ano].filter((m) => m.questoes.length > 0);
  return el("section", { class: "ano" },
    el("h2", { class: "ano__titulo" }, `${ano}º ano`),
    missoes.map((m) => {
      const cartoes = m.questoes
        .map((id, i) => ({ q: state.questoes.get(id), posicao: i + 1, total: m.questoes.length }))
        .filter(({ q }) => !state.soPendentes || !q.revisado_pela_especialista)
        .map(({ q, posicao, total }) => card(q, ano, m, posicao, total));
      return el("section", { class: "missao" },
        el("h3", { class: "missao__titulo" }, `${m.titulo} · ${m.questoes.length} questões`),
        cartoes.length ? cartoes : el("p", { class: "revisao__vazio" }, "Todas as questões desta missão já foram revisadas."),
      );
    }),
  );
}

function card(q, ano, missao, posicao, total) {
  const correta = q.alternativas.find((a) => a.correta);
  return el("article", { class: "questao", id: q.id },
    el("header", { class: "questao__topo" },
      el("span", { class: "questao__id" }, q.id),
      el("span", {}, `${ano}º ano · ${missao.titulo} · questão ${posicao} de ${total}`),
      el("span", { class: q.revisado_pela_especialista ? "selo selo--ok" : "selo" },
        q.revisado_pela_especialista ? "Revisada" : "Falta revisar"),
    ),
    el("p", { class: "questao__meta" },
      el("strong", {}, q.habilidade), ` · ${q.tema} · ${CONTEXTOS[q.contexto] || q.contexto}`),
    el("p", { class: "questao__enunciado" }, q.enunciado),
    q.figura ? el("figure", { class: "questao__figura" },
      el("img", { src: q.figura, alt: q.figura_descricao }),
      el("figcaption", {}, `Descrição da figura (usada pela IA e por leitores de tela): ${q.figura_descricao}`),
    ) : null,
    el("h4", {}, "Alternativas"),
    el("ul", { class: "alternativas" },
      q.alternativas.map((a) => el("li", { class: a.correta ? "alt alt--certa" : "alt" },
        el("span", { class: "alt__marca", "aria-hidden": "true" }, a.correta ? "✓" : "✗"),
        el("span", { class: "alt__texto" }, a.texto),
        el("span", { class: "alt__nota" }, a.correta ? "resposta certa" : `erro previsto: ${descricao(a.erro)}`),
      )),
    ),
    el("h4", {}, "Quando o aluno erra: \"Como você pensou?\" e a explicação de reserva"),
    el("p", { class: "questao__ajuda" }, "A explicação de reserva aparece quando a IA não responde. Quando responde, a IA segue o sentido dela."),
    el("table", { class: "pensou" },
      el("thead", {}, el("tr", {}, el("th", {}, "O aluno escolhe"), el("th", {}, "Explicação de reserva"))),
      el("tbody", {}, q.como_pensou.map((p) => el("tr", {},
        el("td", {}, el("strong", {}, p.texto), p.erro === "chute" ? null : el("span", { class: "pensou__tipo" }, descricao(p.erro))),
        el("td", {}, q.explicacao_reserva[p.erro] || "—"),
      ))),
    ),
    el("h4", {}, "Quando o aluno acerta com dúvida"),
    el("p", {}, q.explicacao_acerto),
    el("p", { class: "questao__correta" }, `Resposta certa: ${correta.texto}`),
    el("div", { class: "questao__revisao", "aria-label": "Espaço para a revisão" },
      el("span", {}, "☐ Aprovada"),
      el("span", {}, "☐ Precisa de ajustes"),
      el("div", { class: "questao__linhas" }, "Ajustes:"),
    ),
  );
}

init();
