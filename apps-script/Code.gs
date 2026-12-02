const COLUNAS = {
  inicio: ["id", "registrado_em", "sessao", "aluno", "missao", "ano"],
  resposta: [
    "id", "registrado_em", "sessao", "aluno", "questao_id", "habilidade", "contexto",
    "alternativa_id", "correta", "erro_alternativa", "como_pensou", "certeza", "acerto_inseguro",
    "feedback_fonte", "feedback_texto", "ano", "missao", "explicacao_ajudou", "ouviu", "tempo_resposta_ms",
  ],
  avaliacao: ["id", "registrado_em", "sessao", "aluno", "pontos", "nota", "outra_missao", "comentario", "ano", "missao"],
};
const ABAS_LIDAS_PELO_PAINEL = ["resposta", "avaliacao"];
const ABAS_DAS_METRICAS = ["inicio", "resposta", "avaliacao"];
const LARGURA_METRICAS = 5;

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const segredo = PropertiesService.getScriptProperties().getProperty("SHEETS_SECRET");
  if (!segredo || body.segredo !== segredo) return json({ ok: false, erro: "nao_autorizado" });
  // A leitura também é POST para o segredo ir no corpo, e não na URL, que aparece em logs.
  if (body.acao === "ler") return json(ler(SpreadsheetApp.getActiveSpreadsheet(), ABAS_LIDAS_PELO_PAINEL));

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    (body.eventos || []).forEach((evento) => {
      const colunas = COLUNAS[evento.tipo];
      if (!colunas) return;
      const aba = obterAba(planilha, evento.tipo, colunas);
      aba.appendRow(colunas.map((c) => evento[c] ?? ""));
    });
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

function ler(planilha, nomes) {
  const resultado = { ok: true };
  nomes.forEach((nome) => {
    const aba = planilha.getSheetByName(nome);
    const linhas = aba && aba.getLastRow() > 1 ? aba.getDataRange().getValues() : [];
    const [cabecalho, ...dados] = linhas;
    const vistos = {};
    resultado[nome] = dados
      .map((linha) => Object.fromEntries(cabecalho.map((coluna, i) => [coluna, linha[i]])))
      // O reenvio da fila do navegador pode gravar a mesma linha duas vezes.
      .filter((linha) => (vistos[linha.id] ? false : (vistos[linha.id] = true)));
  });
  return resultado;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("MathQuest").addItem("Atualizar métricas", "atualizarMetricas").addToUi();
}

function atualizarMetricas() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const linhas = calcularMetricas(ler(planilha, ABAS_DAS_METRICAS));
  const aba = planilha.getSheetByName("metricas") || planilha.insertSheet("metricas");
  aba.clear();
  const intervalo = aba.getRange(1, 1, linhas.length, LARGURA_METRICAS);
  intervalo.setNumberFormat("@").setValues(linhas);
  aba.autoResizeColumns(1, LARGURA_METRICAS);
}

// Sem chamadas ao Sheets daqui para baixo, para o cálculo poder ser conferido fora do Apps Script.
function calcularMetricas(dados) {
  const verdadeiro = (v) => ["true", "verdadeiro"].indexOf(String(v).toLowerCase()) >= 0;
  const preenchido = (v) => v !== "" && v !== null && v !== undefined;
  // Linhas de demonstração ou digitadas à mão não entram na conta.
  const deAluno = (linhas) => (linhas || []).filter((l) => /^A\d{2}$/.test(l.aluno));
  const unicos = (valores) => Array.from(new Set(valores));
  const porcento = (n, total) => (total ? Math.round((n / total) * 100) + "%" : "sem dados");
  const agrupar = (linhas, chave) => linhas.reduce((grupos, l) => {
    (grupos[l[chave]] = grupos[l[chave]] || []).push(l);
    return grupos;
  }, {});

  const saida = [];
  const linha = (...celulas) => saida.push(Array.from({ length: LARGURA_METRICAS }, (_, i) => String(celulas[i] ?? "")));
  const titulo = (texto) => {
    if (saida.length) linha();
    linha(texto);
  };
  const taxa = (nome, n, total, meta) => {
    const atendido = meta && total ? (n / total >= meta / 100 ? "sim" : "não") : "";
    linha(nome, porcento(n, total), n + " de " + total, meta ? "≥ " + meta + "%" : "", atendido);
  };

  // Quem recomeça a missão responde de novo; vale a primeira tentativa de cada questão.
  const primeiras = {};
  deAluno(dados.resposta)
    .sort((a, b) => String(a.registrado_em).localeCompare(String(b.registrado_em)))
    .forEach((r) => {
      const chave = r.aluno + "|" + r.questao_id;
      if (!primeiras[chave]) primeiras[chave] = r;
    });
  const respostas = Object.keys(primeiras).map((chave) => primeiras[chave]);
  const erros = respostas.filter((r) => !verdadeiro(r.correta));
  const acertos = respostas.filter((r) => verdadeiro(r.correta));
  const declarados = erros.filter((r) => preenchido(r.como_pensou) && r.como_pensou !== "chute");

  titulo("H1. Ao errar, o aluno identifica o próprio raciocínio");
  linha("Métrica", "Valor", "Base", "Critério", "Atendido");
  taxa("Erros com raciocínio diferente de chute", declarados.length, erros.length, 70);

  titulo("H2. As opções separam erros diferentes na mesma questão");
  linha("Questão (mais erradas primeiro)", "Tipos distintos", "Erros", "Tipos marcados", "≥ 2 tipos");
  const porQuestao = agrupar(erros, "questao_id");
  Object.keys(porQuestao)
    .sort((a, b) => porQuestao[b].length - porQuestao[a].length || a.localeCompare(b, "pt", { numeric: true }))
    .forEach((q) => {
      const tipos = unicos(porQuestao[q].map((r) => r.como_pensou).filter(preenchido));
      linha(q, tipos.length, porQuestao[q].length, tipos.join(", "), tipos.length >= 2 ? "sim" : "não");
    });

  titulo("H3. Acertar o cálculo não garante o domínio");
  linha("Métrica", "Valor", "Base");
  const pares = [];
  const porAluno = agrupar(respostas, "aluno");
  Object.keys(porAluno).forEach((aluno) => {
    const porHabilidade = agrupar(porAluno[aluno], "habilidade");
    Object.keys(porHabilidade).forEach((h) => {
      const calculo = porHabilidade[h].find((r) => r.contexto === "calculo_direto");
      const cotidiano = porHabilidade[h].find((r) => r.contexto === "cotidiano");
      if (calculo && cotidiano) pares.push({ aluno, caso: verdadeiro(calculo.correta) && !verdadeiro(cotidiano.correta) });
    });
  });
  const casos = pares.filter((p) => p.caso);
  taxa("Alunos que acertam o cálculo direto e erram o cotidiano em alguma habilidade",
    unicos(casos.map((p) => p.aluno)).length, unicos(pares.map((p) => p.aluno)).length);
  taxa("Pares aluno × habilidade nessa situação", casos.length, pares.length);

  titulo("H4. A missão engaja");
  linha("Métrica", "Valor", "Base", "Critério", "Atendido");
  const inicios = deAluno(dados.inicio);
  const avaliacoes = deAluno(dados.avaliacao);
  const daMissao = (linhas, numero) => linhas.filter((l) => String(l.missao).endsWith("-" + numero));
  const alunos = (linhas) => unicos(linhas.map((l) => l.aluno));
  const comecaram = alunos(daMissao(inicios.concat(deAluno(dados.resposta), avaliacoes), 1));
  const concluiram = alunos(daMissao(avaliacoes, 1));
  taxa("Concluíram a missão 1", concluiram.length, comecaram.length, 80);
  const opinioes = {};
  daMissao(avaliacoes, 1).forEach((a) => {
    if (preenchido(a.outra_missao)) opinioes[a.aluno] = verdadeiro(a.outra_missao);
  });
  const quiseram = Object.keys(opinioes).filter((aluno) => opinioes[aluno]);
  taxa("Querem outra missão (entre quem respondeu)", quiseram.length, Object.keys(opinioes).length);
  taxa("Concluíram a missão 2 (entre quem começou a 1)", alunos(daMissao(avaliacoes, 2)).length, comecaram.length);
  const notas = avaliacoes.filter((a) => preenchido(a.nota)).map((a) => Number(a.nota));
  const media = notas.length ? (notas.reduce((s, n) => s + n, 0) / notas.length).toFixed(1).replace(".", ",") : "sem dados";
  linha("Nota média das carinhas (1 a 5)", media, notas.length + " avaliações");

  titulo("H6. Acertar não garante saber");
  linha("Habilidade", "Acertos inseguros", "Base");
  const inseguros = (linhas) => linhas.filter((r) => verdadeiro(r.acerto_inseguro)).length;
  taxa("Todas", inseguros(acertos), acertos.length);
  const porHabilidade = agrupar(acertos, "habilidade");
  Object.keys(porHabilidade).sort().forEach((h) => taxa(h, inseguros(porHabilidade[h]), porHabilidade[h].length));

  titulo("Extras (sem critério de decisão)");
  linha("Métrica", "Valor", "Base");
  const comFeedback = respostas.filter((r) => preenchido(r.feedback_fonte));
  const fonte = (nome) => comFeedback.filter((r) => r.feedback_fonte === nome);
  taxa("Explicações vindas da IA", fonte("ia").length, comFeedback.length);
  taxa("Explicações de reserva", fonte("reserva").length, comFeedback.length);
  taxa("Concordância entre a alternativa e o raciocínio (sem chutes)",
    declarados.filter((r) => r.como_pensou === r.erro_alternativa).length, declarados.length);
  [
    ["IA", fonte("ia")],
    ["reserva", fonte("reserva")],
    ["acerto com dúvida", acertos.filter((r) => verdadeiro(r.acerto_inseguro))],
  ].forEach(([nome, grupo]) => {
    const votos = grupo.filter((r) => preenchido(r.explicacao_ajudou));
    taxa("👍 nas explicações: " + nome, votos.filter((r) => r.explicacao_ajudou === "sim").length, votos.length);
  });
  unicos(respostas.map((r) => r.certeza).filter(preenchido)).sort().forEach((certeza) => {
    const com = (linhas) => linhas.filter((r) => r.certeza === certeza).length;
    taxa("Erros com certeza = " + certeza, com(erros), erros.length);
    taxa("Acertos com certeza = " + certeza, com(acertos), acertos.length);
  });

  titulo("Tempo de resposta (da questão aparecer até o clique na alternativa)");
  linha("Resultado", "Média", "Mediana", "Base");
  // Respostas gravadas antes da coluna existir ficam sem tempo e não entram na conta.
  const comTempo = respostas.filter((r) => Number(r.tempo_resposta_ms) > 0);
  const segundos = (v) => (v / 1000).toFixed(1).replace(".", ",") + " s";
  const tempo = (nome, grupo, extra) => {
    const valores = grupo.map((r) => Number(r.tempo_resposta_ms)).sort((a, b) => a - b);
    if (!valores.length) return linha(nome, "sem dados", "", "0 respostas", extra);
    const meio = Math.floor(valores.length / 2);
    const mediana = valores.length % 2 ? valores[meio] : (valores[meio - 1] + valores[meio]) / 2;
    const media = valores.reduce((s, v) => s + v, 0) / valores.length;
    linha(nome, segundos(media), segundos(mediana), valores.length + (valores.length === 1 ? " resposta" : " respostas"), extra);
  };
  const certos = comTempo.filter((r) => verdadeiro(r.correta));
  const errados = comTempo.filter((r) => !verdadeiro(r.correta));
  tempo("Todas", comTempo);
  tempo("Acerto com certeza", certos.filter((r) => !verdadeiro(r.acerto_inseguro)));
  tempo("Acerto inseguro (com dúvida)", certos.filter((r) => verdadeiro(r.acerto_inseguro)));
  tempo("Erro com muita certeza", errados.filter((r) => r.certeza === "muita_certeza"));
  tempo("Erro com dúvida", errados.filter((r) => r.certeza !== "muita_certeza"));
  linha();
  linha("Questão", "Média", "Mediana", "Base", "Acertos");
  const tempoPorQuestao = agrupar(comTempo, "questao_id");
  Object.keys(tempoPorQuestao).sort((a, b) => a.localeCompare(b, "pt", { numeric: true })).forEach((q) => {
    const grupo = tempoPorQuestao[q];
    tempo(q, grupo, grupo.filter((r) => verdadeiro(r.correta)).length + " de " + grupo.length);
  });
  return saida;
}

function obterAba(planilha, nome, colunas) {
  let aba = planilha.getSheetByName(nome);
  if (!aba) {
    aba = planilha.insertSheet(nome);
    // Sem formato de texto, o Sheets transforma valores como "5-1" (id da missão) em data.
    aba.getRange(1, 1, aba.getMaxRows(), colunas.length).setNumberFormat("@");
  }
  if (aba.getLastRow() === 0) aba.appendRow(colunas);
  // Abas criadas antes de uma coluna nova ganham o cabeçalho que falta; colunas novas sempre entram no fim.
  else if (aba.getLastColumn() < colunas.length) aba.getRange(1, 1, 1, colunas.length).setValues([colunas]);
  return aba;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
