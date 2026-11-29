# Direção visual do MVP

## Intenção

Divertido e com cara de jogo, mas **leve**: o objetivo do MVP é validar o diagnóstico do erro, não a gamificação. O visual não pode ficar cru a ponto de parecer uma prova, nem tão elaborado a ponto de consumir o prazo.

Referência de sensação: apps de aprendizado no estilo Duolingo, com botões grandes e "fofos", progresso visível e comemoração curta no acerto. É só referência de clima: não copiar cores, mascote ou layout de nenhum app.

## Princípios

1. **Uma coisa por tela.** Pergunta → certeza → resultado (e, se errou, "como pensou" → explicação).
2. **Erro não é castigo.** Tom acolhedor: "Quase! Vamos entender juntos." Sem vermelho gritante e sem som de erro.
3. **Polegar primeiro.** Botões de largura total, com pelo menos 56 px de altura, empilhados.
4. **Texto curto.** Enunciados de até 2 linhas no celular sempre que possível; fonte de 17 px ou mais.

## Tokens (em `css/style.css`)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#fffaf0` | fundo creme |
| `--primary` | `#1fa971` | ação principal, progresso, acerto |
| `--accent` | `#ffc93c` | seleção, foco, pontos |
| `--error` / `--error-bg` | `#ff6b6b` / `#ffeaea` | erro (sempre suave) |
| `--ink` | `#2b2d42` | texto |
| Fonte | Nunito 600/800/900 | arredondada e legível para crianças |
| `--radius` | 16 px | cantos |

Botões têm "borda de baixo" mais grossa (5 px), que afunda no toque, dando sensação tátil de jogo.

## Telas

```
┌─────────────────────────┐   ┌─────────────────────────┐   ┌─────────────────────────┐
│ ▓▓▓▓▓░░░░░░░    ⭐ 20   │   │ ▓▓▓▓▓░░░░░░░    ⭐ 20   │   │ ▓▓▓▓▓░░░░░░░    ⭐ 20   │
│ DESAFIO 3 DE 8          │   │ Quase! Vamos entender   │   │ Olha só:                │
│ Qual destes números é   │   │ juntos. Você escolheu   │   │ Depois da vírgula, cada │
│ o maior?                │   │ 0,45                    │   │ casa vale menos...      │
│ ┌─────────────────────┐ │   │ Como você pensou?       │   │ Resposta certa: 0,5     │
│ │ 0,5                 │ │   │ ┌─────────────────────┐ │   │ ┌─────────────────────┐ │
│ ├─────────────────────┤ │   │ │ 45 é maior que 5    │ │   │ │      Continuar      │ │
│ │ 0,45                │ │   │ ├─────────────────────┤ │   │ └─────────────────────┘ │
│ │ ...                 │ │   │ │ Chutei              │ │   │                         │
└─────────────────────────┘   └─────────────────────────┘   └─────────────────────────┘
       pergunta                     como pensou                   explicação
```

## Fora do escopo visual do MVP

Mascote, animações elaboradas, sons, temas, avatar, conquistas. Ficam no backlog do produto final.
