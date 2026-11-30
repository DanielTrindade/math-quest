# Questões da Missão Relâmpago

Fonte da verdade: `data/questoes.json`. Este doc explica **por que** cada questão existe.

## Critério de escolha

- **Público:** 5º ao 7º ano, alunos de escolas públicas da periferia de Manaus (projeto social da Ana).
- **Temas:** frações e números decimais são as dificuldades mais citadas nos estudos sobre o Saeb do 5º ano. A tabuada (multiplicação e divisão) entra pelo relato da Ana sobre a aluna do 9º ano que errava divisões.
- **Missões por ano:** o aluno informa o ano no início e faz a missão 1 do seu ano; a missão 2 é opcional. Só entram habilidades do ano do aluno, e as duas questões de uma habilidade ficam na mesma missão.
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
| q9 | EF06MA07 | cálculo direto | maior entre 1/6 e 1/8 | 1/6 |
| q10 | EF06MA07 | cotidiano | bolo de macaxeira em 6 ou em 8 pedaços | o cortado em 6 |
| q11 | EF06MA11 | cálculo direto | 20 × 0,3 | 6 |
| q12 | EF06MA11 | cotidiano | 0,4 kg de camarão a R$ 30 o quilo | R$ 12 |
| q13 | EF07MA10 | cálculo direto | maior entre −2 · −0,75 · −1,5 · −0,5 | −0,5 |
| q14 | EF07MA10 | cotidiano | freezers a −18 °C, −5 °C e −12 °C | −5 °C |
| q15 | EF07MA04 | cálculo direto | −3 + 5 | 2 |
| q16 | EF07MA04 | cotidiano | jogo: −3 pontos e ganhou 5 | 2 pontos |
| q17 | EF07MA02 | cálculo direto | R$ 80 com 25% de desconto | R$ 60 |
| q18 | EF07MA02 | cotidiano | tênis de R$ 120 com 10% de desconto | R$ 108 |

### Missões por ano (`missao.missoes_por_ano`)

Dentro da missão, as questões de cálculo direto vêm primeiro e as do cotidiano depois, para uma não dar a dica da outra.

| Ano | Missão 1 | Missão 2 |
|---|---|---|
| 5º | q3, q5, q7, q4, q6, q8 (EF05MA05, EF05MA07, EF05MA08) | em preparação |
| 6º | q1, q9, q11, q2, q10, q12 (EF06MA10, EF06MA07, EF06MA11) | em preparação |
| 7º | q13, q15, q17, q14, q16, q18 (EF07MA10, EF07MA04, EF07MA02) | em preparação |

A soma de frações (q1 e q2, EF06MA10), exemplo dado pela Ana, fica só no 6º ano, que é o ano dessa habilidade na BNCC.

Habilidades (texto oficial da BNCC, conferido em 30/11/2026):
- **EF05MA05:** Comparar e ordenar números racionais positivos (representações fracionária e decimal), relacionando-os a pontos na reta numérica.
- **EF05MA07:** Resolver e elaborar problemas de adição e subtração com números naturais e com números racionais, cuja representação decimal seja finita, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.
- **EF05MA08:** Resolver e elaborar problemas de multiplicação e divisão com números naturais e com números racionais cuja representação decimal é finita (com multiplicador natural e divisor natural e diferente de zero), utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.
- **EF06MA10:** Resolver e elaborar problemas que envolvam adição ou subtração com números racionais positivos na representação fracionária.
- **EF06MA07:** Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão, identificando frações equivalentes.
- **EF06MA11:** Resolver e elaborar problemas com números racionais positivos na representação decimal, envolvendo as quatro operações fundamentais e a potenciação, por meio de estratégias diversas, utilizando estimativas e arredondamentos para verificar a razoabilidade de respostas, com e sem uso de calculadora.
- **EF07MA10:** Comparar e ordenar números racionais em diferentes contextos e associá-los a pontos da reta numérica.
- **EF07MA04:** Resolver e elaborar problemas que envolvam operações com números inteiros.
- **EF07MA02:** Resolver e elaborar problemas que envolvam porcentagens, como os que lidam com acréscimos e decréscimos simples, utilizando estratégias pessoais, cálculo mental e calculadora, no contexto de educação financeira, entre outros.

As questões cabem nessas habilidades: q3 e q4 comparam decimais (EF05MA05), q5 e q6 somam decimais finitos (EF05MA07), q7 e q8 usam só naturais (EF05MA08), q1 e q2 somam frações positivas (EF06MA10), q9 e q10 comparam frações (EF06MA07), q11 e q12 multiplicam decimais (EF06MA11), q13 e q14 comparam negativos (EF07MA10), q15 e q16 somam inteiros (EF07MA04) e q17 e q18 calculam desconto (EF07MA02).

Lista completa do 5º ao 7º ano: [habilidades.md](habilidades.md).

Fonte para o slide: BRASIL. Ministério da Educação. *Base Nacional Comum Curricular*. Brasília: MEC, 2018. Matemática, 5º ano (p. 295), 6º ano (p. 301) e 7º ano (p. 307). Disponível em: http://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf

## Figuras

Questões de geometria e gráficos podem ter uma figura em `data/figuras/qNN.svg` (campo `figura`), sempre com `figura_descricao`.
- SVG simples, com `viewBox` e sem tamanho fixo: a tela mostra a figura com até 420 px de largura sobre fundo branco.
- Texto dentro da figura com pelo menos 16 px na escala do `viewBox` de 300 de largura, para ler no celular.
- `figura_descricao` descreve tudo o que é preciso para resolver a questão. Ela é o texto alternativo da imagem e é o que a IA recebe, porque a IA não vê a figura.

## Tipos de erro

Cada alternativa errada corresponde a um tipo de erro, e o "Como você pensou?" oferece as mesmas causas em linguagem de aluno. Assim é possível comparar o que o aluno **marcou** (`erro_alternativa`) com o que ele **disse que pensou** (`como_pensou`).

| Tipo | Significado | Questões |
|---|---|---|
| `soma_numerador_denominador` | soma "em cima com em cima, embaixo com embaixo" (exemplo da Ana) | q1, q2 |
| `denominador_mantido` | soma os numeradores e mantém um dos denominadores | q1, q2 |
| `multiplicou_fracoes` | multiplica em vez de somar | q1, q2 |
| `decimal_como_inteiro` | acha 0,45 > 0,5 porque 45 > 5 | q3, q4 |
| `mais_algarismos_maior` | acha maior o número com mais casas decimais | q3, q13 |
| `maior_algarismo` | escolhe pelo maior algarismo isolado | q3 |
| `so_parte_inteira` | compara só a parte antes da vírgula | q4 |
| `virgula_desalinhada` | alinha pela direita em vez de vírgula embaixo de vírgula (exemplo da Ana) | q5, q6 |
| `partes_separadas` | soma parte inteira e decimal como números independentes | q5, q6 |
| `virgula_fora_do_lugar` | soma sem vírgula e posiciona a vírgula errado | q5, q6 |
| `escolheu_multiplicacao` / `escolheu_subtracao` / `escolheu_adicao` | não reconhece a divisão | q7 |
| `contou_so_um_dia` | resolve só uma etapa do problema | q8 |
| `esqueceu_um_fator` | ignora um dos fatores (ida e volta) | q8 |
| `somou_em_vez_de_multiplicar` | soma os números do enunciado | q8, q11, q12 |
| `denominador_maior_e_maior` | acha 1/8 > 1/6 porque 8 > 6 | q9, q10 |
| `partes_iguais` | acha que 1/6 e 1/8 são iguais porque os dois são "1 pedaço" | q9, q10 |
| `ignorou_virgula` | multiplica sem considerar a vírgula (20 × 0,3 = 60) | q11, q12 |
| `virgula_casas_a_mais` | conta casas decimais a mais ao posicionar a vírgula (20 × 0,3 = 0,6) | q11, q12 |
| `ignorou_sinal_negativo` | compara ou soma os números sem o sinal de menos | q13, q14, q15, q16 |
| `leu_mais_frio` | procura o mais frio quando a pergunta pede a temperatura mais alta | q14 |
| `somou_e_manteve_sinal` | em −3 + 5, junta 3 e 5 e mantém o sinal de menos | q15, q16 |
| `sinal_do_primeiro` | em −3 + 5, faz 5 − 3 mas mantém o sinal do primeiro número | q15, q16 |
| `so_calculou_porcentagem` | calcula o desconto e responde com ele, não com o novo preço | q17, q18 |
| `tirou_o_numero_da_porcentagem` | trata 25% como R$ 25 | q17, q18 |
| `somou_em_vez_de_descontar` | soma o desconto ao preço | q17, q18 |
| `chute` | o aluno não sabe dizer como pensou | todas |

## Revisão da especialista

Todas as questões estão com `revisado_pela_especialista: false`. Antes da sessão, a Ana precisa revisar:
1. enunciados e se os contextos fazem sentido para os alunos;
2. se as alternativas de "Como você pensou?" cobrem os erros que ela vê em sala;
3. as explicações de reserva e as explicações de acerto (`explicacao_acerto`, mostradas quando o aluno acerta com dúvida).

Depois da revisão, marque `true` e rode `npm run check:questoes`.
