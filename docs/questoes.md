# Questões da Missão Relâmpago

Fonte da verdade: `data/questoes.json`. Este doc explica **por que** cada questão existe.

## Critério de escolha

- **Público:** 5º ao 7º ano, alunos de escolas públicas da periferia de Manaus (projeto social da Ana).
- **Temas:** frações e números decimais são as dificuldades mais citadas nos estudos sobre o Saeb do 5º ano. A tabuada (multiplicação e divisão) entra pelo relato da Ana sobre a aluna do 9º ano que errava divisões.
- **Contextos (sugestão da Ana):** cada habilidade aparece em dois contextos, para testar a H3 (acertar o cálculo não garante o domínio).
- **Cotidiano de Manaus:** tapioca, feira, farinha, ônibus. A Ana pediu situações reais, não "Mariana foi à feira".

## Mapa

| # | Habilidade BNCC | Contexto | Enunciado resumido | Correta |
|---|---|---|---|---|
| q1 | EF06MA10 | cálculo direto | 1/2 + 3/4 | 5/4 |
| q2 | EF06MA10 | cotidiano | 1/2 + 1/4 de tapioca | 3/4 |
| q3 | EF05MA05 | cálculo direto | maior entre 0,5 · 0,45 · 0,405 · 0,09 | 0,5 |
| q4 | EF05MA05 | cotidiano | 1,5 m × 1,45 m | Léo (1,5 m) |
| q5 | EF05MA07 | cálculo direto | 2,5 + 1,25 | 3,75 |
| q6 | EF05MA07 | cotidiano | 1,5 kg + 0,75 kg | 2,25 kg |
| q7 | EF05MA08 | reconhecer operação | 24 bombons em 6 sacolas | 24 ÷ 6 |
| q8 | EF05MA08 | cotidiano | 2 ônibus × 5 dias × R$ 5 | R$ 50 |

Habilidades (texto oficial da BNCC, conferido em 30/11/2026):
- **EF05MA05:** Comparar e ordenar números racionais positivos (representações fracionária e decimal), relacionando-os a pontos na reta numérica.
- **EF05MA07:** Resolver e elaborar problemas de adição e subtração com números naturais e com números racionais, cuja representação decimal seja finita, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.
- **EF05MA08:** Resolver e elaborar problemas de multiplicação e divisão com números naturais e com números racionais cuja representação decimal é finita (com multiplicador natural e divisor natural e diferente de zero), utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.
- **EF06MA10:** Resolver e elaborar problemas que envolvam adição ou subtração com números racionais positivos na representação fracionária.

As oito questões cabem nessas habilidades: q3 e q4 comparam decimais (EF05MA05), q5 e q6 somam decimais finitos (EF05MA07), q7 e q8 usam só naturais (EF05MA08) e q1 e q2 somam frações positivas (EF06MA10). As três primeiras são do 5º ano e a última do 6º.

Lista completa do 5º ao 7º ano: [habilidades.md](habilidades.md).

Fonte para o slide: BRASIL. Ministério da Educação. *Base Nacional Comum Curricular*. Brasília: MEC, 2018. Matemática, 5º ano (p. 295) e 6º ano (p. 301). Disponível em: http://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf

## Tipos de erro

Cada alternativa errada corresponde a um tipo de erro, e o "Como você pensou?" oferece as mesmas causas em linguagem de aluno. Assim é possível comparar o que o aluno **marcou** (`erro_alternativa`) com o que ele **disse que pensou** (`como_pensou`).

| Tipo | Significado | Questões |
|---|---|---|
| `soma_numerador_denominador` | soma "em cima com em cima, embaixo com embaixo" (exemplo da Ana) | q1, q2 |
| `denominador_mantido` | soma os numeradores e mantém um dos denominadores | q1, q2 |
| `multiplicou_fracoes` | multiplica em vez de somar | q1, q2 |
| `decimal_como_inteiro` | acha 0,45 > 0,5 porque 45 > 5 | q3, q4 |
| `mais_algarismos_maior` | acha maior o número com mais casas decimais | q3 |
| `maior_algarismo` | escolhe pelo maior algarismo isolado | q3 |
| `so_parte_inteira` | compara só a parte antes da vírgula | q4 |
| `virgula_desalinhada` | alinha pela direita em vez de vírgula embaixo de vírgula (exemplo da Ana) | q5, q6 |
| `partes_separadas` | soma parte inteira e decimal como números independentes | q5, q6 |
| `virgula_fora_do_lugar` | soma sem vírgula e posiciona a vírgula errado | q5, q6 |
| `escolheu_multiplicacao` / `escolheu_subtracao` / `escolheu_adicao` | não reconhece a divisão | q7 |
| `contou_so_um_dia` | resolve só uma etapa do problema | q8 |
| `esqueceu_um_fator` | ignora um dos fatores (ida e volta) | q8 |
| `somou_em_vez_de_multiplicar` | soma os números do enunciado | q8 |
| `chute` | o aluno não sabe dizer como pensou | todas |

## Revisão da especialista

Todas as questões estão com `revisado_pela_especialista: false`. Antes da sessão, a Ana precisa revisar:
1. enunciados e se os contextos fazem sentido para os alunos;
2. se as alternativas de "Como você pensou?" cobrem os erros que ela vê em sala;
3. as explicações de reserva e as explicações de acerto (`explicacao_acerto`, mostradas quando o aluno acerta com dúvida).

Depois da revisão, marque `true` e rode `npm run check:questoes`.
