# Arquitetura do MVP

## Visão geral

```
┌──────────────────────────────┐
│ Celular / notebook do aluno  │
│ index.html · js/ · css/      │
│ data/questoes.json           │
│ fila de registros (storage)  │
└──────┬──────────────┬────────┘
       │ POST         │ POST
       ▼              ▼
 /api/feedback    /api/registro          (Vercel Functions, Node)
       │              │
       ▼              ▼
   Groq API      Apps Script (doPost) ──► Google Sheets
                                          abas: inicio · resposta · avaliacao · painel
```

## Decisões

| Decisão | Alternativas descartadas | Motivo |
|---|---|---|
| HTML/CSS/JS puros, ES modules | React, Vue, bundler | Escopo de 1 página; qualquer integrante edita; zero build |
| Vercel (estático + `api/`) | Só GitHub Pages; Apps Script servindo a página; Cloudflare Worker | Um repo e um deploy; a chave fica no servidor; Apps Script mostra o aviso "criado por outro usuário" e roda em iframe |
| Google Sheets via Apps Script | Firebase, Supabase, banco próprio | A Ana já usa planilha; o painel sai de fórmulas; sem conta nova |
| Questões fixas em JSON | Questões geradas por IA | Corretude matemática revisada pela especialista |
| IA só explica, guiada pela reserva | IA livre | Menos alucinação; explicações consistentes com o que a Ana aprovou |

## Groq: limites

A conta usa o **plano gratuito** do Groq (sem cartão). Limites do plano gratuito, segundo a tabela de [rate limits do Groq](https://console.groq.com/docs/rate-limits), conferida em 01/12/2026:

| Modelo | Req/min | Req/dia | Tokens/min | Tokens/dia |
|---|---|---|---|---|
| `openai/gpt-oss-120b` (padrão) | 30 | 1.000 | 8.000 | 200.000 |
| `openai/gpt-oss-20b` (alternativa) | 30 | 1.000 | 8.000 | 200.000 |

O próprio Groq diz que a tabela é um resumo e pode ter exceções; o valor que vale para a conta está em console.groq.com → Settings → Limits. Se for diferente, corrija aqui.

Em 29/11/2026 os modelos Llama não estavam mais disponíveis na conta; a lista atual sai de `GET https://api.groq.com/openai/v1/models`. No teste em lote de 01/12/2026 (30 casos por modelo), a mediana foi de 0,54 s no `gpt-oss-120b` e 0,45 s no `gpt-oss-20b`, com máximo abaixo de 1 s; a revisão das respostas está em [teste-feedback.md](teste-feedback.md).

Os modelos `gpt-oss` raciocinam antes de responder: `api/feedback.js` envia `reasoning_effort: "low"` e `include_reasoning: false` e usa `max_completion_tokens: 600`, para o raciocínio não consumir o espaço da resposta.

Os limites valem **por organização e por modelo**, não por usuário nem por chave: criar outra chave não aumenta o limite, mas o `gpt-oss-120b` e o `gpt-oss-20b` têm cotas separadas. A resposta do Groq traz cabeçalhos `x-ratelimit-*` e, no 429, `retry-after`.

**Carga esperada:** cada aluno responde até 20 questões (duas missões de 10) e só os erros chamam a IA. Com 10 alunos errando metade, são ~100 chamadas na sessão; no pior caso, 200. Com uma resposta a cada ~30 s por aluno, o pico é de ~10 chamadas por minuto. Cada chamada usa ~400 tokens (prompt, raciocínio curto e resposta), o que dá:

| Limite | Uso no pico ou na sessão | Folga |
|---|---|---|
| 30 req/min | ~10 req/min | 3× |
| 8.000 tokens/min | ~4.000 tokens/min | 2× |
| 1.000 req/dia | 100 a 200 | 5× |
| 200.000 tokens/dia | 40.000 a 80.000 | 2,5× |

O limite mais apertado é o de **tokens por minuto**: se o raciocínio do modelo ficar mais longo que o esperado, ele estoura antes do de requisições. Os tokens/dia também contam o teste em lote (`npm run teste:feedback`, ~12.000 tokens por modelo) e os testes manuais; evite rodar o teste em lote no dia da sessão.

Para esse volume, basta:

1. `api/feedback.js` faz 1 nova tentativa após 429, esperando o `retry-after` (no máximo 2 s);
2. o cliente desiste em 10 s (`js/api.js`);
3. qualquer falha mostra a `explicacao_reserva`, e o evento registra `feedback_fonte: "reserva"`.

Se a latência do 120B incomodar ou aparecerem muitos 429 na sessão, troque `GROQ_MODEL` para `openai/gpt-oss-20b` na Vercel e faça um novo deploy, sem mudar código. Como as cotas são por modelo, o 20B começa com o limite zerado.

### Teste em lote

```bash
npm run teste:feedback                        # os dois modelos
npm run teste:feedback -- openai/gpt-oss-20b  # só um
```

Roda `api/feedback.js` com a `GROQ_API_KEY` do `.env` em um caso por habilidade (30 casos por modelo, ~1,5 min cada, com pausa de 2,5 s para não passar do limite por minuto). Gera `docs/teste-feedback.md` com latência mediana e máxima por modelo e o texto de cada resposta, marcando automaticamente mais de 3 frases, markdown e emoji. A contradição com a explicação de reserva e erros de matemática são conferidos por uma pessoa, na coluna "Revisão".

## Prompt

O prompt de sistema fica em `api/feedback.js`. Entrada: enunciado, resposta do aluno, resposta correta, raciocínio escolhido, certeza e explicação de referência. Saída: até 3 frases, sem markdown. Só entram textos do JSON, nunca texto livre do aluno; isso elimina injeção de prompt e vazamento de dado pessoal.

## Fila de registros

- Cada evento recebe `id` (UUID) e `registrado_em` no navegador e vai para `localStorage` (`mathquest:fila`).
- `flushQueue()` envia a fila em lotes de até 50 em cada novo evento, no carregamento da página e no evento `online`, e devolve quantos registros ainda faltam. Cada lote desiste em 20 s.
- A tela final mostra "✓ Respostas enviadas" ou a quantidade pendente, com "Tentar de novo". A contagem é a fila do aparelho inteiro.
- Só remove da fila o que a planilha confirmou (`{ ok: true }`).
- Em caso de reenvio, a planilha pode receber linhas repetidas; use `UNIQUE` pela coluna `id` no painel.

## Retomada da missão

- `js/storage.js` guarda `missao`, `sessao`, `aluno`, `ano`, `etapa` (id da missão do ano, ex.: `6-2`), `indice` e `pontos` em `localStorage` (`mathquest:missao`).
- O `indice` avança assim que a resposta é fechada, para recarregar a página não duplicar linhas nem pontos.
- Quando há explicação na tela, o evento `resposta` fica em `aguardando` até o "Continuar", para levar `explicacao_ajudou`. Recarregar nesse ponto registra o evento na abertura. Se a aba for fechada ali e nunca reaberta, a resposta não chega à planilha.
- Depois de um erro, a resposta fica em `pendente` até a explicação: ao continuar, o aluno volta para "Como você pensou?".
- Ao abrir com uma missão em andamento, a tela oferece "Continuar" ou "Começar de novo". O estado é apagado no envio da avaliação final. Quem escolhe fazer a missão 2 já fica salvo nela, então recarregar não volta para a avaliação da missão 1.

## Planilha e Apps Script

1. Crie uma planilha "MathQuest — MVP".
2. Extensões → Apps Script → cole `apps-script/Code.gs`.
3. Configurações do projeto → Propriedades do script → `SHEETS_SECRET` = um valor aleatório.
4. Implantar → Nova implantação → App da Web → Executar como **você**, acesso **qualquer pessoa**. Copie a URL para `SHEETS_WEBHOOK_URL`.
5. Coloque o mesmo segredo em `SHEETS_SECRET` na Vercel.

O endpoint é público, mas sem o segredo ele não grava nem lê nada. O segredo só existe na Vercel e nas propriedades do script.

- Gravação: `{ segredo, eventos }`. As abas são criadas com formato de texto, porque o Sheets transformaria valores como `5-1` (id da missão) em data.
- Leitura, usada pelo painel: `{ segredo, acao: "ler" }` devolve as abas `resposta` e `avaliacao` como objetos, sem linhas repetidas pelo `id`. É `POST` para o segredo não ir na URL.
- Depois de mudar o `Code.gs`, publique uma **nova versão** da implantação (Implantar → Gerenciar implantações → editar → Nova versão); a URL continua a mesma.

## Aba de métricas (`metricas`, #11)

- Na planilha, menu **MathQuest → Atualizar métricas** (recarregue a planilha para o menu aparecer; na primeira vez o Google pede autorização). A aba é apagada e reescrita a cada atualização; ela não se atualiza sozinha.
- Calcula H1, H2, H3, H4, H6 e as métricas extras de [escopo.md](escopo.md#hipóteses-e-critérios-de-decisão). A H5 vem da conversa com a Ana.
- Só entram códigos `Axx`; linhas repetidas pelo `id` contam uma vez; em cada questão vale a primeira tentativa do aluno.
- H3 compara só as habilidades em que o aluno respondeu o `calculo_direto` e o `cotidiano`.
- Tempo de resposta (#20): média e mediana de `tempo_resposta_ms` por resultado (acerto com certeza, acerto inseguro, erro com muita certeza, erro com dúvida) e por questão. A mediana é a mais confiável com poucos alunos, porque um aluno distraído puxa a média. Respostas sem tempo (gravadas antes da coluna existir) ficam de fora.
- O app mede o tempo da questão aparecer até o clique na alternativa e desconta o tempo com a tela escondida (celular bloqueado ou outra aba). Recarregar a página reinicia a contagem da questão.

## Painel da professora na aplicação (`painel.html`, em construção, #10)

- `painel.html?exemplo` abre o painel com `data/painel-exemplo.json`, respostas fictícias de 9 alunos (3 por ano), com uma linha repetida de propósito para testar a remoção de duplicadas pelo `id`.
- Sem `?exemplo`, o painel pede o código de acesso e chama `GET api/painel` com o cabeçalho `X-Painel-Codigo`. O código fica só no `sessionStorage`; nenhuma resposta vai para o `localStorage`.
- `api/painel.js` compara o código com `PAINEL_CODIGO` (comparação em tempo constante), lê a planilha pela ação `ler` do Apps Script e devolve só os campos que o painel usa. O comentário livre da avaliação e o texto das explicações não saem do servidor. Respostas: 401 código errado, 503 sem `PAINEL_CODIGO` ou sem planilha, 502 planilha fora do ar; sempre `Cache-Control: no-store`.
- Não há limite de tentativas do código: use um código longo, que não dê para adivinhar.
- Tudo é calculado no navegador a partir das linhas das abas `resposta` e `avaliacao`, mais `data/questoes.json` e `data/tipos-erro.json`:
  - resumo do ano: alunos, % de acerto, % de acertos com dúvida e quantos fizeram a missão 2;
  - turma por habilidade: barra com acerto com certeza, acerto inseguro e erro;
  - os 5 tipos de erro mais marcados (`erro_alternativa`);
  - filtro "quem precisa de ajuda em...": quem errou a habilidade, o tipo de erro, como disse que pensou e a certeza;
  - cartão por aluno: frase-resumo, barra por habilidade, erro mais frequente, erros com muita certeza e os pares em que acertou o cálculo direto e errou o cotidiano (H3).
- A % de acerto conta só o que foi respondido: quem não fez a missão 2 não perde pontos por isso.
- Barras em CSS, sem biblioteca. `@media print` esconde os controles para imprimir.
- Os botões de ano mostram quantos alunos responderam. Sem respostas, o painel mostra um cartão com "Atualizar" e um link para o exemplo; se só outro ano tem dados, atalhos para ele.
- No celular, a tabela do filtro vira um cartão por erro, com o rótulo acima de cada valor.

## Painel da professora (aba `painel`)

Feito com fórmulas sobre a aba `resposta`, sem código. Por aluno:
- acertos por habilidade (`COUNTIFS`);
- erros mais frequentes e raciocínio escolhido;
- frase-resumo: "A03 errou 3 de 4 em decimais, quase sempre por tratar decimal como inteiro";
- comparação cálculo direto × cotidiano (H3).

## Deploy

1. Importar o repositório na Vercel (framework: "Other", sem build command, output = raiz).
2. Configurar as variáveis de `.env.example`.
3. Cada push na `main` publica. PRs ganham URL de preview para testar no celular.
