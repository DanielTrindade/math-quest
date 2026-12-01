# MathQuest — Missão Relâmpago (MVP)

Protótipo web que testa se perguntar **"Como você pensou?"** depois de um erro ajuda a diagnosticar e explicar o erro de alunos do 5º ao 7º ano. Projeto de extensão da disciplina Práticas Extensionistas em Computação (UFAM).

- Guia do projeto (leia primeiro): [AGENTS.md](AGENTS.md)
- O que é e o que não é: [docs/escopo.md](docs/escopo.md)
- Arquitetura e Groq: [docs/arquitetura.md](docs/arquitetura.md)
- Questões e tipos de erro: [docs/questoes.md](docs/questoes.md)
- Visual: [docs/design.md](docs/design.md)
- Backlog: [docs/issues.md](docs/issues.md)
- Dependências entre as issues: [docs/dependencias.md](docs/dependencias.md)

## Rodar

Requer **Node.js 20.12 ou mais novo** (o servidor local usa `process.loadEnvFile`). Confira com `node -v`. Em versões antigas, `npm start` falha com `TypeError: process.loadEnvFile is not a function`.

Para atualizar com o [nvm](https://github.com/nvm-sh/nvm) (Linux/macOS) ou o [nvm-windows](https://github.com/coreybutler/nvm-windows):

```bash
nvm install 20
nvm use 20
nvm alias default 20   # só Linux/macOS: mantém o 20 em novos terminais
node -v                # deve mostrar v20.12.0 ou mais novo
```

Sem nvm, baixe a versão LTS em https://nodejs.org. Se `node -v` continuar mostrando a versão antiga, há outro Node instalado antes no `PATH` (por exemplo `/usr/bin/node`, vindo do `apt`): remova esse Node ou abra um terminal novo depois do `nvm alias default`.

```bash
cp .env.example .env
npm run check:questoes
npm start
```

Abre em http://localhost:3000. Sem as chaves no `.env`, a missão funciona com as explicações de reserva.
