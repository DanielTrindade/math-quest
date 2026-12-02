const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const MAX_FIELD_LENGTH = 400;

const SYSTEM_PROMPT = `Você é um tutor de matemática para crianças de 10 a 13 anos do ensino fundamental em Manaus.
O aluno errou uma questão e disse como pensou. Explique o erro dele com carinho, em português do Brasil simples.
Regras:
- No máximo 3 frases curtas.
- Comece pelo raciocínio que o aluno contou e mostre onde ele se perdeu.
- Mostre o passo certo, sem fórmulas complicadas.
- Siga o sentido da explicação de referência, que foi revisada por uma professora.
- Use só as contas e os números que aparecem na questão e na explicação de referência. Não invente passos que o aluno não contou.
- Não use markdown nem emojis.`;

function clip(value) {
  return String(value ?? "").slice(0, MAX_FIELD_LENGTH);
}

function buildUserPrompt(body) {
  return [
    `Questão: ${clip(body.enunciado)}`,
    body.figura ? `Figura da questão (o aluno vê a imagem): ${clip(body.figura)}` : null,
    `Resposta do aluno: ${clip(body.resposta_aluno)}`,
    `Resposta correta: ${clip(body.resposta_correta)}`,
    `Como o aluno pensou: ${clip(body.raciocinio)}`,
    `Certeza do aluno: ${clip(body.certeza)}`,
    `Explicação de referência: ${clip(body.explicacao_referencia)}`,
  ].filter(Boolean).join("\n");
}

async function callGroq(body) {
  // Um espaço, quebra de linha ou aspas coladas no valor da Vercel fazem o Groq responder 404.
  const model = (process.env.GROQ_MODEL || "").trim().replace(/^["']|["']$/g, "") || DEFAULT_MODEL;
  const reasoning = model.startsWith("openai/gpt-oss")
    ? { reasoning_effort: "low", include_reasoning: false }
    : {};
  return fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_completion_tokens: 600,
      ...reasoning,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(body) },
      ],
    }),
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "metodo_nao_permitido" });
  if (!process.env.GROQ_API_KEY) return res.status(503).json({ erro: "ia_nao_configurada" });

  let groqRes = await callGroq(req.body || {});
  if (groqRes.status === 429) {
    const retryAfter = Math.min(Number(groqRes.headers.get("retry-after")) || 1, 2);
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    groqRes = await callGroq(req.body || {});
  }
  if (!groqRes.ok) return res.status(502).json({ erro: "ia_indisponivel", status: groqRes.status });

  const data = await groqRes.json();
  const texto = data.choices?.[0]?.message?.content?.trim();
  if (!texto) return res.status(502).json({ erro: "ia_sem_resposta" });
  return res.status(200).json({ texto });
}
