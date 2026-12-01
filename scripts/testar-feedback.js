import { existsSync, readFileSync, writeFileSync } from "node:fs";
import handler from "../api/feedback.js";

if (existsSync(new URL("../.env", import.meta.url))) process.loadEnvFile(new URL("../.env", import.meta.url));

if (!process.env.GROQ_API_KEY) {
  console.error("GROQ_API_KEY não configurada. Preencha o .env antes de rodar o teste.");
  process.exit(1);
}

const MODELS = (process.argv[2] || "openai/gpt-oss-120b,openai/gpt-oss-20b").split(",");
// O plano gratuito limita a ~30 req/min por modelo; 2,5 s entre chamadas fica abaixo disso.
const PAUSE_MS = 2500;
const OUTPUT = new URL("../docs/teste-feedback.md", import.meta.url);

const { questoes } = JSON.parse(readFileSync(new URL("../data/questoes.json", import.meta.url), "utf8"));

function buildCases() {
  const seen = new Set();
  const cases = [];
  for (const q of questoes) {
    if (seen.has(q.habilidade)) continue;
    seen.add(q.habilidade);
    const errada = q.alternativas.find((a) => a.erro && a.erro !== "chute");
    const pensou = q.como_pensou.find((p) => p.erro === errada.erro);
    cases.push({
      questao: q,
      erro: errada.erro,
      body: {
        questao_id: q.id,
        enunciado: q.enunciado,
        figura: q.figura_descricao || "",
        resposta_aluno: errada.texto,
        resposta_correta: q.alternativas.find((a) => a.correta).texto,
        raciocinio: pensou.texto,
        certeza: "muita",
        explicacao_referencia: q.explicacao_reserva[errada.erro],
      },
    });
  }
  return cases;
}

async function callHandler(body) {
  let status = 200;
  let payload;
  const res = {
    status(code) { status = code; return this; },
    json(data) { payload = data; return this; },
  };
  await handler({ method: "POST", body }, res);
  return { status, payload };
}

function problems(texto) {
  const found = [];
  const frases = texto.split(/[.!?]+(?=\s|$)/).filter((f) => f.trim()).length;
  if (frases > 3) found.push(`${frases} frases`);
  if (/[*_#`]|^\s*[-•]\s/m.test(texto)) found.push("markdown");
  if (/\p{Extended_Pictographic}/u.test(texto)) found.push("emoji");
  return found;
}

function cell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\n+/g, " ");
}

const cases = buildCases();
const rows = [];
for (const model of MODELS) {
  process.env.GROQ_MODEL = model;
  for (const c of cases) {
    const start = performance.now();
    const { status, payload } = await callHandler(c.body);
    const ms = Math.round(performance.now() - start);
    const texto = payload?.texto || "";
    const avisos = status === 200 ? problems(texto) : [`HTTP ${status} ${payload?.erro || ""}`.trim()];
    rows.push({ model, id: c.questao.id, habilidade: c.questao.habilidade, erro: c.erro, ms, ok: status === 200, avisos, texto });
    console.log(`${model} ${c.questao.id} ${c.erro} ${ms} ms ${avisos.join(", ") || "ok"}`);
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
}

const resumo = MODELS.map((model) => {
  const doModelo = rows.filter((r) => r.model === model);
  const ok = doModelo.filter((r) => r.ok);
  const tempos = ok.map((r) => r.ms);
  return `| \`${model}\` | ${ok.length}/${doModelo.length} | ${median(tempos)} | ${Math.max(0, ...tempos)} | ${ok.filter((r) => r.avisos.length).length} |`;
});

const detalhe = rows.map((r) =>
  `| \`${r.model}\` | ${r.id} | ${r.habilidade} | ${r.erro} | ${r.ms} | ${cell(r.avisos.join(", ") || "ok")} | ${cell(r.texto)} | |`);

writeFileSync(OUTPUT, `# Teste do feedback da IA

Gerado por \`npm run teste:feedback\` em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Manaus" })}. Um caso por habilidade: a primeira questão da habilidade, com a primeira alternativa errada, o raciocínio que corresponde a ela e certeza "muita".

Avisos automáticos: mais de 3 frases, markdown ou emoji. A coluna "Revisão" é preenchida por quem ler as respostas: confira se a explicação contradiz a de reserva ou erra a matemática.

## Resumo

| Modelo | Respostas | Mediana (ms) | Máximo (ms) | Com aviso |
|---|---|---|---|---|
${resumo.join("\n")}

## Respostas

| Modelo | Questão | Habilidade | Erro | ms | Avisos | Texto | Revisão |
|---|---|---|---|---|---|---|---|
${detalhe.join("\n")}
`);

console.log(`\nRelatório em docs/teste-feedback.md`);
