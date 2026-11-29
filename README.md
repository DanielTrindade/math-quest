# MathQuest — Missão Relâmpago (MVP)

Protótipo web que testa se perguntar **"Como você pensou?"** depois de um erro ajuda a diagnosticar e explicar o erro de alunos do 5º ao 7º ano. Projeto de extensão da disciplina Práticas Extensionistas em Computação (UFAM).

- Guia do projeto (leia primeiro): [AGENTS.md](AGENTS.md)
- O que é e o que não é: [docs/escopo.md](docs/escopo.md)
- Arquitetura e Groq: [docs/arquitetura.md](docs/arquitetura.md)
- Questões e tipos de erro: [docs/questoes.md](docs/questoes.md)
- Visual: [docs/design.md](docs/design.md)
- Backlog: [docs/issues.md](docs/issues.md)

## Rodar

```bash
cp .env.example .env
npm run check:questoes
npm start
```

Abre em http://localhost:3000. Sem as chaves no `.env`, a missão funciona com as explicações de reserva.
