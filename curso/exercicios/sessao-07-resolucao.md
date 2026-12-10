# Exercício da Sessão 7 — resolução

Ponto de partida: tag `sessao-07`. E1 é a resposta ao obrigatório, E2 ao extra, E3 ao bónus.
Nota: o código do `FlightDetail` aqui já usa o `Modal` do seat map (Portals), que fizemos no início da Sessão 8.
Medido a 19 nov (teste automático: jsdom + `createMemoryRouter` + json-server real): `/flights/5` → detalhe logo, com 6 skeletons · ≈ 1.5 s: outros voos #7 #8 #16 #28 · ≈ 2.5 s: return flights #2 #4 #12 #20 #22 · #5 → #7: skeletons em ≈ 80 ms · `fetchReturnFlights` a falhar → só "Could not load return flights.", o resto fica · `npx oxlint` 0 avisos · `npm run build` OK.

---

## E1 · Obrigatório — return flights

### A function

```ts
// src/features/flights/data/flights-api.ts — acrescentar no fim
// Exercício S7 · voos de regresso (to → from)
export async function fetchReturnFlights(flight: Flight, signal?: AbortSignal): Promise<Flight[]> {
  await new Promise((resolve) => setTimeout(resolve, 2500)); // ainda mais lento
  return fetchFlights({ from: flight.to, to: flight.from }, signal);
}
```

### O loader

```ts
// src/features/flights/loaders.ts
import { data, type LoaderFunctionArgs } from "react-router";
import type { Flight } from "./data/flight";
import type { Filter } from "./SearchForm"
import { fetchFlight, fetchFlights, fetchRelatedFlights, fetchReturnFlights } from "./data/flights-api";

type FlightData = {
    flight: Flight;
    related: Promise<Flight[]>; // ainda não resolvida
    returns: Promise<Flight[]>;
}

type FlightsData = {
    filter: Filter | null;
    flights: Flight[];
}


export async function flightsLoader({url, request}: LoaderFunctionArgs): Promise<FlightsData>{
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');

    if(!from || !to) return {filter: null, flights: []};

    const filter: Filter = {from, to};
    const flights = await fetchFlights(filter, request.signal);
    return {filter, flights}
}

export async function flightLoader({params, request}: LoaderFunctionArgs): Promise<FlightData>{
    if(!params.id) throw data('Missing flight ID', { status: 400 });
    const flight = await fetchFlight(params.id, request.signal);
    if(!flight) throw data(`Flight ${params.id} not found`, { status: 404 });

    const related = fetchRelatedFlights(flight, request.signal); // SEM await
    const returns = fetchReturnFlights(flight, request.signal);  // SEM await
    return { flight, related, returns }; // o essencial já, o resto quando chegar
}
```

- Duas promises sem `await`: as duas arrancam já, em paralelo, e o detalhe não espera por nenhuma.

### A lista reutilizada

```tsx
// src/features/flights/RelatedFlights.tsx — o RelatedFlights passa a usar o FlightLinks
export function RelatedFlights({ related }: { related: Promise<Flight[]> }) {
  const flights = use(related); // suspende até a promise resolver
  return <FlightLinks flights={flights} />;
}

// Exercício S7: a lista passa a ser reutilizada (related e returns)
export function FlightLinks({ flights }: { flights: Flight[] }) {
  if (flights.length === 0) return <p className="empty">No flights.</p>;

  return (
    <ul className="related">
      {flights.map((f) => (
        <li key={f.id}>
          <Link to={`/flights/${f.id}`}>#{f.id} · {dateFormat.format(new Date(f.date))}</Link>
          {f.delayed && <> · +{f.delay} min</>}
        </li>
      ))}
    </ul>
  );
}
```

### O detalhe (com o E2 e o E3)

```tsx
// src/features/flights/FlightDetail.tsx
import { lazy, Suspense, useState } from 'react';
import { Await, useLoaderData, useNavigate } from 'react-router';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { Panel } from '../../ui/Panel';
import type { flightLoader } from './loaders';
import { FlightLinks, RelatedFlights, RelatedSkeleton } from './RelatedFlights';

// só é descarregado quando for renderizado pela 1ª vez
const SeatMap = lazy(() => import('./SeatMap'));

const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'full', timeStyle: 'short' });

export function FlightDetail() {
  const { flight, related, returns } = useLoaderData<typeof flightLoader>();
  const navigate = useNavigate();
  const [showSeats, setShowSeats] = useState(false);

  return (
    <Panel
      title={`Flight #${flight.id} · ${flight.from} ➜ ${flight.to}`}
      actions={flight.delayed ? <Badge variant="warn">+{flight.delay} min</Badge> : <Badge>on Time</Badge>}
    >
      <title>{`Skyline • Flight #${flight.id}`}</title>
      <p>{dateFormat.format(new Date(flight.date))}</p>
      <p>{flight.aircraft.type} · {flight.aircraft.registration}</p>
      <table className="prices">
        <tbody>
          {flight.prices.map((p) => (
            <tr key={p.flightClass}>
              <td>{p.flightClass}</td>
              <td>{p.amount} €</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Other flights on this route</h3>
      <Suspense key={flight.id} fallback={<RelatedSkeleton />}>
        <RelatedFlights related={related} />
      </Suspense>
      <h3>Return flights</h3>
      {/* irmão do Suspense de cima: a key tem de ser diferente */}
      <Suspense key={`returns-${flight.id}`} fallback={<RelatedSkeleton />}>
        <Await resolve={returns} errorElement={<p className="empty">Could not load return flights.</p>}>
          {(flights) => <FlightLinks flights={flights} />}
        </Await>
      </Suspense>
      {showSeats && (
        <Modal title={`Seats · Flight #${flight.id}`} onClose={() => setShowSeats(false)}>
          <Suspense fallback={<p className="empty">Loading seat map...</p>}>
            <SeatMap flight={flight} />
          </Suspense>
        </Modal>
      )}
      <Button
        variant="ghost"
        onClick={() => setShowSeats(true)}
        onMouseEnter={() => void import('./SeatMap')} // bónus: prefetch do chunk
      >
        Seats
      </Button>
      <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
    </Panel>
  );
}
```

- **O ponto que mais falha:** dois `<Suspense key={flight.id}>` irmãos têm o **mesmo key**. O React avisa na consola (*Encountered two children with the same key*) e pode trocar um pelo outro. O segundo leva `` key={`returns-${flight.id}`} ``.
- Sem `key` nenhum, volta o problema do slide 38: #5 → #7 fica parado até as promises do #7 resolverem.

## E2 · Extra — o `<Await>`

- Com o `use()`, uma promise rejeitada faz throw e sobe até ao boundary da pathless route: o detalhe inteiro desaparece.
- O `<Await>` apanha o error **só ali**: mostra o `errorElement`, e o resto do detalhe fica.
- Continua a precisar de um `<Suspense>` acima (é ele que mostra o skeleton).
- Alternativas: um Error Boundary (`react-error-boundary`) só à volta da secção, ou `.catch(() => [])` no loader — mas aí o utilizador não sabe que falhou.

## E3 · Bónus — prefetch no hover

```tsx
onMouseEnter={() => void import('./SeatMap')}
```

- O mesmo `import()` que o `lazy` faz: o browser pede o chunk uma vez, e o `lazy` usa o module que já está em cache.
- O `void` diz que ignoramos a promise de propósito.
- Em dev (Vite) o pedido é o `SeatMap.tsx`; no build, o `SeatMap-….js`.
