# Dependências entre as issues

Grafo das [issues do GitHub](https://github.com/DanielTrindade/math-quest/issues), montado a partir do campo **"Depende de"** de cada descrição. A seta vai da issue que precisa terminar antes para a que espera por ela. A cor mostra o responsável (assignee no GitHub).

Atualizado em **01/12/2026**, depois do merge do PR #33. Fechadas: #5, #7, #10, #23 e #31.

| Cor | Significado |
|---|---|
| azul | DanielTrindade |
| amarelo | Cristiano1711 |
| verde | uriel460 |
| branco com borda vermelha tracejada | sem responsável |
| cinza | fechada |
| seta sólida | depende de |
| seta tracejada | relação fraca: facilita, combina ou deixou tarefa para a outra |

```mermaid
flowchart LR
  classDef daniel fill:#cfe3ff,stroke:#3c6fb0,color:#12304f,stroke-width:1.5px
  classDef cristiano fill:#ffe7a3,stroke:#b38600,color:#4a3500,stroke-width:1.5px
  classDef uriel fill:#c9efd9,stroke:#2f8a5b,color:#0f3d26,stroke-width:1.5px
  classDef none fill:#ffffff,stroke:#d64545,color:#5a1a1a,stroke-width:2px,stroke-dasharray:5 3
  classDef closed fill:#e4e4e4,stroke:#9a9a9a,color:#666666

  I1["#1 Publicar na Vercel<br/>🔒 bloqueante · DanielTrindade"]:::daniel
  I2["#2 Planilha e Apps Script<br/>🔒 bloqueante · DanielTrindade"]:::daniel
  I3["#3 Integração com o Groq<br/>🔒 bloqueante · DanielTrindade"]:::daniel
  I4["#4 Revisão com a Ana<br/>🔒 bloqueante · sem responsável"]:::none
  I5["#5 Conferir BNCC oficial<br/>fechada · uriel460"]:::closed
  I6["#6 Teste em celulares reais<br/>Cristiano1711"]:::cristiano
  I7["#7 Retomar após recarregar<br/>fechada · Cristiano1711"]:::closed
  I8["#8 Teste sem internet<br/>Cristiano1711"]:::cristiano
  I9["#9 Acabamento visual<br/>Cristiano1711"]:::cristiano
  I10["#10 Painel da professora<br/>fechada · uriel460"]:::closed
  I11["#11 Aba de métricas<br/>sem responsável"]:::none
  I12["#12 Autorização e cartões<br/>🔒 bloqueante · sem responsável"]:::none
  I13["#13 Roteiro e piloto<br/>sem responsável"]:::none
  I14["#14 Aplicar a sessão<br/>sem responsável"]:::none
  I15["#15 Análise e decisão<br/>sem responsável"]:::none
  I16["#16 Slides e ensaio do pitch<br/>sem responsável"]:::none
  I31["#31 Questões por ano e missões<br/>fechada · 60 questões"]:::closed

  I1 --> I2
  I1 --> I3
  I1 --> I6
  I1 --> I8
  I2 --> I8
  I1 --> I13
  I4 --> I13
  I2 --> I14
  I3 --> I14
  I4 --> I14
  I12 --> I14
  I13 --> I14
  I2 --> I11
  I11 --> I15
  I14 --> I15
  I15 --> I16
  I2 --> I10
  I6 --> I9
  I5 --> I31
  I31 -.->|"60 questões para revisar"| I4
  I31 -.->|"colunas ano e missao"| I2
  I31 -.->|"missão 2 na H4"| I11
  I10 -.->|"publicar Code.gs e PAINEL_CODIGO"| I2
  I10 -.->|"roteiro usa o painel"| I13

  subgraph M["Melhorias opcionais: pegar depois das bloqueantes"]
    direction TB
    I17["#17 Resumo final com IA<br/>uriel460"]:::uriel
    I18["#18 Essa explicação ajudou?<br/>Cristiano1711"]:::cristiano
    I19["#19 Leitura em voz alta<br/>Cristiano1711"]:::cristiano
    I20["#20 Tempo de resposta<br/>uriel460"]:::uriel
    I21["#21 Checks nos PRs<br/>DanielTrindade"]:::daniel
    I22["#22 Página de revisão p/ Ana<br/>uriel460"]:::uriel
    I23["#23 Status do envio à planilha<br/>fechada · Cristiano1711"]:::closed
    I24["#24 Modo demonstração<br/>Cristiano1711"]:::cristiano
    I25["#25 Favicon e meta tags<br/>Cristiano1711"]:::cristiano
  end

  I22 -.->|"facilita"| I4
  I10 -.-|"combina"| I17
  I23 -.->|"apoia"| I14
```

## Como atualizar

Quando uma issue mudar de dependência, responsável ou estado, edite o bloco acima e a data. Cada caixa é uma linha `In["#n título<br/>responsável"]:::cor`, com as cores `daniel`, `cristiano`, `uriel`, `none` (sem responsável) e `closed` (fechada). Ligações:
- `A --> B`: B depende de A;
- `A -.->|"rótulo"| B`: relação fraca. Use sempre o rótulo entre aspas, porque um ponto fora das aspas (como em `Code.gs`) quebra o grafo.

O GitHub desenha o grafo ao abrir este arquivo. Se aparecer o código em vez do desenho, há erro de sintaxe; teste em https://mermaid.live.
