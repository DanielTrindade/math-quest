const COLUNAS = {
  inicio: ["id", "registrado_em", "sessao", "aluno", "missao", "ano"],
  resposta: [
    "id", "registrado_em", "sessao", "aluno", "questao_id", "habilidade", "contexto",
    "alternativa_id", "correta", "erro_alternativa", "como_pensou", "certeza", "acerto_inseguro",
    "feedback_fonte", "feedback_texto", "ano", "missao", "explicacao_ajudou", "ouviu",
  ],
  avaliacao: ["id", "registrado_em", "sessao", "aluno", "pontos", "nota", "outra_missao", "comentario", "ano", "missao"],
};
const ABAS_LIDAS_PELO_PAINEL = ["resposta", "avaliacao"];

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const segredo = PropertiesService.getScriptProperties().getProperty("SHEETS_SECRET");
  if (!segredo || body.segredo !== segredo) return json({ ok: false, erro: "nao_autorizado" });
  // A leitura também é POST para o segredo ir no corpo, e não na URL, que aparece em logs.
  if (body.acao === "ler") return json(ler(SpreadsheetApp.getActiveSpreadsheet()));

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

function ler(planilha) {
  const resultado = { ok: true };
  ABAS_LIDAS_PELO_PAINEL.forEach((nome) => {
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
