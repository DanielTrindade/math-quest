# Roteiro da sessão (#13)

Sessão presencial de 45 minutos, com 5 a 10 alunos e a professora Ana.

Funções (preencher): **condução** ______ · **apoio aos alunos** ______ · **anotações** ______

## Só aplicar se

- [ ] a Ana estiver presente;
- [ ] cada aluno participante tiver a autorização assinada pelo responsável;
- [ ] a Ana tiver revisado as questões e explicações que serão usadas (#4);
- [ ] uma missão de teste no site publicado tiver chegado à planilha (#1 e #2).

## Antes do dia

- [ ] Site publicado, com `GROQ_API_KEY`, `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET` e `PAINEL_CODIGO` configurados
- [ ] `apps-script/Code.gs` atual implantado (com `explicacao_ajudou` e `ouviu`)
- [ ] Piloto feito e ajustes aplicados
- [ ] Linhas de teste apagadas das abas `inicio`, `resposta` e `avaliacao` (manter o cabeçalho)
- [ ] QR code ou endereço curto do site

## Checklist do dia

- [ ] Termos assinados e cartões `A01` a `A10`, com o endereço escrito
- [ ] Hotspot com dados, carregadores e extensão
- [ ] Notebooks carregados (plano B) e fones de ouvido, para quem for usar o "Ouvir"
- [ ] Papel e caneta para rascunho dos alunos
- [ ] Ficha de observação (no fim deste roteiro)
- [ ] Código do painel anotado, fora da vista dos alunos
- [ ] Em cada aparelho, o site **já aberto** antes de começar

## Roteiro

### 1. Abertura (5 min)

Fala sugerida:

> Oi! Somos estudantes da UFAM e estamos testando um jogo de matemática. Não é prova e não vale nota: quem está sendo testado é o jogo. Se errar, conte como você pensou, de verdade. Diga também quanta certeza você tem: os pontos não mudam por isso. Se não souber, pode marcar que chutou. Você pode parar quando quiser.

- Entregar um cartão a cada aluno autorizado e que queira participar.
- Cada um digita o código, escolhe o ano e toca em **Começar**.
- Se aparecer "Você já começou a missão" com o código de outra pessoa, tocar em **Começar de novo**.

### 2. Missão (25 min)

- Não ensinar nem dar a resposta. Se pedirem ajuda: "Responda do jeito que você acha; o jogo explica depois."
- Para dúvida de leitura, indicar o botão **Ouvir**. Se precisar ler em voz alta, ler só o que está escrito e anotar.
- Anotar travamentos, textos confusos e comentários dos alunos.
- A missão 2 é opcional: não insistir.

### 3. Avaliação (5 min)

- O aluno escolhe a carinha, responde se quer outra missão e toca em **Enviar**.
- Pedir que não escreva nomes no comentário.
- Antes de recolher ou fechar o aparelho, conferir **"✓ Respostas enviadas"**.
- Agradecer os alunos.

Quem não terminar até o minuto 35 para onde estiver: as respostas já dadas são aproveitadas. Antes de fechar, tocar em **Continuar** se houver uma explicação na tela.

### 4. Conversa com a Ana (10 min, H5)

Abrir `painel.html` com o código de acesso e deixar a Ana explorar por 2 minutos, sem explicar a tela. Os alunos não devem ver o painel.

1. O que você entende olhando para esta tela?
2. De 1 a 5, quanto esse painel é útil para o seu trabalho? Por quê?
3. Que ação você faria com isso? Com qual aluno ou grupo?
4. As explicações que os alunos receberam fazem sentido? Alguma atrapalharia?
5. Algum erro que você conhece não apareceu nas opções de "Como você pensou?"
6. O que falta, ou o que você tiraria?

Anotar: **nota** ____ · **ação definida** ________________________________

A H5 é atendida com nota 4 ou mais e uma ação concreta definida. Registrar a resposta como foi dita, sem sugerir.

### Encerramento

- [ ] Todos os aparelhos mostram "✓ Respostas enviadas"
- [ ] Planilha conferida: códigos presentes e quantidade de respostas coerente
- [ ] Termos guardados separados das respostas

## Se algo falhar

| Problema | O que fazer |
|---|---|
| Internet caiu no meio da missão | Continuar sem recarregar: aparece a explicação de reserva. Figuras de questões podem não carregar: conectar ao hotspot antes de o aluno responder. Com a conexão de volta, conferir o envio |
| "Respostas aguardando internet" no fim | Conectar ao hotspot e tocar em **Tentar de novo**. Não limpar os dados do navegador |
| Página não abre | Conferir a conexão; usar o hotspot ou um notebook |
| Aparelho travou ou fechou | Abrir de novo no mesmo aparelho e navegador e tocar em **Continuar** |
| Sem botão "Ouvir" ou sem som | Seguir sem áudio; a equipe pode ler o enunciado |
| Painel não abre | Mostrar a planilha. Em último caso, `painel.html?exemplo`, avisando a Ana de que os dados são fictícios, e anotar isso |

## Piloto (1 ou 2 pessoas, antes da sessão)

Usar `?demo` na URL, para nada ser registrado. Não ajudar durante a missão.

| Pessoa | Ano escolhido | Aparelho | Tempo da missão 1 | Fez a missão 2? | Textos confusos | Problemas |
|---|---|---|---|---|---|---|
| P1 | | | | | | |
| P2 | | | | | | |

Se a missão 1 passar de 25 minutos, decidir com a Ana o que ajustar.

## Ficha de observação

| Código | Questão ou tela | O que aconteceu ou foi dito |
|---|---|---|
| | | |
| | | |
| | | |
| | | |
| | | |
