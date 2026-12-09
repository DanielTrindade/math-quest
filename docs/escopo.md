# Escopo do MVP — Missão Relâmpago

## Contexto

- **Problema:** defasagem em matemática de base na rede pública do Amazonas. No Saeb, 42,1% dos alunos do 5º ano e 13,7% do 9º ano da rede estadual atingiram o aprendizado adequado (dados reunidos no pré-projeto).
- **O que a especialista apontou (Atividade 3):** os apps dizem só "certo" ou "errado". Dois alunos erram a mesma questão por motivos diferentes (ex.: em 1/2 + 3/4, somar numerador com numerador e denominador com denominador). Falta diagnosticar o raciocínio por trás do erro e devolver uma explicação específica. Também sugeriu cobrar o mesmo conteúdo em contextos diferentes: cálculo direto, problema do cotidiano e reconhecer qual operação usar.
- **Atividade 4:** construir e aplicar um MVP enxuto, medir o que acontece e decidir se o grupo persevera ou pivota.

## Hipótese central

> Ao errar, o aluno consegue dizer como pensou, e isso permite identificar tipos de erro diferentes e devolver uma explicação que faz sentido para ele.

## Por que um protótipo em código, e não uma simulação manual

O enunciado sugere, para projetos de software, simular o sistema sem código. Optamos por um protótipo web mínimo porque:

1. a simulação manual com 10 alunos ao mesmo tempo exigiria um integrante por aluno para devolver explicações em tempo real;
2. o protótipo registra cada resposta automaticamente, o que dá métricas mais confiáveis para o pitch;
3. o roteiro manual continua existindo: são as **explicações de reserva** revisadas pela Ana, usadas sempre que a IA falha. O protótipo automatiza a simulação, não a substitui;
4. o esforço é de 2 a 3 dias, com custo zero (planos gratuitos de Vercel, Groq e Google Sheets).

Esta justificativa deve ser apresentada à professora da disciplina.

## O que o MVP é

- 60 questões fixas de múltipla escolha, 20 por ano: 10 habilidades da BNCC × 2 contextos, em 2 missões de 10 ([questoes.md](questoes.md)). O aluno informa o ano (5º, 6º ou 7º) e faz a missão 1 do seu ano; quem terminar e quiser faz a missão 2.
- Grau de certeza (3 opções) em **toda** resposta, perguntado antes de revelar o resultado, para não enviesar.
- Acerto com dúvida = **acerto inseguro** (possível chute): mostra por que a resposta está certa, com os mesmos pontos.
- Fluxo do erro: "Como você pensou?" (3 ou 4 opções, sempre com "Chutei") → explicação curta.
- Explicação gerada pelo Groq, guiada pela explicação de reserva; se a IA falhar em 10 s, mostra a reserva.
- Pontos por acerto e barra de progresso.
- Avaliação final: carinhas de 1 a 5, "quer fazer outra missão?" e comentário opcional.
- Registro de tudo numa planilha Google; o painel da professora é uma aba dessa planilha.

## O que o MVP não é

| Fora do MVP | Por quê |
|---|---|
| Login, contas, perfis | Código `Axx` basta para 10 alunos e evita dados pessoais |
| Trilhas, níveis, streak, ranking, loja, mascote | Gamificação estilo Duolingo é do produto final; aqui só validamos o diagnóstico |
| Pré-teste e pós-teste | Exigem duas sessões; a Atividade 4 tem uma |
| Banco de questões e cadastro pelo professor | Questões fixas no JSON são suficientes para testar a hipótese |
| Questões geradas por IA | Risco de erro matemático sem revisão; a IA só explica |
| Chat livre com a IA | Menores, risco de conteúdo impróprio, difícil de medir |
| Painel do professor em código | Planilha com fórmulas entrega o mesmo valor para a H5 |
| Funcionamento totalmente offline / PWA | Basta degradar: reserva local e fila de registros |
| App nativo, WhatsApp | Muitos alunos não têm celular próprio; contato direto com menores é delicado |

## Hipóteses e critérios de decisão

Definidos **antes** da aplicação. O pitch compara o esperado com o real, preenchido em [resultados.md](resultados.md).

| Hipótese | Métrica (de onde sai) | Seguir em frente se |
|---|---|---|
| H1. Ao errar, o aluno identifica o próprio raciocínio | % de erros com `como_pensou` ≠ `chute` (aba `resposta`) | ≥ 70% |
| H2. As opções separam erros diferentes na mesma questão | nº de valores distintos de `como_pensou` por `questao_id`, nos itens mais errados | ≥ 2 tipos |
| H3. Acertar o cálculo não garante o domínio | % de alunos que acertam o `calculo_direto` e erram o `cotidiano` da mesma habilidade | qualquer valor relevante confirma a Ana |
| H4. A missão engaja | % que concluem a missão 1; % com `outra_missao = true`; % que concluem a missão 2 (`avaliacao` com `missao` terminando em `-2`) | ≥ 80% concluem a missão 1 |
| H5. O painel é útil para a professora | nota da Ana (1 a 5) e se ela define uma ação concreta | nota ≥ 4 e 1 ação definida |
| H6. Acertar não garante saber | % de acertos com `acerto_inseguro = true` | qualquer valor relevante justifica medir certeza também nos acertos |

Métricas extras, sem critério de decisão:
- concordância entre `erro_alternativa` e `como_pensou`, que indica se o aluno sabe dizer o que fez;
- distribuição de `certeza` entre erros e acertos;
- erro com "muita certeza" (equívoco consolidado) × erro com dúvida (lacuna);
- % de explicações vindas da IA × reserva e a nota média.
- tempo de resposta por resultado: erro rápido com "muita certeza" reforça a leitura de equívoco consolidado; acerto lento com dúvida indica que o aluno está quase lá.

**Se H1 ou H2 falharem: pivotar** a forma de diagnosticar, por exemplo para uma conversa guiada pelo professor ou deixando o diagnóstico fora do app.

## Aplicação

- 5 a 10 alunos do projeto social da Ana, com ela presente, numa sessão de 40 a 50 minutos, antes da entrega de 10/12 (prazo adiado em 02/12; antes era até 01/12 ou 02/12).
- Celulares dos alunos; notebooks do projeto como plano B. Levar 1 hotspot.
- Antes: autorização dos responsáveis, cartões com os códigos `A01…A10` e a Ana revisando as questões e explicações.
- Depois: conversa de 10 minutos com a Ana sobre o painel (H5).
- Os três integrantes participam.

## Depois do MVP

Ideias registradas para não inflar o escopo agora:
- personalização por interesse (ex.: anime), sugerida pela Ana;
- teoria de gamificação indicada pela Ana;
- sugestão de atividades pela IA com revisão do professor;
- pré-teste e pós-teste.

## Registro de uso de IA

| Data | Ferramenta | Tarefa | Revisado por |
|---|---|---|---|
| 01/12/2026 | Claude | Correção das carinhas cortadas em 360 px (#6) | equipe (pendente) |
| 01/12/2026 | Claude | Ícones, meta tags e manifest (#25) | equipe (pendente) |
| 01/12/2026 | Claude | Código do modo demonstração (#24) | equipe (pendente) |
| 01/12/2026 | Claude | Código do "Essa explicação te ajudou?" (#18) | equipe (pendente) |
| 01/12/2026 | Claude | Código da leitura em voz alta (#19) | equipe (pendente) |
| 01/12/2026 | Claude | Aba de métricas das hipóteses no Apps Script (#11) | equipe (pendente) |
| 29/11/2026 | Claude | Rascunho do escopo, arquitetura, questões, explicações de reserva e estrutura inicial do código | equipe (pendente: Ana revisar questões e explicações) |
| 30/11/2026 | Claude | Correção da geração de ids fora de HTTPS | equipe (pendente) |
| 30/11/2026 | Claude | Código da retomada da missão (#7) | equipe (pendente) |
| 30/11/2026 | Claude | Código do selo de envio das respostas (#23) | equipe (pendente) |
| 30/11/2026 | Claude | Rascunho das questões q9 a q18 (EF06MA07, EF06MA11, EF07MA10, EF07MA04, EF07MA02), das explicações de reserva e de acerto, e código da escolha do ano | equipe (pendente: Ana revisar questões e explicações) |
| 01/12/2026 | Claude | Tela do painel da professora com dados fictícios (#10) e descrições dos tipos de erro | equipe (pendente) |
| 01/12/2026 | Claude | `api/painel.js`, leitura da planilha no Apps Script e formato de texto nas abas (#10) | equipe (pendente) |
| 30/11/2026 | Claude | Rascunho das questões q47 a q60 do 7º ano (EF07MA12, EF07MA01, EF07MA17, EF07MA18, EF07MA35, EF07MA24, EF07MA32), explicações e figuras SVG | equipe (pendente: Ana revisar questões, explicações e figuras) |
| 30/11/2026 | Claude | Rascunho das questões q33 a q46 do 6º ano (EF06MA08, EF06MA09, EF06MA13, EF06MA05, EF06MA24, EF06MA19, EF06MA32), explicações e figuras SVG | equipe (pendente: Ana revisar questões, explicações e figuras) |
| 30/11/2026 | Claude | Rascunho das questões q19 a q32 do 5º ano (EF05MA04, EF05MA06, EF05MA11, EF05MA12, EF05MA19, EF05MA17, EF05MA24), explicações e figuras SVG | equipe (pendente: Ana revisar questões, explicações e figuras) |
| 30/11/2026 | Claude | Código das missões por ano (missão 2 opcional) e das figuras nas questões | equipe (pendente) |
| 30/11/2026 | Claude | Conferência das habilidades da missão no PDF oficial da BNCC e troca dos textos resumidos pela redação oficial em `docs/questoes.md` e `docs/habilidades.md` (#5) | equipe (pendente) |
| 02/12/2026 | Claude | Página de revisão das questões para a especialista (`revisao.html`, #22) | equipe (pendente) |
| 02/12/2026 | Claude | Registro do tempo de resposta por questão e seção de tempo na aba `metricas` (#20) | equipe (pendente) |
| 02/12/2026 | Claude | Acabamento visual: comemoração no acerto, tela inicial com a marca e conferência de contraste AA (#9) | equipe (pendente) |
| 02/12/2026 | Claude | Modelo da análise dos resultados e da decisão (`docs/resultados.md`, #15) | equipe (pendente) |
| 09/12/2026 | Claude | Rascunho dos slides do pitch (#16), com capturas reais do MVP, adaptado à sessão que não aconteceu | equipe (pendente) |
