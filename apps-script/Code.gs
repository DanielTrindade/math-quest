const COLUNAS = {
  inicio: ["id", "registrado_em", "sessao", "aluno", "missao"],
  resposta: [
    "id", "registrado_em", "sessao", "aluno", "questao_id", "habilidade", "contexto",
    "alternativa_id", "correta", "erro_alternativa", "como_pensou", "certeza", "acerto_inseguro",
    "feedback_fonte", "feedback_texto",
  ],
  avaliacao: ["id", "registrado_em", "sessao", "aluno", "pontos", "nota", "outra_missao", "comentario"],
};

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const segredo = PropertiesService.getScriptProperties().getProperty("SHEETS_SECRET");
  if (!segredo || body.segredo !== segredo) return json({ ok: false, erro: "nao_autorizado" });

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

function obterAba(planilha, nome, colunas) {
  const aba = planilha.getSheetByName(nome) || planilha.insertSheet(nome);
  if (aba.getLastRow() === 0) aba.appendRow(colunas);
  return aba;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
