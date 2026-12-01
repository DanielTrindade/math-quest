import { el } from "./ui.js";

const root = document.getElementById("painel");
const CODE_KEY = "mathquest:painel-codigo";
const EXEMPLO = new URLSearchParams(location.search).has("exemplo");

const state = {
  missao: null,
  questoes: new Map(),
  tiposErro: {},
  respostas: [],
  avaliacoes: [],
  ficticio: false,
  ano: null,
  habilidade: "",
  codigo: null,
};

function show(...nodes) {
  root.replaceChildren(...nodes.filter((n) => n !== null && n !== undefined));
}

// A planilha devolve booleanos como texto ("TRUE") e números como texto; o JSON de exemplo usa tipos nativos.
const isTrue = (v) => v === true || String(v).toLowerCase() === "true";

function uniqueById(rows) {
  const seen = new Set();
  return rows.filter((r) => (seen.has(r.id) ? false : seen.add(r.id)));
}

async function init() {
  show(el("p", { class: "loading" }, "Carregando o painel..."));
  const [questoes, tipos] = await Promise.all([
    fetch("data/questoes.json").then((r) => r.json()),
    fetch("data/tipos-erro.json").then((r) => r.json()),
  ]);
  state.missao = questoes.missao;
  state.questoes = new Map(questoes.questoes.map((q) => [q.id, q]));
  state.tiposErro = tipos;
  if (EXEMPLO) {
    load(await fetch("data/painel-exemplo.json").then((r) => r.json()));
    return;
  }
  let codigo = null;
  try {
    codigo = sessionStorage.getItem(CODE_KEY);
  } catch {
    codigo = null;
  }
  if (codigo) fetchData(codigo);
  else showLogin();
}

function showLogin(mensagem = "") {
  const input = el("input", { class: "input", id: "codigo", type: "password", autocomplete: "off" });
  const erro = el("p", { class: "painel__erro", "aria-live": "polite" }, mensagem);
  const entrar = () => {
    const codigo = input.value.trim();
    if (!codigo) {
      erro.textContent = "Digite o código de acesso.";
      return;
    }
    fetchData(codigo);
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && entrar());
  show(
    el("section", { class: "painel__login" },
      el("span", { class: "painel__login-icone", "aria-hidden": "true" }, "🔒"),
      el("h1", {}, "Painel da professora"),
      el("p", { class: "painel__login-texto" }, "Digite o código de acesso que a equipe do MathQuest passou para você."),
      el("label", { for: "codigo", class: "tag" }, "Código de acesso"),
      input,
      erro,
      el("button", { class: "btn btn--primary", type: "button", onClick: entrar }, "Entrar"),
      el("p", { class: "painel__login-nota" },
        "Os alunos aparecem só pelo código (A01, A02...). Quer conhecer o painel antes? ",
        el("a", { href: "painel.html?exemplo" }, "Veja um exemplo com dados fictícios"),
        "."),
    ),
  );
  input.focus();
}

async function fetchData(codigo) {
  show(el("p", { class: "loading" }, "Buscando as respostas..."));
  let res;
  try {
    res = await fetch("api/painel", { headers: { "X-Painel-Codigo": codigo } });
  } catch {
    showLogin("Sem conexão com o servidor. Tente de novo.");
    return;
  }
  if (res.status === 401) {
    forgetCode();
    showLogin("Código incorreto.");
    return;
  }
  if (!res.ok) {
    forgetCode();
    const mensagens = {
      503: "O painel ainda não está configurado no servidor (código de acesso ou planilha). Para ver com dados fictícios, abra painel.html?exemplo.",
      502: "Não foi possível ler a planilha agora. Tente de novo em instantes.",
    };
    showLogin(mensagens[res.status] || "O painel ainda não está disponível. Para ver com dados fictícios, abra painel.html?exemplo.");
    return;
  }
  state.codigo = codigo;
  try {
    sessionStorage.setItem(CODE_KEY, codigo);
  } catch {
    // Sem sessionStorage o painel funciona; só pede o código de novo ao recarregar.
  }
  load(await res.json());
}

function forgetCode() {
  try {
    sessionStorage.removeItem(CODE_KEY);
  } catch {
    return;
  }
}

function load(data) {
  state.ficticio = Boolean(data.ficticio);
  state.respostas = uniqueById(data.resposta || []).map((r) => ({ ...r, ano: String(r.ano) }));
  state.avaliacoes = uniqueById(data.avaliacao || []).map((r) => ({ ...r, ano: String(r.ano) }));
  const anos = Object.keys(state.missao.missoes_por_ano);
  state.ano = anos.find((a) => state.respostas.some((r) => r.ano === a)) || anos[0];
  render();
}

function skillsOf(ano) {
  const ordem = [];
  for (const missao of state.missao.missoes_por_ano[ano]) {
    for (const id of missao.questoes) {
      const { habilidade, tema } = state.questoes.get(id);
      if (!ordem.some((h) => h.codigo === habilidade)) ordem.push({ codigo: habilidade, tema });
    }
  }
  return ordem;
}

function tally(rows) {
  const certeza = rows.filter((r) => isTrue(r.correta) && !isTrue(r.acerto_inseguro)).length;
  const inseguro = rows.filter((r) => isTrue(r.correta) && isTrue(r.acerto_inseguro)).length;
  return { total: rows.length, certeza, inseguro, erro: rows.length - certeza - inseguro };
}

function mostCommon(values) {
  const counts = new Map();
  for (const v of values) if (v) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);
const descricao = (erro) => state.tiposErro[erro] || erro;
const certezaTexto = (id) => state.missao.certeza.find((c) => c.id === id)?.texto || id || "—";
const pensouTexto = (r) => {
  if (!r.como_pensou) return "—";
  if (r.como_pensou === "chute") return "Chutei";
  return state.questoes.get(r.questao_id)?.como_pensou.find((p) => p.erro === r.como_pensou)?.texto || r.como_pensou;
};

function bar({ total, certeza, inseguro, erro }) {
  const seg = (n, cls, rotulo) => n
    ? el("span", { class: `barra__seg barra__seg--${cls}`, style: `width:${(n / total) * 100}%`, title: `${rotulo}: ${n}` })
    : null;
  return el("div", { class: "barra", role: "img", "aria-label": `${certeza} acertos com certeza, ${inseguro} acertos inseguros e ${erro} erros, de ${total}` },
    seg(certeza, "certeza", "Acerto com certeza"),
    seg(inseguro, "inseguro", "Acerto inseguro"),
    seg(erro, "erro", "Erro"),
  );
}

function legend() {
  return el("p", { class: "legenda" },
    el("span", { class: "legenda__item" }, el("i", { class: "barra__seg--certeza" }), "acerto com certeza"),
    el("span", { class: "legenda__item" }, el("i", { class: "barra__seg--inseguro" }), "acerto inseguro (com dúvida)"),
    el("span", { class: "legenda__item" }, el("i", { class: "barra__seg--erro" }), "erro"),
  );
}

function render() {
  const rows = state.respostas.filter((r) => r.ano === state.ano);
  const skills = skillsOf(state.ano);
  if (state.habilidade && !skills.some((h) => h.codigo === state.habilidade)) state.habilidade = "";
  show(
    header(),
    rows.length === 0
      ? emptyView()
      : el("div", { class: "painel__conteudo" },
        summary(rows),
        classView(rows, skills),
        errorsView(rows),
        skillFilter(rows, skills),
        studentsView(rows, skills),
      ),
  );
}

function studentsPerYear(ano) {
  return new Set(state.respostas.filter((r) => r.ano === ano).map((r) => r.aluno)).size;
}

function emptyView() {
  const comDados = Object.keys(state.missao.missoes_por_ano).filter((a) => studentsPerYear(a) > 0);
  const semNada = comDados.length === 0;
  return el("section", { class: "vazio" },
    el("span", { class: "vazio__icone", "aria-hidden": "true" }, "📋"),
    el("h2", {}, semNada ? "Ainda não há respostas" : `Ainda não há respostas do ${state.ano}º ano`),
    semNada
      ? el("p", {}, "As respostas aparecem aqui assim que os alunos começarem a missão, separadas por ano. Cada aluno entra com o código dele (A01, A02...) e escolhe o ano.")
      : el("p", {}, `Já há respostas ${comDados.map((a) => `do ${a}º ano`).join(" e ")}.`),
    el("div", { class: "vazio__acoes no-print" },
      semNada ? null : comDados.map((a) => el("button", { class: "btn btn--chip", type: "button", onClick: () => {
        state.ano = a;
        render();
      } }, `Ver o ${a}º ano`)),
      semNada && state.codigo ? el("button", { class: "btn btn--primary btn--chip", type: "button", onClick: () => fetchData(state.codigo) }, "Atualizar") : null,
      semNada && !EXEMPLO ? el("a", { class: "vazio__link", href: "painel.html?exemplo" }, "Ver um exemplo com dados fictícios") : null,
    ),
  );
}

function header() {
  const anos = Object.keys(state.missao.missoes_por_ano);
  return el("header", { class: "painel__topo" },
    state.ficticio ? el("p", { class: "aviso" }, "Dados fictícios: servem só para testar o painel. Não são respostas de alunos.") : null,
    el("h1", {}, "Painel da professora"),
    el("div", { class: "painel__controles no-print", role: "group", "aria-label": "Ano" },
      anos.map((a) => {
        const b = el("button", { class: "btn btn--chip", type: "button", "aria-pressed": String(a === state.ano), onClick: () => {
          state.ano = a;
          render();
        } }, `${a}º ano`, studentsPerYear(a) > 0 ? el("span", { class: "chip__n", "aria-label": `${studentsPerYear(a)} alunos` }, String(studentsPerYear(a))) : null);
        return b;
      }),
    ),
  );
}

function summary(rows) {
  const alunos = new Set(rows.map((r) => r.aluno));
  const fizeramM2 = new Set(rows.filter((r) => String(r.missao).endsWith("-2")).map((r) => r.aluno));
  const t = tally(rows);
  return el("section", { class: "resumo", "aria-label": "Resumo" },
    stat(alunos.size, "alunos"),
    stat(`${pct(t.certeza + t.inseguro, t.total)}%`, "de acerto"),
    stat(`${pct(t.inseguro, t.certeza + t.inseguro)}%`, "dos acertos com dúvida"),
    stat(`${fizeramM2.size} de ${alunos.size}`, "fizeram a missão 2"),
  );
}

function stat(valor, rotulo) {
  return el("div", { class: "resumo__item" }, el("strong", {}, String(valor)), el("span", {}, rotulo));
}

function classView(rows, skills) {
  return el("section", { class: "bloco" },
    el("h2", {}, `Turma do ${state.ano}º ano por habilidade`),
    legend(),
    el("ul", { class: "habilidades" },
      skills.map((h) => {
        const t = tally(rows.filter((r) => r.habilidade === h.codigo));
        return el("li", { class: "habilidade" },
          el("div", { class: "habilidade__nome" }, el("strong", {}, h.tema), el("span", {}, h.codigo)),
          t.total ? bar(t) : el("div", { class: "barra barra--vazia" }, "sem respostas"),
          el("span", { class: "habilidade__pct" }, t.total ? `${pct(t.certeza + t.inseguro, t.total)}% · ${t.total} resp.` : "—"),
        );
      }),
    ),
  );
}

function errorsView(rows) {
  const erros = rows.filter((r) => !isTrue(r.correta));
  const top = mostCommon(erros.map((r) => r.erro_alternativa)).slice(0, 5);
  return el("section", { class: "bloco" },
    el("h2", {}, "Erros mais frequentes"),
    top.length === 0
      ? el("p", {}, "Nenhum erro registrado.")
      : el("ol", { class: "erros" },
        top.map(([erro, n]) => {
          const alunos = [...new Set(erros.filter((r) => r.erro_alternativa === erro).map((r) => r.aluno))].sort();
          return el("li", {},
            el("strong", {}, descricao(erro)),
            el("span", {}, ` ${n} ${n === 1 ? "vez" : "vezes"}, ${alunos.length} ${alunos.length === 1 ? "aluno" : "alunos"} (${alunos.join(", ")})`),
          );
        }),
      ),
  );
}

function skillFilter(rows, skills) {
  const select = el("select", { class: "input", id: "filtro-habilidade" },
    el("option", { value: "" }, "Escolha uma habilidade"),
    skills.map((h) => el("option", { value: h.codigo }, `${h.codigo} · ${h.tema}`)),
  );
  select.value = state.habilidade;
  select.addEventListener("change", () => {
    state.habilidade = select.value;
    render();
    document.getElementById("filtro-habilidade")?.focus();
  });
  const erros = rows.filter((r) => r.habilidade === state.habilidade && !isTrue(r.correta));
  return el("section", { class: "bloco" },
    el("h2", {}, "Quem precisa de ajuda em..."),
    el("label", { for: "filtro-habilidade", class: "tag" }, "Habilidade"),
    select,
    !state.habilidade ? null : erros.length === 0
      ? el("p", {}, "Ninguém errou questões dessa habilidade.")
      : el("table", { class: "tabela" },
        el("thead", {}, el("tr", {}, ["Aluno", "Questão", "Tipo de erro", "Como disse que pensou", "Certeza"].map((t) => el("th", {}, t)))),
        el("tbody", {}, erros.sort((a, b) => a.aluno.localeCompare(b.aluno)).map((r) => el("tr", {},
          el("td", { "data-rotulo": "Aluno" }, r.aluno),
          el("td", { "data-rotulo": "Questão" }, `${r.questao_id} · ${r.contexto === "cotidiano" ? "cotidiano" : "cálculo direto"}`),
          el("td", { "data-rotulo": "Tipo de erro" }, descricao(r.erro_alternativa)),
          el("td", { "data-rotulo": "Como pensou" }, pensouTexto(r)),
          el("td", { "data-rotulo": "Certeza" }, certezaTexto(r.certeza)),
        ))),
      ),
  );
}

function studentsView(rows, skills) {
  const alunos = [...new Set(rows.map((r) => r.aluno))].sort();
  return el("section", { class: "bloco" },
    el("h2", {}, "Cartão por aluno"),
    el("div", { class: "cartoes" }, alunos.map((a) => studentCard(a, rows.filter((r) => r.aluno === a), skills))),
  );
}

function summaryLine(aluno, rows, skills) {
  const erros = rows.filter((r) => !isTrue(r.correta));
  if (erros.length === 0) return `${aluno} acertou as ${rows.length} questões que respondeu.`;
  const pior = skills
    .map((h) => ({ h, t: tally(rows.filter((r) => r.habilidade === h.codigo)) }))
    .filter((x) => x.t.erro > 0)
    .sort((a, b) => b.t.erro - a.t.erro || b.t.erro / b.t.total - a.t.erro / a.t.total)[0];
  const [erro] = mostCommon(erros.filter((r) => r.habilidade === pior.h.codigo).map((r) => r.erro_alternativa))[0];
  return `${aluno} errou ${pior.t.erro} de ${pior.t.total} em ${pior.h.tema.toLowerCase()} (${pior.h.codigo}), provavelmente por: ${descricao(erro).toLowerCase()}.`;
}

function studentCard(aluno, rows, skills) {
  const erros = rows.filter((r) => !isTrue(r.correta));
  const consolidados = erros.filter((r) => r.certeza === "muita_certeza");
  const h3 = skills.filter((h) => {
    const daHabilidade = rows.filter((r) => r.habilidade === h.codigo);
    const calculo = daHabilidade.find((r) => r.contexto !== "cotidiano");
    const cotidiano = daHabilidade.find((r) => r.contexto === "cotidiano");
    return calculo && cotidiano && isTrue(calculo.correta) && !isTrue(cotidiano.correta);
  });
  const [principal] = mostCommon(erros.map((r) => r.erro_alternativa));
  const exemplo = principal && erros.find((r) => r.erro_alternativa === principal[0]);
  const fezM2 = rows.some((r) => String(r.missao).endsWith("-2"));
  return el("article", { class: "cartao" },
    el("header", { class: "cartao__topo" },
      el("h3", {}, aluno),
      el("span", { class: "tag" }, fezM2 ? "missões 1 e 2" : "só a missão 1"),
    ),
    el("p", { class: "cartao__frase" }, summaryLine(aluno, rows, skills)),
    el("ul", { class: "cartao__habilidades" },
      skills.map((h) => {
        const t = tally(rows.filter((r) => r.habilidade === h.codigo));
        return t.total === 0 ? null : el("li", {},
          el("span", { class: "cartao__tema", title: h.codigo }, h.tema),
          bar(t),
          el("span", { class: "cartao__conta" }, `${t.certeza + t.inseguro}/${t.total}`),
        );
      }),
    ),
    !principal ? null : el("dl", { class: "cartao__dados" },
      el("dt", {}, "Erro mais frequente"),
      el("dd", {}, `${descricao(principal[0])} (${principal[1]}×)`),
      el("dt", {}, "Como disse que pensou"),
      el("dd", {}, `"${pensouTexto(exemplo)}". Certeza: ${certezaTexto(exemplo.certeza).toLowerCase()}.`),
    ),
    consolidados.length === 0 ? null : el("p", { class: "cartao__alerta" },
      `Errou ${consolidados.length} ${consolidados.length === 1 ? "questão" : "questões"} com muita certeza: pode ser um equívoco consolidado, não só uma lacuna.`),
    h3.length === 0 ? null : el("p", { class: "cartao__alerta" },
      `Acertou o cálculo e errou o problema do cotidiano em: ${h3.map((h) => h.tema.toLowerCase()).join("; ")}.`),
  );
}

init();
