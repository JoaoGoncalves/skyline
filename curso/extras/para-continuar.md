# Para continuar depois do curso

Os links da Sessão 11 ("E agora?"): por onde continuar, a partir do que fizemos no Skyline. A documentação oficial é sempre a primeira fonte.

## React

- [react.dev — Learn](https://react.dev/learn) e [Reference](https://react.dev/reference/react) — a documentação oficial, atualizada para o React 19.
- [useDeferredValue](https://react.dev/reference/react/useDeferredValue) e [useTransition](https://react.dev/reference/react/useTransition) — concurrent rendering (Sessão 11).
- [`<Activity>`](https://react.dev/reference/react/Activity) — esconder uma parte da UI sem perder o state (ficou fora do curso).
- [React Compiler](https://react.dev/learn/react-compiler) — o que faz e como se ativa (Sessão 4).
- [react.dev/blog](https://react.dev/blog) — as novidades de cada versão.

## Frameworks (rotas por ficheiros, SSR, deploy)

- [React Router — framework mode](https://reactrouter.com/start/modes) — o mesmo router do Skyline, com loaders e actions no server.
- [Next.js](https://nextjs.org/docs) — o framework mais usado; App Router com Server Components.
- [TanStack Start](https://tanstack.com/start) — da mesma equipa do TanStack Query.
- [react.dev — Creating a React App](https://react.dev/learn/creating-a-react-app) — a recomendação oficial sobre frameworks.

## Server Components

- [react.dev — Server Components](https://react.dev/reference/rsc/server-components) · [Server Functions](https://react.dev/reference/rsc/server-functions) · [`'use client'`](https://react.dev/reference/rsc/use-client)
- Só fazem sentido com um framework (Next.js, React Router, TanStack Start).

## Testing

- [Vitest](https://vitest.dev/guide/) — o test runner que encaixa no Vite.
- [Testing Library — React](https://testing-library.com/docs/react-testing-library/intro/) — testar o que o utilizador vê, não a implementação.
- [Playwright](https://playwright.dev/docs/intro) — testes end-to-end no browser.

## As libs do Skyline

- [React Router](https://reactrouter.com) (Sessões 6–7) · [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview) (Sessão 9) · [Zod](https://zod.dev) (Sessão 9) · [Zustand](https://zustand.docs.pmnd.rs) (Sessão 10)
- [TypeScript — React cheatsheet](https://react-typescript-cheatsheet.netlify.app/) — os types de React do dia a dia.

## Neste repositório

- `curso/snippets/` e `curso/slides/` — o código e os slides de cada sessão.
- `git checkout sessao-NN` — o Skyline no fim de cada sessão.
- `demos/` — React 18 vs 19, React Compiler, Context vs Zustand, `useDeferredValue`.
