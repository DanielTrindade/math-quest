const MAX_EVENTOS = 50;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "metodo_nao_permitido" });
  const url = process.env.SHEETS_WEBHOOK_URL;
  if (!url) return res.status(503).json({ erro: "planilha_nao_configurada" });

  const eventos = Array.isArray(req.body?.eventos) ? req.body.eventos.slice(0, MAX_EVENTOS) : [];
  if (eventos.length === 0) return res.status(400).json({ erro: "sem_eventos" });

  const sheetsRes = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ segredo: process.env.SHEETS_SECRET, eventos }),
    redirect: "follow",
  });
  const resultado = sheetsRes.ok ? await sheetsRes.json().catch(() => null) : null;
  if (!resultado?.ok) return res.status(502).json({ erro: "planilha_indisponivel" });
  return res.status(200).json({ ok: true, recebidos: eventos.length });
}
