# Exercício da Sessão 10 — resolução

Ponto de partida: tag `sessao-10`. E1 obrigatório, E2 bónus.
Testado a 10 dez (Chrome headless + json-server real + Vite dev): pesquisar Lisbon → Porto e outras → chips pela ordem certa, sem repetidos, máximo 5 · refresh → continuam (`skyline.recent-searches` no localStorage) · clicar num chip → `/flights?from=…&to=…` com os voos certos · `clear` → a linha desaparece · bónus: Dark → refresh → continua escuro, sem `ThemeProvider` · `npx oxlint` 0 avisos · `npm run build` OK.

---

## E1 · Obrigatório — pesquisas recentes

### Passo 1 · A store

```ts
// src/features/flights/recent-searches-store.ts — CRIAR
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Filter } from './SearchForm';

type RecentSearchesState = {
  searches: Filter[];
  add: (filter: Filter) => void;
  clear: () => void;
};

const MAX = 5;
const same = (a: Filter, b: Filter) =>
  a.from.toLowerCase() === b.from.toLowerCase() && a.to.toLowerCase() === b.to.toLowerCase();

export const useRecentSearches = create<RecentSearchesState>()(
  persist(
    (set) => ({
      searches: [],
      // a mais recente à frente, sem repetidos, no máximo 5
      add: (filter) =>
        set((state) => ({
          searches: [filter, ...state.searches.filter((s) => !same(s, filter))].slice(0, MAX),
        })),
      clear: () => set({ searches: [] }),
    }),
    { name: 'skyline.recent-searches' },
  ),
);
```

- `add` usa a forma function do `set`: o valor novo depende do anterior.
- A ordem das operações faz as três regras numa linha: tirar o repetido (`filter`), pôr o novo à frente (`[filter, …]`), cortar a 5 (`slice`).
- Tudo imutável: arrays novos, nunca `push` nem `splice` no state.

### Passo 2 · Os chips

```tsx
// src/features/flights/RecentSearches.tsx — CRIAR
import { Link } from 'react-router';
import { useRecentSearches } from './recent-searches-store';

export function RecentSearches() {
  const searches = useRecentSearches((state) => state.searches);
  const clear = useRecentSearches((state) => state.clear);

  if (searches.length === 0) return null;

  return (
    <p className="recent">
      Recent:{' '}
      {searches.map((s) => (
        <Link key={`${s.from}-${s.to}`} className="chip" to={`/flights?from=${encodeURIComponent(s.from)}&to=${encodeURIComponent(s.to)}`}>
          {s.from} ➜ {s.to}
        </Link>
      ))}
      <button type="button" className="link" onClick={clear}>clear</button>
    </p>
  );
}
```

- O selector `state.searches` devolve o array que **já existe** na store (não é criado na hora) → o Zustand compara-o bem com `Object.is`: só muda de referência quando o `set` cria um array novo. (Um selector que **criasse** um array novo em cada chamada — por exemplo com `.filter()` — daria um loop de renders.)
- Repetir a pesquisa é só navegar: o URL muda, o loader da rota vai buscar os voos (Sessão 6). Nenhum state extra.

### Passo 3 · Ligar ao FlightSearch

```tsx
// src/features/flights/FlightSearch.tsx — MUDAR 4 sítios
import { RecentSearches } from "./RecentSearches";                 // ← NOVO
import { useRecentSearches } from "./recent-searches-store";       // ← NOVO
```

```tsx
    const selectedCount = useBasket(selectSelectedCount);
    const addRecent = useRecentSearches((state) => state.add);     // ← NOVO
```

```tsx
        <SearchForm 
          key={searchParams.toString()}
          initialFilter={filter}
          onSearch={(f) => { addRecent(f); setSearchParams(f); }}   // ← MUDOU
          onClear={()=> setSearchParams({})} />
        <RecentSearches />                                          {/* ← NOVO */}
        <FlightList flights={flights} />
```

### Passo 4 · CSS

```css
/* src/index.css — ACRESCENTAR no fim */
/* Exercício S10 · pesquisas recentes */
.recent { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; margin: -0.5rem 0 1rem; color: var(--muted); font-size: 0.85rem; }
.recent .chip { text-decoration: none; }
.recent .link { background: none; border: 0; padding: 0; font: inherit; color: var(--primary); text-decoration: underline; cursor: pointer; }
```

---

## E2 · Bónus — o tema em Zustand

### Passo 1 · A store do tema

```ts
// src/ui/theme/theme-store.ts — CRIAR
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Theme } from './theme-context';

type ThemeState = {
  theme: Theme;
  toggleTheme: () => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'skyline.theme-store' },
  ),
);
```

### Passo 2 · O ThemeToggle lê a store

```tsx
// src/ui/theme/ThemeToggle.tsx — SUBSTITUIR
import { useEffect } from 'react';
import { useThemeStore } from './theme-store';

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  // o que o ThemeProvider fazia: sincronizar com o <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme}>
      {theme === 'light' ? '☾ Dark' : '☀ Light'}
    </button>
  );
}
```

### Passo 3 · Sai o Provider

```tsx
// src/main.tsx — tirar o import do ThemeProvider e as duas linhas à volta do RouterProvider
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} onError={logError} />
      <ReactQueryDevtools />
    </QueryClientProvider>
```

- O `ThemeProvider.tsx` deixa de ser usado (pode-se apagar). O `theme-context.ts` fica só por causa do type `Theme` — ou muda-se o type para o `theme-store.ts`.
- O `useEffect` do `data-theme` ficou no `ThemeToggle` porque o botão está sempre no header. Se um dia o botão sair do header, o efeito tem de ir para o `App`.

### O que se perdeu?

**Valores diferentes em partes diferentes da árvore.** Com o Context, um segundo `<ThemeProvider>` à volta de um painel dava-lhe o seu próprio tema: cada consumer lê o Provider **mais próximo**. Uma store Zustand é um valor **global**, um só para a app inteira. Para o Skyline, não faz falta — mas é a razão para o tema (e os compound components) continuarem a ser um bom caso para Context.
