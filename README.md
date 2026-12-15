# Skyline ✈️

Projeto integrador do curso **React Avançado** (moOngy · 2026): uma aplicação de pesquisa e reserva de voos, construída sessão a sessão com **React 19 + TypeScript + Vite**.

Formador: João Gonçalves · [joaogoncalves.net](https://joaogoncalves.net) · edu@joaogoncalves.net

## Requisitos

- **Node.js 24 LTS, 24.15 ou superior** — com versões anteriores o `npm install` recusa instalar (o projeto define `engines` + `engine-strict`). Confirmar com `node -v`; com nvm: `nvm install && nvm use`.
- Git
- Browser com o **React Developer Tools**
- Editor: VS Code (recomendado)

## Arrancar

```bash
git clone https://github.com/JoaoGoncalves/skyline.git
cd skyline
git checkout sessao-01      # o estado no fim da sessão que querem ver
npm install
npm start                   # API (json-server, :3000) + app (Vite, :5173)
```

- App: http://localhost:5173
- API: http://localhost:3000/flights

O `npm start` tem de mostrar **duas** saídas no terminal (json-server e Vite).
Para mudar de sessão: `git checkout sessao-NN` (e `npm install`, se o `package.json` tiver mudado).

## Uma tag por sessão

Cada sessão termina com uma tag com o código escrito na aula: `sessao-01`, `sessao-02`, …
O ramo `main` tem sempre a versão mais recente.

## Material do curso — pasta `curso/`

| Pasta | O que tem |
|---|---|
| `curso/slides/` | PDF dos slides de cada sessão |
| `curso/exercicios/` | Exercício de revisão de cada sessão (corrigido no início da sessão seguinte) |
| `curso/snippets/` | O código da aula, passo a passo, pela ordem dos slides |
| `curso/resumos/` | Resumo em perguntas e respostas (a partir da Sessão 4) |
| `curso/extras/` | Perguntas da sala e pormenores, um ficheiro por tema (índice em `curso/extras/README.md`) |

## Demos — pasta `demos/`

Quatro mini projetos independentes, usados nas aulas. Cada um tem o seu `README.md`, o seu `package.json` e corre à parte:

| Pasta | O que mostra |
|---|---|
| `demos/react18-vs-19/` | O que mudou do React 18 para o 19 (Sessão 1) e porque é que um componente renderiza (Sessão 2) |
| `demos/compiler-demo/` | A mesma app com e sem React Compiler (Sessão 4) |
| `demos/context-vs-zustand/` | Quem faz render: os mesmos dados num Context e numa store Zustand (Sessão 10) |
| `demos/deferred-value/` | A mesma lista lenta sem e com `useDeferredValue`: o input responde logo, a lista vem a seguir (Sessão 11) |

```bash
cd demos/compiler-demo
npm install
npm run dev
```

## Scripts

| Comando | O quê |
|---|---|
| `npm start` | API + app em paralelo |
| `npm run dev` | só a app (Vite) |
| `npm run api` | só a API (json-server 0.17, porta 3000) |
| `npm run build` | verificação de tipos (`tsc -b`) + build de produção |
| `npm run lint` | oxlint |

## Problemas comuns

- **`npm install` falha com `EBADENGINE`** → Node abaixo de 24.15. Atualizar para o 24 LTS mais recente.
- **Depois de um `git pull`** que mudou o `package.json` → correr `npm install`.
- **Porta 3000 ocupada** → no `package.json`, script `api`, trocar para `--port 3001`.
- **`/flights` não existe** → o `db.json` tem de estar na raiz do projeto antes do `npm start`.
- **O VS Code mostra erros de TypeScript diferentes do `npm run build`** → abrir um `.tsx`, Command Palette → *TypeScript: Select TypeScript Version* → *Use Workspace Version*.
