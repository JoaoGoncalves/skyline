# Exercício de revisão · Sessão 10

**Tema:** client state com Zustand (store, selectors, `persist`) e Context.
**Ponto de partida:** o Skyline no fim da Sessão 10, num branch novo a partir da tag: `git switch -c exercicio-s10 sessao-10`. Com o `npm start` a correr (json-server + Vite).
**Tempo:** obrigatório ≈ 30 min · bónus ≈ 15 min. A resolução fica no repo na **qui 17 dez**.

---

## Obrigatório

### 1. Pesquisas recentes

Por baixo do form de pesquisa de voos, uma linha com as últimas pesquisas feitas, como chips: `Recent: Lisbon ➜ Porto  Madrid ➜ Paris  clear`.

- Uma store Zustand nova, `useRecentSearches`, em `src/features/flights/recent-searches-store.ts`, com:
  - o state `searches: Filter[]` (o type `Filter` já existe no `SearchForm.tsx`);
  - uma action `add(filter)`: a pesquisa nova entra **à frente**, **sem repetidos** (Lisbon ➜ Porto e lisbon ➜ porto são a mesma) e ficam **no máximo 5**;
  - uma action `clear()`.
- A store usa o `persist`: as pesquisas sobrevivem a um refresh (key `skyline.recent-searches`).
- Um component `RecentSearches` mostra os chips. Clicar num chip **repete a pesquisa** (pista: um `<Link>` para `/flights?from=…&to=…` — o loader faz o resto). Sem pesquisas, não mostra nada.
- O `FlightSearch` chama o `add` quando se pesquisa (no `onSearch` do `SearchForm`).
- Leiam da store só o que cada component precisa (selectors).

Confirmem: 6 pesquisas diferentes → só ficam 5 · repetir uma → passa para a frente, sem duplicar · refresh → continuam · Application › Local Storage: `skyline.recent-searches`.

## Bónus

### 2. O tema em Zustand

Passem o tema do Context para uma store Zustand com `persist` (`useThemeStore`, key `skyline.theme-store`).

- O `ThemeToggle` passa a ler a store; o `<ThemeProvider>` sai do `main.tsx`.
- Alguém tem de continuar a pôr o `data-theme` no `<html>`.
- **Pensem e escrevam numa frase:** o que se perdeu? Pista: com o Context, o que acontecia se pusessem um segundo `<ThemeProvider>` à volta de só uma parte da página?

---

## Antes de dar por terminado

```bash
npx oxlint         # 0 avisos
npm run build      # tem de passar sem errors de TypeScript
```

E na consola do browser: nenhum aviso do React.
