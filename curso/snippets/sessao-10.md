# React Avançado · Sessão 10 · Código passo a passo

O código que escrevemos na aula, pela ordem dos slides (o número do slide corresponde ao PDF em `curso/slides/`).
Cada bloco indica o ficheiro e se é **CRIAR** (ficheiro novo), **SUBSTITUIR** (conteúdo completo) ou **ACRESCENTAR**.
Os comandos de terminal correm na pasta do projeto (a que tem o `package.json`).

---

> **Formato:** cada bloco diz **o ficheiro e o que fazer** (CRIAR, ACRESCENTAR, SUBSTITUIR). Nos SUBSTITUIR: primeiro **cada sítio que muda, com o Porquê**; depois o **ficheiro completo** com as marcas `← NOVO` / `← MUDOU`.

## SLIDE 15 · C1 · O Context do tema

### Ficheiro: src/ui/theme/theme-context.ts  (CRIAR · pasta nova `ui/theme`)

```ts
import { createContext, use } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

// null = "não há Provider por cima" → o hook avisa com um error claro
export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = use(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme() só funciona dentro de <ThemeProvider>');
  }
  return ctx; // aqui o TypeScript já sabe que não é null
}
```

**Porquê:**
- `createContext<ThemeContextValue | null>(null)`: o default é `null` de propósito. Sem Provider, o `use()` devolve `null` e o hook faz `throw` com uma mensagem que diz exatamente o que falta — em vez de um `undefined is not a function` lá dentro do ThemeToggle.
- Depois do `if`, o TypeScript estreita o type: `ctx` é `ThemeContextValue`. Quem usa o hook nunca tem de escrever `?.` nem `!`.
- `use(ThemeContext)` (React 19) faz o mesmo que o `useContext`. É o que vamos usar daqui para a frente.
- **Ficheiro `.ts` à parte do Provider:** o oxlint (`react/only-export-components`) não quer um ficheiro que exporta um component **e** um hook/Context — partia o Fast Refresh. Context + hook num `.ts`, components em `.tsx`.

## SLIDE 16 · C2 · O ThemeProvider

### Ficheiro: src/ui/theme/ThemeProvider.tsx  (CRIAR)

```tsx
import { useEffect, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ThemeContext, type Theme } from './theme-context';

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  // o hook da Sessão 5: o tema sobrevive a um refresh
  const [theme, setTheme] = useLocalStorage<Theme>('skyline.theme', 'light');

  // sincronizar com o DOM (um sistema externo): o CSS lê o data-theme do <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // value estável: um object novo em cada render faria re-render de TODOS os consumers
  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    }),
    [theme, setTheme],
  );

  // React 19: o próprio Context é o Provider
  return <ThemeContext value={value}>{children}</ThemeContext>;
}
```

**Porquê:**
- `useLocalStorage<Theme>`: reutilizamos o custom hook da S5. O generic diz que só entra `'light'` ou `'dark'`.
- `useEffect` para o `data-theme`: o `<html>` está **fora** da árvore React — é um sistema externo, e sincronizar com sistemas externos é exatamente para isso que o `useEffect` serve.
- `useMemo` no value: o React compara o value com `Object.is`. Sem `useMemo`, cada render do Provider cria um object novo → **todos** os consumers fazem re-render, mesmo que o tema não tenha mudado.
- `<ThemeContext value={…}>`: no React 19 já não é preciso o `.Provider`.

## SLIDE 17 · C3 · O botão e onde fica o Provider

### Ficheiro: src/ui/theme/ThemeToggle.tsx  (CRIAR)

```tsx
import { useTheme } from './theme-context';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme}>
      {theme === 'light' ? '☾ Dark' : '☀ Light'}
    </button>
  );
}
```

### Ficheiro: src/main.tsx  (SUBSTITUIR o ficheiro todo — mudam 2 sítios)

**O que muda (em relação ao fim da Sessão 9):**
- import: + `ThemeProvider`
- JSX: o `<RouterProvider>` fica **dentro** do `<ThemeProvider>` (o `QueryClientProvider` continua por fora)
- (sai o comentário `// ← NOVO` que ficou perdido dentro do `logError` na S9)

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router/dom";
import { router } from "./router";
import type { ClientOnErrorFunction } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./query-client";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "./ui/theme/ThemeProvider";   // ← NOVO

const logError: ClientOnErrorFunction = (error, { location, pattern }) => {
  console.error(`[Skyline] ${location.pathname} (${pattern})`, error);
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>   {/* ← NOVO: tudo o que o router mostra fica dentro */}
        <RouterProvider router={router} onError={logError} />
      </ThemeProvider>   {/* ← NOVO */}
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);
```

### Ficheiro: src/App.tsx  (ACRESCENTAR 2 linhas)

```tsx
import { ThemeToggle } from './ui/theme/ThemeToggle';   // ← NOVO (nos imports, no topo)
```

```tsx
      </nav>
      <ThemeToggle />   {/* ← NOVO: a seguir ao </nav>, ainda dentro do fragment das actions */}
    </>
```

### Ficheiro: src/index.css  (ACRESCENTAR no fim)

```css
/* Sessão 10 · tema escuro (o ThemeProvider põe data-theme no <html>) */
.theme-toggle { background: none; border: 1px solid #c9d1b8; color: #c9d1b8; border-radius: 999px; padding: 0.2rem 0.7rem; font: inherit; font-size: 0.85rem; cursor: pointer; }
:root[data-theme='dark'] { --chip: #23281d; --ink: #e8eedc; --muted: #9aa88a; --surface: #1a1d17; color: var(--ink); background: #0d0f0c; }
:root[data-theme='dark'] .panel, :root[data-theme='dark'] .modal { background: var(--surface); }
:root[data-theme='dark'] .field input, :root[data-theme='dark'] .field select { background: var(--surface); color: var(--ink); border-color: #3a4230; }
:root[data-theme='dark'] .topbar span, :root[data-theme='dark'] .nav a { color: #c9d1b8; }
```

## SLIDE 26 · Z1 · Instalar o Zustand e a store do cesto

### Terminal  (num segundo terminal; o `npm start` continua a correr)

```bash
npm i zustand
```

### Ficheiro: src/features/basket/basket-store.ts  (CRIAR · pasta nova `features/basket`)

```ts
import { create } from 'zustand';

type BasketState = {
  selected: Record<number, boolean>;   // o state
  toggle: (flightId: number) => void;  // as actions vivem na store, ao lado do state
  clear: () => void;
};

// create<T>()(…): o () a mais é o que deixa o TypeScript inferir tudo (e usar middlewares no Z4)
export const useBasket = create<BasketState>()((set) => ({
  selected: {},
  toggle: (flightId) =>
    set((state) => ({ selected: { ...state.selected, [flightId]: !state.selected[flightId] } })),
  clear: () => set({ selected: {} }),
}));
```

**Porquê:**
- `create` devolve **um hook** (`useBasket`). A store vive fora do React: não há Provider, qualquer component a pode usar.
- `set` faz **merge** do primeiro nível (como o `setState` das classes): `set({ selected: {} })` não apaga o `toggle` nem o `clear`.
- `set((state) => …)`: a forma "function", como no `setState(prev => …)`, quando o novo valor depende do anterior.
- Imutável, como no `useState`: um object `selected` novo em cada `toggle` (o spread).
- `create<BasketState>()(…)` — **com o `()` a meio**. É um detalhe do TypeScript (o generic é dado à mão, o resto é inferido). Sem ele, o Z4 (`persist`) não compila.

### Ficheiro: src/features/flights/FlightSearch.tsx  (SUBSTITUIR o ficheiro todo — mudam 4 sítios)

**O que muda (em relação ao fim da Sessão 9):**
- import: sai o `useLocalStorage`, entra o `useBasket`
- a linha do `useLocalStorage('skyline.basket', {})` passa a **dois selectors**: o `selected` e o `toggle`
- sai a function `updateBasket` (o `toggle` da store faz esse trabalho)
- `<FlightList … onToggle={toggle} />` (era `updateBasket`)

```tsx
import { useEffect, useEffectEvent } from "react";
import { Panel } from "../../ui/Panel";
import { FlightList } from "./FlightList";
import { SearchForm } from "./SearchForm";
import { useBasket } from "../basket/basket-store";   // ← MUDOU: era o useLocalStorage
import { useLoaderData, useSearchParams } from "react-router";
import { flightsLoader } from "./loaders";

type Filter = {from: string, to: string}

export function FlightSearch() {

    const {filter, flights} = useLoaderData< typeof flightsLoader>()
    const [searchParams, setSearchParams] = useSearchParams();
    const basket = useBasket((state) => state.selected);   // ← MUDOU: um selector em vez do useLocalStorage
    const toggle = useBasket((state) => state.toggle);     // ← NOVO
    
    // state derivado
    const selectedCount = Object.values(basket).filter(Boolean).length;

    const logSearch = useEffectEvent( (searched: Filter)=> {
      console.info(`[Skyline] ${searched.from} -> ${searched.to} - ${selectedCount} no cesto.`);
    })

    useEffect(() => {
     if(filter) logSearch(filter)
    }, [filter])

    // ← (saiu a function updateBasket)

  return (
    <>
      <Panel title="Flight Search" actions={<span className="chip">{selectedCount} selected</span>}>
        <SearchForm 
          key={searchParams.toString()}
          initialFilter={filter}
          onSearch={ f => setSearchParams(f)} 
          onClear={()=> setSearchParams({})} />
       
        <FlightList flights={flights} basket={basket} onToggle={toggle} />  {/* ← MUDOU: onToggle={toggle} */}
      </Panel>
      <hr />
      <pre>{JSON.stringify(basket,null, 2)}</pre>
    </>
  );
}
```

> O `FlightList` e o `FlightCard` **não mudam** neste passo: o `toggle(flightId)` encaixa no `onToggle(flightId, selected)` (uma function com menos parameters é aceite pelo TypeScript) — o card continua a passar o `!selected`, a store ignora-o e troca.

## SLIDE 27 · Z2 · Cada card lê o seu pedaço da store

### Ficheiro: src/features/flights/FlightCard.tsx  (SUBSTITUIR o ficheiro todo — mudam 4 sítios)

**O que muda (em relação ao Z1):**
- import: + `useBasket`
- `FlightCardProps`: saem o `selected` e o `onToggle` — fica só o `flight`
- dentro do component: dois selectors, um para **este** voo (`state.selected[flight.id]`) e o `toggle`
- `onClick={() => toggle(flight.id)}`

```tsx
import { memo } from "react";
import { Badge } from "../../ui/Badge";
import { Button } from "../../ui/Button";
import type { Flight } from "./data/flight";
import { Link } from "react-router";
import { useBasket } from "../basket/basket-store";   // ← NOVO

type FlightCardProps = {
  flight: Flight;   // ← MUDOU: saíram o selected e o onToggle
};

const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'short' });

function FlightCardBase({ flight }: FlightCardProps) {   // ← MUDOU: só o flight
  // cada card subscreve só o SEU pedaço da store: true/false para este voo
  const selected = useBasket((state) => state.selected[flight.id] ?? false);   // ← NOVO
  const toggle = useBasket((state) => state.toggle);                           // ← NOVO

  const lowestPrice = Math.min(...flight.prices.map((p) => p.amount));

  return (
    <article className={selected ? 'card selected' : 'card'}>
      <header className="card-header">
        <h3>
          <Link to={`/flights/${flight.id}`}>{flight.from} ➜ {flight.to}</Link>
        </h3>
        {flight.delayed ? (
          <Badge variant="warn">+{flight.delay} min</Badge>
        ) : (
          <Badge>on Time</Badge>
        )}
      </header>
      <p>Flight #{flight.id} . {flight.aircraft.type}</p>
      <p>{dateFormat.format(new Date(flight.date))}</p>
      <p className="price">from {lowestPrice} €</p>
      <Button variant={selected ? 'ghost' : 'primary'} onClick={() => toggle(flight.id)}>  {/* ← MUDOU */}
        {selected ? 'Remove' : 'Select'}
      </Button>
    </article>
  );
}

export const FlightCard = memo(FlightCardBase);
```

**Porquê:**
- O selector devolve um **boolean**. O Zustand compara o resultado com o anterior (`Object.is`): o card só faz re-render quando o **seu** voo muda. Clicar no voo 5 não acorda o card do voo 8.
- O `toggle` nunca muda (é criado uma vez, na store) → selector estável, zero re-renders por causa dele.

### Ficheiro: src/features/flights/FlightList.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

**O que muda (em relação ao Z1):**
- `FlightListProps`: saem o `basket` e o `onToggle`
- a function só recebe `{ flights }`
- `<FlightCard key flight />` — sem `selected` nem `onToggle`

```tsx
import type { Flight } from "./data/flight";
import { FlightCard } from "./FlightCard";

type FlightListProps = {
  flights: Flight[];   // ← MUDOU: saíram o basket e o onToggle
};

export function FlightList({ flights }: FlightListProps) {   // ← MUDOU

    if(flights.length === 0){
        return <p className="empty">No Flights found</p>
    }

  return (
    <div className="grid">
      {flights.map( (flight) => (
        <FlightCard key={flight.id} flight={flight} />   // ← MUDOU: só o flight
      ))}
    </div>
  );
}
```

### Ficheiro: src/features/flights/FlightSearch.tsx  (SUBSTITUIR o ficheiro todo — mudam 4 sítios)

**O que muda (em relação ao Z1):**
- os dois selectors (`basket` e `toggle`) + a linha do `selectedCount` passam a **um só selector** que devolve o number
- `<FlightList flights={flights} />` — sem props do cesto
- o `<pre>` de debug passa para um component pequeno, `BasketDebug` (no fim do ficheiro), que lê o cesto **sozinho** da store

```tsx
import { useEffect, useEffectEvent } from "react";
import { Panel } from "../../ui/Panel";
import { FlightList } from "./FlightList";
import { SearchForm } from "./SearchForm";
import { useBasket } from "../basket/basket-store";
import { useLoaderData, useSearchParams } from "react-router";
import { flightsLoader } from "./loaders";

type Filter = {from: string, to: string}

export function FlightSearch() {

    const {filter, flights} = useLoaderData< typeof flightsLoader>()
    const [searchParams, setSearchParams] = useSearchParams();
    // state derivado, calculado DENTRO do selector: o component só recebe um number
    const selectedCount = useBasket((state) => Object.values(state.selected).filter(Boolean).length);   // ← MUDOU

    const logSearch = useEffectEvent( (searched: Filter)=> {
      console.info(`[Skyline] ${searched.from} -> ${searched.to} - ${selectedCount} no cesto.`);
    })

    useEffect(() => {
     if(filter) logSearch(filter)
    }, [filter])

  return (
    <>
      <Panel title="Flight Search" actions={<span className="chip">{selectedCount} selected</span>}>
        <SearchForm 
          key={searchParams.toString()}
          initialFilter={filter}
          onSearch={ f => setSearchParams(f)} 
          onClear={()=> setSearchParams({})} />
       
        <FlightList flights={flights} />   {/* ← MUDOU: sem basket nem onToggle */}
      </Panel>
      <hr />
      <BasketDebug />   {/* ← MUDOU: era o <pre> com o basket */}
    </>
  );
}

// debug: mostra o cesto. Lê a store sozinho — o FlightSearch já não precisa do cesto, só do número
function BasketDebug() {   // ← NOVO
  const selected = useBasket((state) => state.selected);
  return <pre>{JSON.stringify(selected, null, 2)}</pre>;
}
```

> **`BasketDebug`:** outro exemplo de "qualquer component lê a store, sem props". O selector `state.selected` devolve o object que **já está** na store (só muda quando o `toggle` cria um novo) → compara-se bem com `Object.is`. No Z4, depois do refresh, o `<pre>` mostra logo o cesto reposto pelo `persist`.

## SLIDE 28 · Z3 · Um selector reutilizável e o cesto no header

### Ficheiro: src/features/basket/basket-store.ts  (MUDAR 2 sítios — o resto fica como no Z1)

**O que muda (em relação ao Z1):**
- `type BasketState` passa a `export type BasketState` (o selector de fora precisa dele)
- ACRESCENTAR no fim: o `selectSelectedCount`

```ts
export type BasketState = {   // ← MUDOU: + export
```

```ts
// selector reutilizável: state derivado, calculado a partir da store (não se guarda)
export const selectSelectedCount = (state: BasketState) =>   // ← NOVO (no fim do ficheiro)
  Object.values(state.selected).filter(Boolean).length;
```

### Ficheiro: src/features/flights/FlightSearch.tsx  (MUDAR 2 linhas)

```tsx
import { selectSelectedCount, useBasket } from "../basket/basket-store";   // ← MUDOU: + selectSelectedCount
```

```tsx
    const selectedCount = useBasket(selectSelectedCount);   // ← MUDOU: o selector com nome (sai o comentário de cima)
```

### Ficheiro: src/features/basket/BasketBadge.tsx  (CRIAR)

```tsx
import { selectSelectedCount, useBasket } from './basket-store';

// no header, longe do FlightSearch: sem props e sem Provider, só a store
export function BasketBadge() {
  const count = useBasket(selectSelectedCount);
  const clear = useBasket((state) => state.clear);

  return (
    <span className="basket">
      {count} selected
      {count > 0 && (
        <button type="button" className="link" onClick={clear}>
          clear
        </button>
      )}
    </span>
  );
}
```

### Ficheiro: src/App.tsx  (ACRESCENTAR 2 linhas)

```tsx
import { BasketBadge } from './features/basket/BasketBadge';   // ← NOVO (nos imports)
```

```tsx
      </nav>
      <BasketBadge />   {/* ← NOVO: antes do ThemeToggle */}
      <ThemeToggle />
    </>
```

### Ficheiro: src/index.css  (ACRESCENTAR no fim)

```css
/* Sessão 10 · o cesto no header */
.basket { display: inline-flex; gap: 0.5rem; align-items: baseline; }
.topbar .basket .link { background: none; border: 0; padding: 0; font: inherit; color: var(--accent); text-decoration: underline; cursor: pointer; }
```

**Porquê:**
- O `selectSelectedCount` é uma function normal, fora dos components: dá para **reutilizar** (Panel e header) e testar. E é state **derivado**: não se guarda o número na store, calcula-se.
- O selector devolve um **number**: o `BasketBadge` só faz re-render quando o número muda.
- O header está no `App`, longe do `FlightSearch`. Com `useState` teríamos de subir o state até ao `App` e descer por props; com Context, um Provider. Aqui: importar o hook e pronto.

## SLIDE 29 · Z4 · persist: o cesto sobrevive a um refresh

### Ficheiro: src/features/basket/basket-store.ts  (SUBSTITUIR o ficheiro todo — mudam 2 sítios)

**O que muda (em relação ao Z3):**
- import: + `persist` de `'zustand/middleware'`
- o `(set) => ({…})` fica **dentro** de `persist(…, { name: 'skyline.basket-store' })` — o conteúdo da store não muda uma vírgula

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';   // ← NOVO

export type BasketState = {
  selected: Record<number, boolean>;   // o state
  toggle: (flightId: number) => void;  // as actions vivem na store, ao lado do state
  clear: () => void;
};

// create<T>()(…): o () a mais é o que deixa o TypeScript inferir tudo (e usar middlewares no Z4)
export const useBasket = create<BasketState>()(
  // persist "embrulha" a store: grava no localStorage a cada set e lê ao arrancar
  persist(   // ← NOVO
    (set) => ({
      selected: {},
      toggle: (flightId) =>
        set((state) => ({ selected: { ...state.selected, [flightId]: !state.selected[flightId] } })),
      clear: () => set({ selected: {} }),
    }),
    { name: 'skyline.basket-store' },   // ← NOVO: a key no localStorage
  ),
);

// selector reutilizável: state derivado, calculado a partir da store (não se guarda)
export const selectSelectedCount = (state: BasketState) =>
  Object.values(state.selected).filter(Boolean).length;
```

**Porquê:**
- Um **middleware** embrulha a function da store e acrescenta comportamento: aqui, gravar a cada `set` e repor ao arrancar. Os components não mudam nada.
- Só o state vai para o localStorage (as functions não se serializam). O `version: 0` serve para migrações, se o formato mudar.
- O antigo `skyline.basket` (do `useLocalStorage`) fica no localStorage sem ninguém o ler — pode-se apagar à mão no DevTools.

## Para ler mais

- [react.dev — Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context) (slides 9–13)
- [react.dev — createContext](https://react.dev/reference/react/createContext) e [use](https://react.dev/reference/react/use) (slides 10–11)
- [react.dev — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) — derived state, "não guardar o que se pode calcular" (slide 6)
- [Zustand — Introduction](https://zustand.docs.pmnd.rs/getting-started/introduction) (slides 20–22)
- [Zustand — Beginner TypeScript Guide](https://zustand.docs.pmnd.rs/guides/beginner-typescript) — o `create<T>()(…)` (slide 21)
- [Zustand — persist](https://zustand.docs.pmnd.rs/middlewares/persist) (slide 23, Z4)
- [Zustand — Prevent rerenders with useShallow](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow) (ficou fora da sessão — para quem quiser ir mais longe)
