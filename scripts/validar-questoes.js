import { existsSync, readFileSync } from "node:fs";

const CONTEXTOS = new Set(["calculo_direto", "cotidiano", "reconhecer_operacao"]);
const { missao, questoes } = JSON.parse(readFileSync(new URL("../data/questoes.json", import.meta.url), "utf8"));
const problemas = [];
const tiposErro = JSON.parse(readFileSync(new URL("../data/tipos-erro.json", import.meta.url), "utf8"));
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
  if (q.figura) {
    if (!existsSync(new URL(`../${q.figura}`, import.meta.url))) problemas.push(`${onde}: arquivo da figura não existe (${q.figura})`);
    if (!q.figura_descricao?.trim()) problemas.push(`${onde}: figura sem figura_descricao`);
  }

  const errosPensou = new Set(q.como_pensou.map((p) => p.erro));
  if (!errosPensou.has("chute")) problemas.push(`${onde}: como_pensou precisa da opção chute`);

  for (const a of q.alternativas.filter((x) => !x.correta)) {
    if (!a.erro) problemas.push(`${onde}: alternativa ${a.id} errada sem tipo de erro`);
    else if (!errosPensou.has(a.erro)) problemas.push(`${onde}: erro ${a.erro} da alternativa ${a.id} não aparece em como_pensou`);
  }
  for (const erro of errosPensou) {
    if (!tiposErro[erro]) problemas.push(`${onde}: tipo de erro ${erro} sem descrição em data/tipos-erro.json`);
    if (!q.explicacao_reserva?.[erro]) problemas.push(`${onde}: falta explicacao_reserva para ${erro}`);
  }
}

const porId = new Map(questoes.map((q) => [q.id, q]));
const anos = Object.entries(missao.missoes_por_ano ?? {});
if (anos.length === 0) problemas.push("missao: precisa de missoes_por_ano");
const missaoDe = new Map();
const idsMissao = new Set();
for (const [ano, missoes] of anos) {
  if (!/^\d$/.test(ano)) problemas.push(`ano ${ano}: o ano deve ser um dígito, como "6"`);
  if (!Array.isArray(missoes) || !missoes.some((m) => m.questoes?.length > 0)) {
    problemas.push(`ano ${ano}: precisa de pelo menos uma missão com questões`);
    continue;
  }
  const habilidadeEm = new Map();
  for (const m of missoes) {
    if (!m.id || !m.titulo || !Array.isArray(m.questoes)) problemas.push(`ano ${ano}: missão sem id, titulo ou questoes`);
    if (idsMissao.has(m.id)) problemas.push(`missão ${m.id}: id repetido`);
    idsMissao.add(m.id);
    for (const id of m.questoes ?? []) {
      if (!porId.has(id)) {
        problemas.push(`missão ${m.id}: questão ${id} não existe`);
        continue;
      }
      if (missaoDe.has(id)) problemas.push(`questao ${id}: está em duas missões (${missaoDe.get(id)} e ${m.id})`);
      missaoDe.set(id, m.id);
      // As duas questões de uma habilidade medem a H3 só se o mesmo aluno responder as duas.
      const { habilidade } = porId.get(id);
      if (habilidadeEm.has(habilidade) && habilidadeEm.get(habilidade) !== m.id) {
        problemas.push(`ano ${ano}: ${habilidade} está dividida entre ${habilidadeEm.get(habilidade)} e ${m.id}`);
      }
      habilidadeEm.set(habilidade, m.id);
    }
  }
}
for (const id of ids) {
  if (!missaoDe.has(id)) problemas.push(`questao ${id}: não está em nenhuma missão`);
}

if (problemas.length > 0) {
  console.error(problemas.join("\n"));
  process.exit(1);
}
console.log(`${questoes.length} questões válidas em ${idsMissao.size} missões de ${anos.length} anos.`);
