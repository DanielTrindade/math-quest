# AGENTS.md — MathQuest (MVP)

Guia único para quem desenvolve no projeto, pessoa ou agente de IA. Leia antes de abrir uma issue ou escrever código.

## 1. O que é o projeto

MathQuest é um projeto de extensão da disciplina Práticas Extensionistas em Computação (UFAM). O produto final imaginado é um jogo de matemática para alunos do 5º ao 7º ano da rede pública de Manaus, com painel do professor por habilidade da BNCC.

Este repositório contém **apenas o MVP da Atividade 4**: uma "Missão Relâmpago" web com questões fixas, separadas por ano e em até 2 missões, que testa uma única ideia, sugerida pela especialista (professora Ana) na entrevista:

> Quando o aluno erra, perguntar **como ele pensou** e **qual o grau de certeza** revela o tipo de erro e permite devolver uma explicação específica, coisa que os apps atuais ("certo/errado") não fazem.

O MVP é aplicado presencialmente com 5 a 10 alunos do projeto social da Ana, numa sessão de 40 a 50 minutos, antes de 10/12/2026. Os resultados viram o pitch de 10 minutos (entrega 10/12, apresentação 11/12; antes eram 03/12 e 04/12).

Detalhes: [docs/escopo.md](docs/escopo.md) (o que é e o que não é, hipóteses e métricas).

## 2. Escopo em uma tela

**É:**
- Uma página web mobile-first com 60 questões de múltipla escolha, 20 por ano (5º, 6º e 7º): 10 habilidades da BNCC por ano, duas questões por habilidade, em contextos diferentes. Cada ano tem 2 missões de 10. O aluno informa o ano (5º, 6º ou 7º) e faz a missão 1 do seu ano; ao terminar, pode fazer a missão 2. As duas questões de uma habilidade ficam sempre na mesma missão.
- Figuras opcionais em SVG (`data/figuras/`) para questões de geometria e gráficos.
- Depois de toda resposta, **antes de revelar se acertou**: "Qual o seu grau de certeza?".
- Acertou com dúvida (acerto inseguro, possível chute): mostra por que a resposta está certa (`explicacao_acerto`). Vale os mesmos pontos, para o aluno não aprender a mentir a certeza.
- Errou: "Como você pensou?" → explicação curta gerada pelo Groq, com **explicação de reserva** revisada pela Ana quando a IA falhar.
- Abaixo de toda explicação: "Essa explicação te ajudou?" (👍/👎, opcional). A resposta é registrada no "Continuar".
- Botão "Ouvir" no enunciado e nas explicações (voz do navegador; some se não houver voz em português).
- Pontos simples, barra de progresso e uma avaliação final (carinhas, "quer outra missão?", comentário).
- Registro de cada resposta numa planilha Google, que é a base das métricas e do painel da professora.

**Não é:**
- Não é o jogo final. Sem login, contas, níveis, trilhas, streaks, ranking, loja ou mascote animado.
- Não tem banco de dados nem backend próprio além de duas funções serverless.
- Não tem painel do professor em código: o painel é uma aba da planilha.
- Não gera questões com IA. As questões são fixas em `data/questoes.json`.
- Não tem chat livre com a IA. O aluno só clica em opções; nenhum texto livre do aluno vai para o Groq.
- Não coleta nome, e-mail, foto ou qualquer dado pessoal. Alunos são identificados por código (`A01`, `A02`…).
- Não precisa funcionar 100% offline. Precisa **degradar bem**: sem internet, usa a explicação de reserva e guarda os registros para enviar depois.

Se uma tarefa não cabe nessa lista, ela fica fora do MVP. Anote em `docs/escopo.md` na seção "Depois do MVP".

## 3. Stack e arquitetura

- **Front-end:** HTML, CSS e JavaScript puros (ES modules). Sem framework, sem bundler, sem dependências npm.
- **Funções serverless (Vercel):** `api/feedback.js` (chama o Groq) e `api/registro.js` (encaminha eventos para a planilha).
- **IA:** Groq, modelo padrão `openai/gpt-oss-120b` (configurável por `GROQ_MODEL`). Os modelos Llama foram descontinuados no Groq.
- **Dados:** Google Sheets + Apps Script (`apps-script/Code.gs`), abas `inicio`, `resposta`, `avaliacao`.
- **Hospedagem:** Vercel (site estático + `api/`), deploy por push.

```
Celular do aluno ──► index.html + js/ + data/questoes.json   (Vercel, estático)
      │
      ├─ POST /api/feedback ──► Groq            (chave só no servidor)
      │        └─ falhou/lento? ──► explicacao_reserva do JSON
      │
      └─ POST /api/registro ──► Apps Script ──► Google Sheets
               └─ sem internet? fila no localStorage, reenvia depois
```

Limites do Groq (plano gratuito): a sessão gera ~100 chamadas à IA (no pior caso 200) com pico de ~10 por minuto; o limite é por organização e por modelo (30 req/min, 8.000 tokens/min, 1.000 req/dia, 200.000 tokens/dia). A estratégia é: 1 nova tentativa em caso de 429, timeout de 10 s no cliente e explicação de reserva. Detalhes e números em [docs/arquitetura.md](docs/arquitetura.md).

## 4. Estrutura de pastas

```
index.html              página da missão
painel.html             painel da professora (em construção, #10)
revisao.html            página de revisão das questões para a especialista (#22)
css/style.css           estilo (tokens no :root)
css/painel.css          estilo do painel
css/revisao.css         estilo da página de revisão (tela e impressão)
js/app.js               fluxo da missão (telas e estado)
js/painel.js            painel: turma por habilidade, erros, filtro e cartão por aluno
js/revisao.js           página de revisão: lê data/questoes.json e monta um cartão por questão
js/ui.js                helpers de DOM (el, render, button, options, progresso, pontos)
js/api.js               chamada de feedback e fila de registros
js/storage.js           progresso da missão no localStorage (retomada)
js/id.js                geração de ids (funciona também fora de HTTPS)
icons/, manifest.webmanifest   ícone e "Adicionar à tela inicial"
js/speech.js            leitura em voz alta
data/questoes.json      missão, questões, tipos de erro e explicações de reserva
data/tipos-erro.json    descrição de cada tipo de erro em linguagem de professor
data/painel-exemplo.json  respostas fictícias para desenvolver o painel
data/figuras/           figuras SVG das questões
api/feedback.js         função Vercel → Groq
api/registro.js         função Vercel → Apps Script
api/painel.js           função Vercel: confere o código de acesso e lê a planilha para o painel
apps-script/Code.gs     recebe eventos e grava na planilha
scripts/validar-questoes.js   validação do JSON de questões
scripts/dev-server.js   servidor local (npm start)
scripts/testar-feedback.js   teste do feedback da IA em lote (npm run teste:feedback)
.github/workflows/checks.yml  checks dos PRs: questões e sintaxe do JS
docs/                   escopo, arquitetura, questões, habilidades BNCC, design, issues, dependências
```

## 5. Como rodar

Requer **Node.js 20.12 ou mais novo** (`engines` no `package.json`): o `scripts/dev-server.js` usa `process.loadEnvFile`. Em versões antigas, `npm start` falha com `TypeError: process.loadEnvFile is not a function`. Como atualizar: [README.md](README.md#rodar).

```bash
cp .env.example .env          # preencha GROQ_API_KEY etc.
npm run check:questoes        # valida data/questoes.json
npm start                     # site + funções em http://localhost:3000
```

`npm start` roda `scripts/dev-server.js`: um servidor Node sem dependências que serve os arquivos estáticos, executa `api/*.js` com a mesma assinatura da Vercel e lê o `.env`. Não use `vercel dev`: no Windows ele falha com `EPERM ... symlink` sem o Modo de Desenvolvedor. A Vercel é usada só para o deploy.

Todo PR roda `.github/workflows/checks.yml`: `npm run check:questoes` e `node --check` em `js/`, `api/` e `scripts/`. PR com check vermelho não entra na `main`.

Sem `GROQ_API_KEY` ou `SHEETS_WEBHOOK_URL`, a missão roda até o fim: o feedback cai na explicação de reserva e os registros ficam na fila do navegador. Isso é esperado.

Para testar ou demonstrar sem registrar nada na planilha, abra com `?demo` na URL.

Para testar no celular na mesma rede Wi-Fi, abra `http://<ip-do-computador>:3000`.

Variáveis de ambiente (nunca commitar valores):

| Variável | Uso |
|---|---|
| `GROQ_API_KEY` | chave do Groq, usada só em `api/feedback.js` |
| `GROQ_MODEL` | opcional; padrão `openai/gpt-oss-120b` (alternativa mais rápida: `openai/gpt-oss-20b`) |
| `SHEETS_WEBHOOK_URL` | URL do deploy "App da Web" do Apps Script |
| `SHEETS_SECRET` | segredo compartilhado; igual à propriedade `SHEETS_SECRET` do Apps Script |
| `PAINEL_CODIGO` | código que a professora digita para abrir o painel; sem ele, `api/painel` responde 503 |

## 6. Modelo de dados

### `data/questoes.json`

```jsonc
{
  "missao": {
    "id", "titulo", "pontos_por_acerto",
    "missoes_por_ano": {
      "5": [{ "id": "5-1", "titulo": "Missão 1", "questoes": ["q3", …] },   // ordem em que o aluno responde
            { "id": "5-2", "titulo": "Missão 2", "questoes": […] }],   // opcional; vazia = não aparece
      "6": […], "7": […]
    },
    "certeza": [{ "id", "texto" }]
  },
  "questoes": [{
    "id": "q1",
    "habilidade": "EF06MA10",                 // código BNCC
    "tema": "…",
    "contexto": "calculo_direto | cotidiano | reconhecer_operacao",
    "enunciado": "…",
    "figura": "data/figuras/q25.svg",       // opcional
    "figura_descricao": "…",                // obrigatória se tem figura: texto alternativo e contexto para a IA
    "alternativas": [{ "id", "texto", "correta": true } | { "id", "texto", "erro": "<tipo_de_erro>" }],
    "como_pensou": [{ "texto", "erro": "<tipo_de_erro>" }],   // sempre inclui "chute"
    "explicacao_reserva": { "<tipo_de_erro>": "texto curto" },
    "explicacao_acerto": "por que a correta está certa (acerto inseguro)",
    "revisado_pela_especialista": false
  }]
}
```

Regras (checadas por `npm run check:questoes`):
- exatamente 1 alternativa correta;
- toda alternativa errada tem `erro`, e esse `erro` aparece em `como_pensou`;
- `como_pensou` sempre tem a opção `chute`;
- todo `erro` de `como_pensou` tem `explicacao_reserva`;
- toda questão tem `explicacao_acerto`;
- todo tipo de erro usado tem descrição em `data/tipos-erro.json`;
- toda questão está em exatamente uma missão, e as missões só citam questões que existem;
- as duas questões de uma habilidade ficam na mesma missão (senão a H3 não pode ser medida);
- se tem `figura`, o arquivo existe e `figura_descricao` não é vazia.

Os tipos de erro estão descritos em [docs/questoes.md](docs/questoes.md).

### Eventos enviados à planilha

| tipo | campos |
|---|---|
| `inicio` | id, registrado_em, sessao, aluno, missao (id da missão, ex.: `6-1`), ano |
| `resposta` | id, registrado_em, sessao, aluno, questao_id, habilidade, contexto, alternativa_id, correta, erro_alternativa, como_pensou, certeza, acerto_inseguro, feedback_fonte (`ia`/`reserva`), feedback_texto, ano, missao, explicacao_ajudou (`sim`/`nao`/vazio), ouviu (`true`/vazio), tempo_resposta_ms (da questão aparecer até o clique na alternativa, sem contar o tempo com a tela escondida) |
| `avaliacao` | id, registrado_em, sessao, aluno, pontos, nota (1–5), outra_missao, comentario, ano, missao |

Mudou um campo? Atualize `js/app.js`, `apps-script/Code.gs` e esta tabela **no mesmo PR**. Campo novo entra no fim da lista de colunas, para não desalinhar abas que já existem na planilha.

## 7. Convenções

- **Idioma:** textos de interface, dados e docs em português do Brasil. Identificadores de código JS em inglês; chaves do JSON e dos eventos em português (`questao_id`, `como_pensou`).
- **Comentários:** não comente o "o quê". Só o "porquê" não óbvio. Sem código comentado e sem cabeçalhos de arquivo.
- **DOM:** monte elementos com `el()` de `js/ui.js`. Não use `innerHTML` com texto vindo da IA ou do aluno.
- **Sem dependências** no front. Se precisar de uma, discuta na issue antes.
- **Acessibilidade mínima:** botões com pelo menos 56 px de altura, foco visível, `aria-live` nas trocas de tela, contraste AA.
- **Mobile-first:** teste em largura de 360 px. Notebooks do projeto social são o plano B.
- **Branches:** `feat/<issue>-descricao`, `fix/…`, `docs/…`. PR pequeno, uma issue por PR, referenciando `#n`.
- **Commits:** mensagem no imperativo, em português (`adiciona tela de certeza`). Sem trailers de coautoria de IA.
- **Sem menção a ferramentas de IA** em commits, nomes de branch, comentários de código, PRs, issues ou comentários no GitHub, nem rodapés do tipo "Generated with…" ou links de sessão. Agentes de IA commitam com a identidade de quem está trabalhando. O uso de IA é registrado só em `docs/escopo.md` (seção 9).

## 8. Regras de privacidade e ética (inegociáveis)

- Participantes são menores: só aplicar com **autorização dos responsáveis** e com a Ana presente.
- Nada de nome, foto, telefone ou escola na planilha ou no prompt. Só o código `Axx`.
- O comentário livre da avaliação final **não** vai para a IA. Se for analisado com IA depois, anonimize antes e registre isso na nota de uso de IA.
- A chave do Groq nunca vai para o front, para o git ou para print de tela.
- As explicações de reserva só são usadas na sessão depois de revisadas pela Ana (`revisado_pela_especialista: true`).

## 9. Uso de IA no projeto

A Atividade 4 exige uma nota de transparência no slide de metodologia. Registre em `docs/escopo.md` → "Registro de uso de IA" toda vez que usar IA para: rascunhar questões ou explicações, escrever código, analisar respostas. Inclua a ferramenta, a tarefa e quem revisou.

## 10. Definição de pronto

Uma issue está pronta quando:
1. funciona no celular (360 px) e no notebook;
2. `npm run check:questoes` passa (se mexeu nas questões);
3. o fluxo completo (código e ano → missão 1 → avaliação → missão 2 → avaliação) roda sem erro no console, nos três anos;
4. sem internet ou sem `GROQ_API_KEY`, a missão continua até o fim usando a reserva;
5. o doc afetado foi atualizado.
