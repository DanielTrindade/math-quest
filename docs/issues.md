# Backlog do MVP

As issues estão no GitHub: https://github.com/DanielTrindade/math-quest/issues (a numeração é a mesma deste arquivo). Acompanhe e marque o progresso por lá; este arquivo é o rascunho original.

Issues sem responsável: cada integrante pega a próxima livre, respeitando as dependências. Cada seção abaixo vira uma issue no GitHub com o mesmo título e as mesmas labels.

**Linha do tempo** (prazo adiado em 02/12): até a sessão, revisão com a Ana e preparação · sessão antes de 10/12 · análise logo depois · slides por último · 10/12 entrega · 11/12 pitch.

Labels: `infra`, `ia`, `conteudo`, `front`, `dados`, `sessao`, `pitch`, `bloqueante`.

---

## 1. Publicar o MVP na Vercel
`infra` `bloqueante`

Subir o repositório no GitHub e importar na Vercel para ter uma URL pública de teste.

- [x] Repositório no GitHub (https://github.com/DanielTrindade/math-quest)
- [ ] Proteger a `main` (PR obrigatório)
- [ ] Projeto na Vercel conectado ao repositório: framework "Other", sem build command, raiz como output (o CLI já criou `danieltrindades-projects/math-quest`; dá para reaproveitar)
- [ ] Variáveis `GROQ_API_KEY`, `GROQ_MODEL`, `SHEETS_WEBHOOK_URL` e `SHEETS_SECRET` configuradas
- [ ] URL de produção abre no celular e completa a missão (com reserva, se a IA ainda não estiver pronta)

Depende de: nada.

## 2. Planilha de registro e Apps Script
`infra` `dados` `bloqueante`

Criar a planilha e o endpoint que recebe os eventos, seguindo [arquitetura.md](arquitetura.md#planilha-e-apps-script).

- [ ] Planilha "MathQuest — MVP" compartilhada com os três integrantes
- [ ] `apps-script/Code.gs` implantado como App da Web e `SHEETS_SECRET` configurado nas propriedades
- [ ] Uma missão completa gera linhas nas abas `inicio`, `resposta` e `avaliacao`
- [ ] Requisição com segredo errado não grava nada

Depende de: 1, para testar ponta a ponta.

## 3. Integração com o Groq e escolha do modelo
`ia` `bloqueante`

- [x] Chave criada em console.groq.com e configurada no `.env` local
- [ ] Gerar uma chave nova (a atual foi exposta numa conversa) e configurá-la na Vercel
- [ ] Anotar os limites reais da conta (Settings → Limits) em [arquitetura.md](arquitetura.md)
- [ ] Rodar o feedback para todos os pares questão × tipo de erro (~30 casos) com `openai/gpt-oss-120b` e `openai/gpt-oss-20b`; registrar latência e qualidade numa tabela
- [ ] Ajustar o prompt de sistema se as respostas passarem de 3 frases, usarem markdown ou contradisserem a reserva
- [ ] Sem `GROQ_API_KEY`, a missão continua com a reserva

Depende de: 1.

## 4. Revisão das questões e explicações com a Ana
`conteudo` `bloqueante`

Enviar para a Ana uma versão legível de `data/questoes.json` (tabela ou PDF) e aplicar os ajustes dela.

- [ ] Enunciados e contextos aprovados
- [ ] Opções de "Como você pensou?" cobrem os erros que ela vê em sala
- [ ] Explicações de reserva revisadas
- [ ] `revisado_pela_especialista: true` em todas e `npm run check:questoes` passando

Depende de: nada. **Começar hoje**, porque depende da agenda da Ana.

## 5. Conferir as habilidades na BNCC oficial
`conteudo`

- [ ] Conferir EF05MA05, EF05MA07, EF05MA08 e EF06MA10 no documento oficial do MEC
- [ ] Ajustar o texto em [questoes.md](questoes.md) e citar a fonte para o slide

Depende de: nada.

## 6. Teste em celulares reais e no notebook
`front`

- [ ] Android barato ou antigo (Chrome) e iPhone, se houver: layout em 360 px, toque nos botões, teclado no campo de código
- [ ] Notebook com mouse: foco visível e Enter no campo de código
- [ ] Enunciados longos não quebram o layout
- [ ] Bugs viram issues novas com print

Depende de: 1.

## 7. Retomar a missão após recarregar a página
`front`

Criança fecha a aba ou o celular bloqueia: a missão não pode recomeçar do zero.

- [ ] Salvar `sessao`, `aluno`, `indice` e `pontos` no `localStorage` a cada avanço
- [ ] Ao abrir, se houver missão em andamento, oferecer "Continuar" ou "Começar de novo"
- [ ] Limpar o estado ao enviar a avaliação final

Depende de: nada.

## 8. Teste do modo sem internet
`front` `ia`

- [ ] DevTools → Offline no meio da missão: a explicação de reserva aparece em até 10 s
- [ ] Ao voltar a conexão, a fila é enviada e a planilha recebe tudo sem perda
- [ ] Documentar no README o comportamento observado

Depende de: 1 e 2.

## 9. Acabamento visual leve
`front`

Seguir [design.md](design.md). Nada além do que está lá.

- [ ] Pequena comemoração no acerto (ex.: escala do card + pontos subindo), respeitando `prefers-reduced-motion`
- [ ] Tela inicial com a identidade "MathQuest" (título e uma ilustração simples ou emoji)
- [ ] Contraste AA conferido

Depende de: 6, para não polir o que vai mudar.

## 10. Painel da professora na planilha
`dados`

Aba `painel` com fórmulas, uma seção por aluno, conforme [arquitetura.md](arquitetura.md#painel-da-professora-aba-painel).

- [ ] Acertos por habilidade, por aluno
- [ ] Tipo de erro e raciocínio mais frequentes, por aluno
- [ ] Acertos inseguros separados dos acertos com certeza (não contar como domínio)
- [ ] Frase-resumo "Axx errou X, provavelmente por Y"
- [ ] Usar `UNIQUE` pela coluna `id` para ignorar duplicatas
- [ ] Testado com dados fictícios de 5 alunos

Depende de: 2.

## 11. Aba de métricas das hipóteses
`dados` `pitch`

Aba `metricas` calculando H1 a H4 direto dos dados, para os números irem pro slide sem conta manual.

- [ ] H1: % de erros com `como_pensou` ≠ `chute`
- [ ] H2: tipos de raciocínio distintos por questão
- [ ] H3: % de alunos que acertam o cálculo direto e erram o cotidiano da mesma habilidade
- [ ] H4: % que concluíram; % que querem outra missão; nota média das carinhas
- [ ] H6: % de acertos inseguros (`acerto_inseguro = true`) por habilidade
- [ ] Extras: % de feedback por IA × reserva; concordância entre `erro_alternativa` e `como_pensou`

Depende de: 2.

## 12. Autorização dos responsáveis e cartões de código
`sessao` `bloqueante`

- [ ] Termo curto de autorização (objetivo, o que é coletado, sem nomes, contato da equipe), validado com a Ana
- [ ] Cartões `A01` a `A10` impressos ou escritos (a equipe guarda a relação código → aluno apenas se a Ana pedir, e fora da planilha)

Depende de: nada. **Começar hoje.**

## 13. Roteiro da sessão e teste piloto
`sessao`

- [ ] Roteiro de 45 min: abertura (5) · missão (25) · avaliação (5) · conversa com a Ana sobre o painel (10)
- [ ] Roteiro de perguntas para a Ana (H5): nota de 1 a 5, "que ação você faria com isso?", o que falta
- [ ] Piloto com 1 ou 2 pessoas (irmão, primo, colega) para cronometrar e achar textos confusos
- [ ] Checklist do dia: hotspot, carregador, notebooks, URL encurtada ou QR code, cartões

Depende de: 1 e 4.

## 14. Aplicar a sessão
`sessao`

- [ ] Os três integrantes presentes
- [ ] Anotar observações qualitativas (falas, dúvidas, onde travaram)
- [ ] Conferir na planilha que todos os registros chegaram antes de sair do local

Depende de: 2, 3, 4, 12 e 13.

## 15. Análise dos resultados e decisão
`pitch`

- [ ] Tabela esperado × real para H1 a H6 (modelo em [resultados.md](resultados.md))
- [ ] Síntese das falas qualitativas (se usar IA, anonimizar e registrar no uso de IA)
- [ ] Decisão: perseverar ou pivotar, com justificativa

Depende de: 11 e 14.

## 16. Slides e ensaio do pitch
`pitch`

Estrutura obrigatória da Atividade 4:
- [ ] 1. Problema e hipótese
- [ ] 2. O MVP desenvolvido e como foi aplicado, com a justificativa de usar protótipo em vez de simulação manual
- [ ] 3. Métricas e resultados (quantitativos e qualitativos)
- [ ] 4. Aprendizado e decisão
- [ ] Slide de metodologia com a nota de uso de IA (ver [escopo.md](escopo.md#registro-de-uso-de-ia))
- [ ] Ensaio cronometrado: 10 minutos exatos
- [ ] Envio até 10/12

Depende de: 15.
