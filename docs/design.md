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
| `--primary` / `--primary-dark` | `#168553` / `#0f6640` | ação principal, progresso, acerto |
| `--accent` / `--accent-dark` | `#ffc93c` / `#a87900` | seleção, foco, pontos (o escuro é a borda da opção escolhida) |
| `--error` / `--error-bg` | `#ff6b6b` / `#ffeaea` | erro (sempre suave) |
| `--ink` | `#2b2d42` | texto |
| Fonte | Nunito 600/800/900 | arredondada e legível para crianças |
| `--radius` | 16 px | cantos |

Botões têm "borda de baixo" mais grossa (5 px), que afunda no toque, dando sensação tátil de jogo.

## Contraste (AA)

Conferido com a fórmula da WCAG 2.1 em 02/12/2026:

| Par | Contraste | Mínimo |
|---|---|---|
| texto `--ink` sobre `--bg` | 12,97:1 | 4,5:1 |
| texto `--muted` sobre `--bg` | 4,74:1 | 4,5:1 |
| branco sobre `--primary` (botão principal) | 4,65:1 | 4,5:1 |
| `--primary-dark` sobre `--success-bg` (acerto) | 6,27:1 | 4,5:1 |
| `--ink` sobre `--error-bg` (erro) | 11,70:1 | 4,5:1 |
| barra de progresso: `--primary` sobre `--line` | 3,57:1 | 3:1 |
| borda da opção escolhida: `--accent-dark` sobre `#fff4d6` | 3,55:1 | 3:1 |
| anel de foco: `--ink` sobre `--bg` | 12,97:1 | 3:1 |

O verde antigo (`#1fa971`) dava 3,0:1 com texto branco e foi escurecido. O foco era só amarelo (1,5:1 sobre o creme) e virou um anel escuro com halo amarelo. Ícones e figuras SVG mantêm o verde antigo: não têm texto branco por cima.

## Comemoração no acerto

Curta e sem som: o cartão de acerto "salta" (escala de 85% a 100%), a estrela do placar pulsa e um "+10" sobe e some. Com `prefers-reduced-motion`, nada se mexe: os pontos só mudam de valor.

## Telas

A tela inicial mostra a marca: um círculo amarelo com 🧮, o título "MathQuest" e, abaixo, o nome da missão (`missao.titulo`).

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
