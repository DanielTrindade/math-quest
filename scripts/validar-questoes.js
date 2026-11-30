import { readFileSync } from "node:fs";

const CONTEXTOS = new Set(["calculo_direto", "cotidiano", "reconhecer_operacao"]);
const { missao, questoes } = JSON.parse(readFileSync(new URL("../data/questoes.json", import.meta.url), "utf8"));
const problemas = [];
const ids = new Set();

if (!missao?.id || !Array.isArray(missao.certeza) || missao.certeza.length === 0) {
  problemas.push("missao: precisa de id e da lista certeza");
}

for (const q of questoes) {
  const onde = `questao ${q.id}`;
  if (ids.has(q.id)) problemas.push(`${onde}: id repetido`);
  ids.add(q.id);
  if (!/^EF\d{2}MA\d{2}$/.test(q.habilidade)) problemas.push(`${onde}: habilidade BNCC inválida`);
  if (!CONTEXTOS.has(q.contexto)) problemas.push(`${onde}: contexto inválido`);

  const corretas = q.alternativas.filter((a) => a.correta);
  if (corretas.length !== 1) problemas.push(`${onde}: precisa de exatamente 1 alternativa correta`);

  if (!q.explicacao_acerto) problemas.push(`${onde}: falta explicacao_acerto`);

  const errosPensou = new Set(q.como_pensou.map((p) => p.erro));
  if (!errosPensou.has("chute")) problemas.push(`${onde}: como_pensou precisa da opção chute`);

  for (const a of q.alternativas.filter((x) => !x.correta)) {
    if (!a.erro) problemas.push(`${onde}: alternativa ${a.id} errada sem tipo de erro`);
    else if (!errosPensou.has(a.erro)) problemas.push(`${onde}: erro ${a.erro} da alternativa ${a.id} não aparece em como_pensou`);
  }
  for (const erro of errosPensou) {
    if (!q.explicacao_reserva?.[erro]) problemas.push(`${onde}: falta explicacao_reserva para ${erro}`);
  }
}

const anos = Object.entries(missao.questoes_por_ano ?? {});
if (anos.length === 0) problemas.push("missao: precisa de questoes_por_ano");
const usadas = new Set();
for (const [ano, lista] of anos) {
  if (!/^\d$/.test(ano)) problemas.push(`ano ${ano}: o ano deve ser um dígito, como "6"`);
  if (!Array.isArray(lista) || lista.length === 0) {
    problemas.push(`ano ${ano}: lista de questões vazia`);
    continue;
  }
  if (new Set(lista).size !== lista.length) problemas.push(`ano ${ano}: questão repetida`);
  for (const id of lista) {
    if (!ids.has(id)) problemas.push(`ano ${ano}: questão ${id} não existe`);
    usadas.add(id);
  }
}
for (const id of ids) {
  if (!usadas.has(id)) problemas.push(`questao ${id}: não está em nenhum ano`);
}

if (problemas.length > 0) {
  console.error(problemas.join("\n"));
  process.exit(1);
}
console.log(`${questoes.length} questões válidas para ${anos.length} anos.`);
