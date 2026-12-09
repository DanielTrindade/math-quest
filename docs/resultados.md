# Resultados da sessão e decisão (#15)

Modelo para preencher logo depois da sessão (#14). Os critérios vêm de [escopo.md](escopo.md#hipóteses-e-critérios-de-decisão) e foram definidos **antes** da aplicação: não mude critério depois de ver os números. Este arquivo vira os slides 3 (métricas e resultados) e 4 (aprendizado e decisão) do pitch (#16).

## Situação em 09/12/2026: sessão não realizada

Nenhum aluno usou o MVP antes da entrega. A rede pública já estava de férias, as escolas particulares estavam em recuperação, e a sessão numa turma da rede pública, cuja professora tinha cedido a aula, não pôde ser feita. Com base zero, H1 a H6 ficam **inconclusivas**, e pela regra abaixo a decisão é **perseverar com ressalva**: manter a ideia e aplicar no início do ano letivo. O pitch (`docs/pitch/`) usa os dados que existem sem alunos: o teste em lote da IA ([teste-feedback.md](teste-feedback.md)) e o teste do modo sem internet (README). A especialista está revisando as questões e vai mandar os ajustes por Word ou no papel, porque a página de revisão não deixou digitar nem selecionar no aparelho dela.

As tabelas abaixo continuam valendo para a sessão adiada.

## Como preencher

1. Antes de sair do local da sessão, confira na planilha se cada código `Axx` tem linhas em `inicio`, `resposta` e `avaliacao` (#14).
2. Na planilha, menu **MathQuest → Atualizar métricas**. A aba `metricas` calcula H1, H2, H3, H4 e H6 ([arquitetura.md](arquitetura.md#aba-de-métricas-metricas-11)).
3. Copie os números para as tabelas abaixo **sempre com a base** ("7 de 9", não só "78%"). Com 5 a 10 alunos, um aluno muda a porcentagem em 10 pontos ou mais.
4. A H5 vem da conversa com a Ana sobre o painel; anote na hora.
5. As falas vão para "Síntese qualitativa" só com o código do aluno, nunca com o nome.

## Dados da sessão

| Item | Valor |
|---|---|
| Data e local | |
| Alunos (códigos usados) | |
| Por ano (5º / 6º / 7º) | |
| Aparelhos (celular dos alunos / notebook) | |
| Duração real da missão | |
| Explicações da IA × de reserva (aba `metricas`, "Extras") | |
| Problemas técnicos (internet, travamentos, fila de registros) | |
| Registros que chegaram × esperados | |

## Esperado × real

Resultado: **confirmada** (atingiu o critério), **refutada** (não atingiu) ou **inconclusiva** (base pequena demais para dizer, por exemplo menos de 5 erros na H1).

| Hipótese | Esperado (critério) | Real (valor e base) | Onde está na aba `metricas` | Resultado |
|---|---|---|---|---|
| H1. Ao errar, o aluno identifica o próprio raciocínio | ≥ 70% dos erros com `como_pensou` ≠ `chute` | | H1, "Erros com raciocínio diferente de chute" | |
| H2. As opções separam erros diferentes na mesma questão | ≥ 2 tipos de raciocínio nas questões mais erradas | | H2, primeiras linhas (questões mais erradas) | |
| H3. Acertar o cálculo não garante o domínio | qualquer valor relevante confirma a Ana | | H3, "Alunos que acertam o cálculo direto e erram o cotidiano…" | |
| H4. A missão engaja | ≥ 80% concluem a missão 1 | | H4, "Concluíram a missão 1" (e outra missão, missão 2, nota média) | |
| H5. O painel é útil para a professora | nota da Ana ≥ 4 e 1 ação concreta definida | | conversa com a Ana (abaixo) | |
| H6. Acertar não garante saber | qualquer valor relevante justifica medir certeza nos acertos | | H6, "Todas" e por habilidade | |

Para a H2, liste as 3 questões mais erradas e os tipos marcados em cada uma:

| Questão | Erros | Tipos de raciocínio marcados |
|---|---|---|
| | | |
| | | |
| | | |

## H5: conversa com a Ana

| Pergunta | Resposta |
|---|---|
| Nota do painel (1 a 5) | |
| "Que ação você faria com isso?" | |
| O que falta no painel | |
| Algum aluno em que o painel mostrou algo que ela não sabia? (só o código) | |

## Métricas extras (sem critério de decisão)

| Métrica | Valor e base | Leitura |
|---|---|---|
| Concordância entre a alternativa e o raciocínio (sem chutes) | | o aluno sabe dizer o que fez? |
| 👍 nas explicações: IA / reserva / acerto com dúvida | | a explicação ajudou? |
| Erros com "muita certeza" × com dúvida | | equívoco consolidado × lacuna |
| Mediana do tempo: erro com muita certeza × erro com dúvida | | erro rápido e confiante reforça equívoco consolidado |
| Mediana do tempo: acerto com certeza × acerto inseguro | | acerto lento com dúvida = "quase lá" |
| Querem outra missão / concluíram a missão 2 | | |
| Nota média das carinhas | | |

## Síntese qualitativa

Falas e observações anotadas na sessão, agrupadas por tema. Use só o código (`A03`) ou o papel ("Ana", "equipe").

| Tema | Fala ou observação | Quem |
|---|---|---|
| Entendimento das telas (onde travaram) | | |
| "Como você pensou?" (as opções faziam sentido?) | | |
| Explicações (entenderam? leram? ouviram?) | | |
| Engajamento (pontos, vontade de continuar) | | |
| Comentários da avaliação final | | |

Se usar IA para resumir as falas ou os comentários: anonimize antes (sem nome, escola ou detalhe que identifique) e registre em [escopo.md](escopo.md#registro-de-uso-de-ia).

## Decisão: perseverar ou pivotar

Regra combinada antes da sessão: **se H1 ou H2 falharem, pivotar** a forma de diagnosticar (por exemplo, conversa guiada pelo professor ou diagnóstico fora do app). As outras hipóteses ajustam o produto, mas não decidem sozinhas.

| Situação | Decisão |
|---|---|
| H1 e H2 confirmadas | **perseverar** no diagnóstico pelo "como você pensou" |
| H1 ou H2 refutada | **pivotar** a forma de diagnosticar |
| H1 ou H2 inconclusiva | perseverar com ressalva: dizer que a amostra não basta e propor nova sessão maior |
| H4 refutada | ajustar duração e engajamento da missão (não é pivô) |
| H5 refutada | refazer o painel com o que a Ana disse que falta (não é pivô) |
| H3 ou H6 com valor relevante | manter os dois contextos e a pergunta de certeza também nos acertos |

**Decisão:**

**Justificativa** (2 a 4 frases, citando os números com a base):

**Próximos passos** (o que muda no produto, ligado ao que os dados mostraram):

-
-
-

## Limitações (para dizer no pitch)

- Amostra pequena (5 a 10 alunos, um único projeto social): os resultados indicam um caminho, não provam.
- Uma única sessão, sem pré e pós-teste: não mede aprendizado, só diagnóstico e engajamento.
- A Ana estava presente e ajudou a montar as questões: a avaliação do painel (H5) pode ser otimista.
