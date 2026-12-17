# React Avançado · Sessão 11 · Código passo a passo

O código que escrevemos na aula, pela ordem dos slides (o número do slide corresponde ao PDF em `curso/slides/`).
Cada bloco indica o ficheiro e se é **CRIAR** (ficheiro novo), **SUBSTITUIR** (conteúdo completo) ou **ACRESCENTAR**.
Os comandos de terminal correm na pasta do projeto (a que tem o `package.json`).

---

> **Formato:** cada bloco diz **o ficheiro e o que fazer** (CRIAR, ACRESCENTAR, SUBSTITUIR). Nos SUBSTITUIR: primeiro **cada sítio que muda, com o Porquê**; depois o **ficheiro completo** com as marcas `← NOVO` / `← MUDOU`.

## SLIDE 8 · Demo · sem e com useDeferredValue

Nada a escrever: a demo está em `demos/deferred-value` (já no repo).

1. Escrever **depressa** `lisbon a320` no lado esquerdo → as letras aparecem aos solavancos.
2. O mesmo no lado direito → o input responde logo; a lista fica esbatida e chega a seguir.
3. Num computador rápido, a diferença nota-se pouco: DevTools › **Performance** › CPU **4x slowdown** e repetir.

**Porquê:**
- Cada linha da lista gasta ~0,5 ms (um `while` de propósito). 300 linhas → ~150 ms por render.
- No lado direito, o `SlowList` tem `memo`: no render urgente recebe a mesma `deferredQuery` e é saltado. Sem o `memo`, não se ganhava nada. No Skyline não é preciso: o React Compiler já o faz.

## SLIDE 10 · D1 · Filtrar os resultados sem prender o input

### Ficheiro: src/features/flights/FlightSearch.tsx  (SUBSTITUIR)

**1 · Os imports** — mais dois hooks do React e o type `Flight`:

```tsx
import { useDeferredValue, useEffect, useEffectEvent, useState } from "react";   // ← MUDOU
import type { Flight } from "./data/flight";                                     // ← NOVO
```

**2 · O state do filtro** — logo a seguir ao `selectedCount`:

```tsx
// filtro local: o input usa a query; a lista usa a versão "atrasada"
const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const isStale = query !== deferredQuery;
const visibleFlights = filterFlights(flights, deferredQuery);
```

**Porquê:**
- `query` é o que se escreve: o input lê-o **sempre** atualizado.
- `deferredQuery` é a versão atrasada: no render urgente ainda tem o valor **antigo**; o React faz depois outro render, em background, com o valor novo — e abandona-o se chegar outra tecla.
- `isStale`: enquanto os dois forem diferentes, a lista mostra resultados antigos → esbate-se.
- `visibleFlights` é **derivado**: calcula-se no render, não se guarda em state (S10). Com o React Compiler, fica memoizado por `[flights, deferredQuery]` → no render urgente, a `FlightList` recebe o mesmo array e é saltada.

**3 · O input e a lista** — no lugar do `<FlightList flights={flights} />`:

```tsx
{flights.length > 0 && (
  <input
    className="filter"
    type="search"
    placeholder="Filter by flight # or aircraft…"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
  />
)}
<div className={isStale ? 'busy' : undefined}>
  <FlightList flights={visibleFlights} />
</div>
```

**Porquê:**
- Sem pesquisa não há voos, logo não há nada para filtrar: o input só aparece com resultados.
- A classe `busy` já existe desde a S6 (opacity 0.5).

**4 · A function do filtro** — no fim do ficheiro:

```tsx
function filterFlights(flights: Flight[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return flights;
  return flights.filter((f) => `#${f.id} ${f.aircraft.type}`.toLowerCase().includes(q));
}
```

**Porquê:** procura no número do voo e no tipo de avião (`#7`, `e19`, `a321`). Uma function normal, fora do component: não usa nada do render.

**Ficheiro completo:**

```tsx
import { useDeferredValue, useEffect, useEffectEvent, useState } from "react";   // ← MUDOU
import { Panel } from "../../ui/Panel";
import { FlightList } from "./FlightList";
import { SearchForm } from "./SearchForm";
import { useLoaderData, useSearchParams } from "react-router";
import { flightsLoader } from "./loaders";
import { selectSelectedCount, useBasket } from "../basket/basket-store";
import type { Flight } from "./data/flight";                                     // ← NOVO

type Filter = {from: string, to: string}

export function FlightSearch() {

    const {filter, flights} = useLoaderData< typeof flightsLoader>()
    const [searchParams, setSearchParams] = useSearchParams();

    // state derivado
    const selectedCount = useBasket(selectSelectedCount);

    // filtro local: o input usa a query; a lista usa a versão "atrasada"      ← NOVO
    const [query, setQuery] = useState('');                                    // ← NOVO
    const deferredQuery = useDeferredValue(query);                             // ← NOVO
    const isStale = query !== deferredQuery;                                   // ← NOVO
    const visibleFlights = filterFlights(flights, deferredQuery);              // ← NOVO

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
       
        {/* ← NOVO: o filtro (só com resultados) e a div que esbate a lista */}
        {flights.length > 0 && (
          <input
            className="filter"
            type="search"
            placeholder="Filter by flight # or aircraft…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
        <div className={isStale ? 'busy' : undefined}>
          <FlightList flights={visibleFlights} />               {/* ← MUDOU */}
        </div>
      </Panel>
      <hr />
      <BasketDebug />
    </>
  );
}

function BasketDebug (){
  const selected = useBasket(state => state.selected);
  return <pre>{JSON.stringify(selected,null, 2)}</pre>;
}

// ← NOVO
function filterFlights(flights: Flight[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return flights;
  return flights.filter((f) => `#${f.id} ${f.aircraft.type}`.toLowerCase().includes(q));
}
```

### Ficheiro: src/index.css  (ACRESCENTAR no fim)

```css
.filter { width: 100%; max-width: 22rem; padding: 0.5rem 0.65rem; margin-bottom: 1rem; border: 1px solid #d5dcc4; border-radius: 6px; font: inherit; }
```

## Para ler mais

- [react.dev — useDeferredValue](https://react.dev/reference/react/useDeferredValue) (slides 5–8, D1)
- [react.dev — useTransition](https://react.dev/reference/react/useTransition) (slide 7)
- [react.dev — `<Activity>`](https://react.dev/reference/react/Activity) (ficou fora do curso)
- O resto dos links do bloco "E agora?": `curso/extras/para-continuar.md`
