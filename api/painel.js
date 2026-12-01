import { createHash, timingSafeEqual } from "node:crypto";

// Só o que o painel usa. Ficam de fora o comentário livre da avaliação e o texto das explicações.
const CAMPOS = {
  resposta: [
    "id", "aluno", "ano", "missao", "questao_id", "habilidade", "contexto",
    "correta", "erro_alternativa", "como_pensou", "certeza", "acerto_inseguro",
  ],
  avaliacao: ["id", "aluno", "ano", "missao", "pontos", "nota", "outra_missao"],
};

// Comparar hashes de mesmo tamanho evita que o tempo de resposta revele o código aos poucos.
function sameCode(recebido, esperado) {
  const hash = (v) => createHash("sha256").update(String(v)).digest();
  return timingSafeEqual(hash(recebido), hash(esperado));
}

function pick(linhas, campos) {
  return (Array.isArray(linhas) ? linhas : []).map((linha) => Object.fromEntries(campos.map((c) => [c, linha[c] ?? ""])));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ erro: "metodo_nao_permitido" });

  const codigo = process.env.PAINEL_CODIGO;
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!codigo || !url) return res.status(503).json({ erro: "painel_nao_configurado" });
  if (!sameCode(req.headers["x-painel-codigo"] || "", codigo)) return res.status(401).json({ erro: "codigo_incorreto" });

  let dados = null;
  try {
    const sheetsRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ segredo: process.env.SHEETS_SECRET, acao: "ler" }),
      redirect: "follow",
    });
    dados = sheetsRes.ok ? await sheetsRes.json().catch(() => null) : null;
  } catch {
    dados = null;
  }
  if (!dados?.ok) return res.status(502).json({ erro: "planilha_indisponivel" });

  return res.status(200).json({
    resposta: pick(dados.resposta, CAMPOS.resposta),
    avaliacao: pick(dados.avaliacao, CAMPOS.avaliacao),
  });
}
