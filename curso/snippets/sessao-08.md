# React Avançado · Sessão 8 · Código passo a passo

O código que escrevemos na aula, pela ordem dos slides (o número do slide corresponde ao PDF em `curso/slides/`).
Cada bloco indica o ficheiro e se é **CRIAR** (ficheiro novo), **SUBSTITUIR** (conteúdo completo) ou **ACRESCENTAR**.
Os comandos de terminal correm na pasta do projeto (a que tem o `package.json`).

---

> **Formato:** cada bloco diz **o ficheiro e o que fazer** (CRIAR, ACRESCENTAR, SUBSTITUIR). Nos SUBSTITUIR: primeiro **cada sítio que muda, com o Porquê**; depois o **ficheiro completo** com as marcas `← NOVO` / `← MUDOU`.

## SLIDE 8 · P1 · Um Modal reutilizável

### Ficheiro: src/ui/Modal.tsx  (CRIAR)

```tsx
import { useEffect, useEffectEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, onClose, children }: ModalProps) {
  // Sessão 5: lê sempre o onClose mais recente, sem o pôr nas dependencies
  const closeOnEscape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => closeOnEscape(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // renderiza no <body>, fora do .panel — mas continua na árvore React
  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h3>{title}</h3>
          <Button variant="ghost" onClick={onClose}>✕</Button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}
```

**Porquê:**
- `createPortal(jsx, document.body)`: o modal sai do `.panel` no DOM (sem problemas de `overflow`/`z-index`), mas continua filho do `FlightDetail` na árvore React.
- `useEffectEvent` (Sessão 5): o `closeOnEscape` lê sempre o `onClose` mais recente, e o effect só adiciona o listener uma vez.
- `stopPropagation` na caixa: um click lá dentro não sobe até ao backdrop (que fecha).

## SLIDE 9 · P1 · O seat map num modal

### Ficheiro: src/features/flights/FlightDetail.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

**1 · Import** — acrescentar:

```tsx
import { Modal } from '../../ui/Modal';
```

**2 · O `{showSeats && …}`** — o `<Suspense>` do seat map passa para dentro do `Modal`:

```tsx
      {
        showSeats && (
          <Modal title={`Seats · Flight #${flight.id}`} onClose={() => setShowSeats(false)}>
            <Suspense fallback={<p className='empty'>Loading seat map...</p>}>
              <SeatMap flight={flight} />
            </Suspense>
          </Modal>
        )
      }
```

**3 · O botão** — passa a só abrir:

```tsx
<Button variant='ghost' onClick={() => setShowSeats(true)}>Seats</Button>
```

**Porquê:**
- O `lazy` e o `Suspense` ficam iguais: só mudam de sítio.
- O `onClose` põe o `showSeats` a `false` — o "Hide Seats" deixa de ser preciso, o modal fecha-se sozinho (✕, backdrop, Escape).
- O CSS do modal já está no `index.css` desde a Sessão 7.

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```tsx
import { useLoaderData, useNavigate } from 'react-router';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';   // ← NOVO
import { Panel } from '../../ui/Panel';
import type { flightLoader } from './loaders';
import { lazy, Suspense, useState } from 'react';
import { RelatedFlights, RelatedSkeleton } from './RelatedFlights';

//const SeatMap = lazy( () => import('./SeatMap').then( m => ({default: m.SeatMap})));
const SeatMap = lazy( () => import('./SeatMap'));

const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'full', timeStyle: 'short' });

export function FlightDetail() {
  const {flight, related} = useLoaderData<typeof flightLoader>();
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
      <h3>Other Flights on this route</h3>
      <Suspense key={flight.id} fallback={<RelatedSkeleton />}>
          <RelatedFlights related={related} />
      </Suspense>
      {
        showSeats && (
          <Modal title={`Seats · Flight #${flight.id}`} onClose={() => setShowSeats(false)}>  {/* ← NOVO */}
            <Suspense fallback={<p className='empty'>Loading seat map...</p>}>
              <SeatMap flight={flight} />
            </Suspense>
          </Modal>
        )
      }
      <Button variant='ghost' onClick={() => setShowSeats(true)}>Seats</Button>  {/* ← MUDOU: só abre */}
      <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
    </Panel>
  );
}
```

## SLIDE 16 · A1 · As reservas: json-server, API e loader

### Ficheiro: db.json  (ACRESCENTAR a coleção `bookings`, a seguir ao array `flights`)

O `]` do fim dos `flights` passa a `],` e entra:

```json
  ],
  "bookings": [
    {
      "id": 1,
      "flightId": 5,
      "passenger": "Ana Costa",
      "email": "ana@example.com",
      "seats": 2,
      "flightClass": "economy",
      "createdAt": "2026-11-20T10:15:00.000Z"
    },
    {
      "id": 2,
      "flightId": 5,
      "passenger": "Rui Mendes",
      "email": "rui@example.com",
      "seats": 1,
      "flightClass": "business",
      "createdAt": "2026-11-21T18:40:00.000Z"
    }
  ]
}
```

**Porquê:**
- O json-server cria um endpoint por coleção: `GET /bookings?flightId=5` e `POST /bookings`, sem escrever server nenhum.
- Está em `--watch`: apanha a coleção nova sem reiniciar.
- Duas reservas no voo #5 para a lista não começar vazia.

### Ficheiro: src/features/flights/data/flights-api.ts  (MUDAR 1 linha)

```ts
export const API_URL = 'http://localhost:3000';
```

**Porquê:**
- Passa a ser exportado: as reservas usam o mesmo server, sem repetir o URL.

### Ficheiro: src/features/bookings/data/booking.ts  (CRIAR — pasta nova `features/bookings/data`, como a dos flights)

```ts
import type { FlightClass } from '../../flights/data/flight';

export interface Booking {
  id: number;
  flightId: number;
  passenger: string;
  email: string;
  seats: number;
  flightClass: FlightClass;
  createdAt: string; // ISO
}

// o que enviamos no POST: o json-server gera o id; o createdAt é posto pelo createBooking
export type NewBooking = Omit<Booking, 'id' | 'createdAt'>;
```

**Porquê:**
- `Booking`: a reserva como está no `db.json`; o `flightClass` reaproveita o type dos flights.
- `NewBooking = Omit<Booking, 'id' | 'createdAt'>`: o que se **envia** no POST. O `id` gera-o o json-server, o `createdAt` põe-o o `createBooking`. O que se envia não é o que se recebe (como um DTO de criação).

### Ficheiro: src/features/bookings/data/bookings-api.ts  (CRIAR)

```ts
import { API_URL } from '../../flights/data/flights-api';
import type { Booking, NewBooking } from './booking';

export async function fetchBookings(flightId: string, signal?: AbortSignal): Promise<Booking[]> {
  const response = await fetch(`${API_URL}/bookings?flightId=${flightId}`, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function createBooking(booking: NewBooking): Promise<Booking> {
  await new Promise((resolve) => setTimeout(resolve, 1000)); // simula um server lento
  const response = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...booking, createdAt: new Date().toISOString() }),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}
```

**Porquê:**
- `fetchBookings`: igual ao `fetchFlights` — GET com filtro e o `signal` para o router poder cancelar. O `flightId` é `string` porque vem do `params.id`.
- `createBooking`: POST com o body em JSON e o `createdAt` de agora; o json-server devolve a reserva gravada, já com `id` → `Promise<Booking>`.
- O `setTimeout` de 1 s só simula um server lento, para vermos o "Booking…".

### Ficheiro: src/features/flights/loaders.ts  (SUBSTITUIR o ficheiro todo — mudam 3 sítios; o `flightsLoader` não muda)

**1 · Imports** — acrescentar no fim:

```ts
import type { Booking } from "../bookings/data/booking";
import { fetchBookings } from "../bookings/data/bookings-api";
```

**2 · `type FlightData`** — acrescentar a linha `bookings` (e apagar o `// ← NOVO` que ficou de terça na linha `type FlightData = {`):

```ts
type FlightData = {
    flight: Flight;
    related: Promise<Flight[]>; // ainda não resolvida
    bookings: Booking[];
}
```

**3 · `flightLoader`** — o `await fetchFlight` passa a `Promise.all`, e o return leva o `bookings`:

```ts
    const [flight, bookings] = await Promise.all([   // em paralelo: o voo e as reservas
        fetchFlight(params.id, request.signal),
        fetchBookings(params.id, request.signal),
    ]);
    …
    return {flight, related, bookings};
```

**Porquê:**
- `Promise.all`: os dois pedidos arrancam ao mesmo tempo (não dependem um do outro) — sem waterfall.
- Os resultados vêm pela ordem do array → `[flight, bookings]`. O TypeScript infere `[Flight | null, Booking[]]`.
- As reservas **com** await: vão ser o state inicial do form, e um state inicial não pode ser uma promise. O `related` continua sem await, como na Sessão 7.

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```ts
import { data, type LoaderFunctionArgs } from "react-router";
import type { Flight } from "./data/flight";
import type { Filter } from "./SearchForm"
import { fetchFlight, fetchFlights, fetchRelatedFlights } from "./data/flights-api";
import type { Booking } from "../bookings/data/booking";   // ← NOVO
import { fetchBookings } from "../bookings/data/bookings-api";   // ← NOVO

type FlightsData = {
    filter: Filter | null;
    flights: Flight[];
}

type FlightData = {
    flight: Flight;
    related: Promise<Flight[]>; // ainda não resolvida
    bookings: Booking[];   // ← NOVO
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
    if(!params.id) throw data('Missing flight ID', {status: 400});
    const [flight, bookings] = await Promise.all([   // em paralelo: o voo e as reservas   // ← MUDOU
        fetchFlight(params.id, request.signal),
        fetchBookings(params.id, request.signal),
    ]);
    if(!flight) throw data(`Flight ${params.id} not found`, {status: 404})
    
    const related = fetchRelatedFlights(flight, request.signal);
    return {flight, related, bookings};   // ← MUDOU: + bookings
}
```

## SLIDE 17 · A1 · BookingForm com useActionState

### Ficheiro: src/features/bookings/BookingList.tsx  (CRIAR)

```tsx
import type { Booking } from './data/booking';

type BookingListProps = {
  bookings: Booking[];
};

export function BookingList({ bookings }: BookingListProps) {
  if (bookings.length === 0) return <p className="empty">No bookings yet.</p>;

  return (
    <ul className="bookings">
      {bookings.map((b) => (
        <li key={b.id}>
          {b.passenger} · {b.seats} × {b.flightClass}
        </li>
      ))}
    </ul>
  );
}
```

**Porquê:**
- Só apresentação: a lista, ou "No bookings yet.". Não sabe nada de forms nem de Actions (como a `FlightList`).

### Ficheiro: src/features/bookings/BookingForm.tsx  (CRIAR)

```tsx
import { useActionState } from 'react';
import { Button } from '../../ui/Button';
import type { FlightClass } from '../flights/data/flight';
import type { Booking, NewBooking } from './data/booking';
import { createBooking } from './data/bookings-api';
import { BookingList } from './BookingList';

type BookingState = {
  bookings: Booking[];
  error: string | null;
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction, isPending] = useActionState(bookFlight, {
    bookings: initialBookings,
    error: null,
  });

  // a Action: recebe o state anterior e o FormData · o que devolve passa a ser o state
  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const newBooking: NewBooking = {
      flightId,
      passenger: String(formData.get('passenger')),
      email: String(formData.get('email')),
      seats: Number(formData.get('seats')),
      flightClass: formData.get('flightClass') as FlightClass, // confiamos no <select> (por agora)
    };
    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null };
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.' };
    }
  }

  return (
    <>
      <BookingList bookings={state.bookings} />
      <form className="booking" action={formAction}>
        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" min={1} max={9} defaultValue={1} />
        </div>
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue="economy">
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Booking…' : 'Book'}
        </Button>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

**Porquê:**
- `BookingState`: a forma do state que o `useActionState` guarda — a lista e uma mensagem de error.
- `useActionState(bookFlight, initialState)` → `[state, formAction, isPending]`. O state inicial vem do loader. (O `bookFlight` pode ser usado antes de definido: é uma `function` declaration.)
- A Action recebe o **state anterior** (`prev`) e o **FormData**; o que devolve passa a ser o state. As Actions correm em fila: cada uma recebe o `prev` da anterior.
- `formData.get('…')` lê o input com esse `name`. Tudo é string → `String(…)`, `Number(…)`. O `as FlightClass` é um "confia em mim" (o Zod tira-o na volta).
- Sucesso: um object **novo** com a lista + a reserva. Error esperado: `return { ...prev, error }` — **não** throw (um throw ia para o `RouteError`).
- `<form action={formAction}>`: sem `onSubmit`, sem `preventDefault`. Inputs **não controlados** (sem `value`/`onChange`): o FormData lê-os no submit; o `defaultValue` é o valor inicial e o valor do reset.

## SLIDE 18 · A1 · O form no detalhe (e o CSS da sessão)

### Ficheiro: src/features/flights/FlightDetail.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

**1 · Import** — acrescentar:

```tsx
import { BookingForm } from '../bookings/BookingForm';
```

**2 · `useLoaderData`** — + `bookings`:

```tsx
const {flight, related, bookings} = useLoaderData<typeof flightLoader>();
```

**3 · Entre o `</table>` e o `<h3>Other Flights…`** — acrescentar:

```tsx
      <h3>Bookings</h3>
      <BookingForm key={`bookings-${flight.id}`} flightId={flight.id} initialBookings={bookings} />
```

**Porquê:**
- O `initialState` do `useActionState` só conta no 1.º render: sem `key`, ao passar do voo 5 para o 7, ficávamos com a lista do 5. O `key` cria um `BookingForm` novo por voo.
- O prefixo `bookings-`: o `<Suspense key={flight.id}>` logo abaixo é irmão — dois irmãos com o mesmo key dão o aviso "Encountered two children with the same key" (a armadilha do exercício da Sessão 7).

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```tsx
import { useLoaderData, useNavigate } from 'react-router';
import { Badge } from '../../ui/Badge';
import { BookingForm } from '../bookings/BookingForm';   // ← NOVO
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { Panel } from '../../ui/Panel';
import type { flightLoader } from './loaders';
import { lazy, Suspense, useState } from 'react';
import { RelatedFlights, RelatedSkeleton } from './RelatedFlights';

//const SeatMap = lazy( () => import('./SeatMap').then( m => ({default: m.SeatMap})));
const SeatMap = lazy( () => import('./SeatMap'));

const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'full', timeStyle: 'short' });

export function FlightDetail() {
  const {flight, related, bookings} = useLoaderData<typeof flightLoader>();   // ← MUDOU: + bookings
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
      <h3>Bookings</h3>  {/* ← NOVO */}
      <BookingForm key={`bookings-${flight.id}`} flightId={flight.id} initialBookings={bookings} />  {/* ← NOVO */}
      <h3>Other Flights on this route</h3>
      <Suspense key={flight.id} fallback={<RelatedSkeleton />}>
          <RelatedFlights related={related} />
      </Suspense>
      {
        showSeats && (
          <Modal title={`Seats · Flight #${flight.id}`} onClose={() => setShowSeats(false)}>
            <Suspense fallback={<p className='empty'>Loading seat map...</p>}>
              <SeatMap flight={flight} />
            </Suspense>
          </Modal>
        )
      }
      <Button variant='ghost' onClick={() => setShowSeats(true)}>Seats</Button>
      <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
    </Panel>
  );
}
```

### Ficheiro: src/index.css  (ACRESCENTAR no fim)

```css
/* Sessão 8 · reservas */
.bookings { list-style: none; padding: 0; margin: 0.5rem 0 1rem; }
.bookings li { padding: 0.3rem 0; border-bottom: 1px solid var(--chip); }
.bookings li.pending { color: var(--muted); font-style: italic; }
.booking { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 0.75rem; align-items: end; margin-bottom: 1.25rem; }
.field select { padding: 0.5rem 0.65rem; border: 1px solid #d5dcc4; border-radius: 6px; font: inherit; background: #fff; }
.field [aria-invalid='true'] { border-color: var(--warn); }
.field-error { margin: 0; color: var(--warn); font-size: 0.8rem; }
.form-error { grid-column: 1 / -1; margin: 0; color: var(--warn); }
```

**Porquê:**
- O CSS da sessão de uma vez: a lista, o form, o itálico das reservas otimistas (O1) e as classes de error (usadas na volta, com o Zod).

## SLIDE 21 · A2 · SubmitButton com useFormStatus

### Ficheiro: src/ui/SubmitButton.tsx  (CRIAR)

```tsx
import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from './Button';

type SubmitButtonProps = {
  pendingText: string;
  children: ReactNode;
};

export function SubmitButton({ pendingText, children }: SubmitButtonProps) {
  const { pending } = useFormStatus(); // o status do <form> pai — sem props
  return (
    <Button type="submit" disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}
```

**Porquê:**
- `useFormStatus` vem do **`react-dom`** (não do `react`).
- Lê o status do `<form>` **pai**: não recebe nada sobre o form, por isso tem de estar **dentro** de um form. Serve para qualquer form da app.
- `isPending` é do hook (qualquer Action dele conta); `useFormStatus` é do form (só aquele form conta).

### Ficheiro: src/features/bookings/BookingForm.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

**1 · Import** — trocar o `Button` pelo `SubmitButton`:

```tsx
import { SubmitButton } from '../../ui/SubmitButton';
```

**2 · `useActionState`** — o `isPending` deixa de ser preciso:

```tsx
const [state, formAction] = useActionState(bookFlight, {
```

**3 · O botão** — em vez do `<Button type="submit" disabled={isPending}>…</Button>`:

```tsx
<SubmitButton pendingText="Booking…">Book</SubmitButton>
```

**Porquê:**
- O botão passa a saber sozinho que o form dele está a submeter — e o `disabled` enquanto submete evita o duplo POST.

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```tsx
import { useActionState } from 'react';
import { SubmitButton } from '../../ui/SubmitButton';   // ← MUDOU: sai o Button
import type { FlightClass } from '../flights/data/flight';
import type { Booking, NewBooking } from './data/booking';
import { createBooking } from './data/bookings-api';
import { BookingList } from './BookingList';

type BookingState = {
  bookings: Booking[];
  error: string | null;
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction] = useActionState(bookFlight, {   // ← MUDOU: sem o isPending
    bookings: initialBookings,
    error: null,
  });

  // a Action: recebe o state anterior e o FormData · o que devolve passa a ser o state
  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const newBooking: NewBooking = {
      flightId,
      passenger: String(formData.get('passenger')),
      email: String(formData.get('email')),
      seats: Number(formData.get('seats')),
      flightClass: formData.get('flightClass') as FlightClass, // confiamos no <select> (por agora)
    };
    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null };
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.' };
    }
  }

  return (
    <>
      <BookingList bookings={state.bookings} />
      <form className="booking" action={formAction}>
        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" min={1} max={9} defaultValue={1} />
        </div>
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue="economy">
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
        </div>
        <SubmitButton pendingText="Booking…">Book</SubmitButton>  {/* ← MUDOU */}
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

## SLIDE 25 · O1 · Uma reserva ainda a caminho

### Ficheiro: src/features/bookings/data/booking.ts  (ACRESCENTAR no fim)

```ts
// na lista: uma reserva que ainda não foi confirmada pelo server
export type OptimisticBooking = Booking & { pending?: boolean };
```

**Porquê:**
- `&` é uma intersection (como no `Button` da Sessão 1): tudo o que a `Booking` tem, **e** mais o `pending`.
- `pending?` é opcional: uma `Booking` real também é uma `OptimisticBooking` — a lista pode misturar as duas.

### Ficheiro: src/features/bookings/BookingList.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

**1 · Import:**

```tsx
import type { OptimisticBooking } from './data/booking';
```

**2 · Props:**

```tsx
type BookingListProps = {
  bookings: OptimisticBooking[];
};
```

**3 · O `<li>`:**

```tsx
        <li key={b.id} className={b.pending ? 'pending' : undefined}>
          {b.passenger} · {b.seats} × {b.flightClass}
          {b.pending && ' · booking…'}
        </li>
```

**Porquê:**
- A lista continua a não saber nada de Actions: só mostra a provisória de outra maneira (itálico pelo CSS `.bookings li.pending`, e "· booking…").
- `undefined` (e não `null`) para não escrever o atributo `class`: o `className` é `string | undefined` nos types do React — o `null` dá error de TypeScript.

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```tsx
import type { OptimisticBooking } from './data/booking';   // ← MUDOU

type BookingListProps = {
  bookings: OptimisticBooking[];   // ← MUDOU
};

export function BookingList({ bookings }: BookingListProps) {
  if (bookings.length === 0) return <p className="empty">No bookings yet.</p>;

  return (
    <ul className="bookings">
      {bookings.map((b) => (
        <li key={b.id} className={b.pending ? 'pending' : undefined}>  {/* ← MUDOU: + className */}
          {b.passenger} · {b.seats} × {b.flightClass}
          {b.pending && ' · booking…'}  {/* ← NOVO */}
        </li>
      ))}
    </ul>
  );
}
```

## SLIDE 26 · O1 · useOptimistic no BookingForm

### Ficheiro: src/features/bookings/BookingForm.tsx  (SUBSTITUIR o ficheiro todo — mudam 4 sítios)

**1 · Imports:**

```tsx
import { useActionState, useOptimistic } from 'react';
import type { Booking, NewBooking, OptimisticBooking } from './data/booking';
```

**Porquê:**
- O `useOptimistic` vem do `react`; o `OptimisticBooking` é o type do slide 25.

**2 · Logo a seguir ao `useActionState`:**

```tsx
  // o que se mostra: state.bookings + as reservas ainda a caminho do server
  const [optimisticBookings, addOptimisticBooking] = useOptimistic<OptimisticBooking[], OptimisticBooking>(
    state.bookings,
    (current, booking) => [...current, booking],
  );
```

**Porquê:**
- Depois do `useActionState` porque precisa do `state.bookings` (o state real).
- O reducer diz como juntar uma reserva provisória: no fim, num array **novo**.
- Generics: o 1.º é o type da lista, o 2.º é o que se passa ao `addOptimisticBooking`. Sem eles, inferia `Booking[]` e o `pending` dava error.
- Fora de uma Action, `optimisticBookings === state.bookings`.

**3 · Na Action, entre o `const newBooking = {…}` e o `try`:**

```tsx
    // aparece já na lista · desaparece sozinha quando a Action termina (com sucesso ou não)
    addOptimisticBooking({ ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true });
```

**Porquê:**
- Antes do `await`: a reserva aparece **antes** da resposta do server.
- Funciona aqui porque a Action corre numa transition (fora disso, o React avisa e volta logo atrás).
- `id: -Date.now()`: id provisório (é a `key` na lista) — negativo para nunca chocar com os do server, `Date.now()` para nunca repetir.
- `pending: true`: é o que faz a lista mostrá-la em itálico.

**4 · JSX** — a lista recebe o otimista:

```tsx
      <BookingList bookings={optimisticBookings} />
```

**Porquê:**
- Antes recebia o `state.bookings`, que só muda quando a Action termina. Agora: o state **mais** a reserva a caminho.
- Quando a Action termina, o React deita fora o provisório e mostra o state real: se a Action pôs a reserva no state, ela fica; se não pôs (error), desaparece — rollback sem código.

**Ficheiro completo** (as linhas marcadas com `← NOVO` / `← MUDOU` são as que mudam):

```tsx
import { useActionState, useOptimistic } from 'react';   // ← MUDOU: + useOptimistic
import { SubmitButton } from '../../ui/SubmitButton';
import type { FlightClass } from '../flights/data/flight';
import type { Booking, NewBooking, OptimisticBooking } from './data/booking';   // ← MUDOU: + OptimisticBooking
import { createBooking } from './data/bookings-api';
import { BookingList } from './BookingList';

type BookingState = {
  bookings: Booking[];
  error: string | null;
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction] = useActionState(bookFlight, {
    bookings: initialBookings,
    error: null,
  });

  // o que se mostra: state.bookings + as reservas ainda a caminho do server
  const [optimisticBookings, addOptimisticBooking] = useOptimistic<OptimisticBooking[], OptimisticBooking>(   // ← NOVO
    state.bookings,
    (current, booking) => [...current, booking],
  );

  // a Action: recebe o state anterior e o FormData · o que devolve passa a ser o state
  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const newBooking: NewBooking = {
      flightId,
      passenger: String(formData.get('passenger')),
      email: String(formData.get('email')),
      seats: Number(formData.get('seats')),
      flightClass: formData.get('flightClass') as FlightClass, // confiamos no <select> (por agora)
    };
    // aparece já na lista · desaparece sozinha quando a Action termina (com sucesso ou não)
    addOptimisticBooking({ ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true });   // ← NOVO
    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null };
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.' };
    }
  }

  return (
    <>
      <BookingList bookings={optimisticBookings} />  {/* ← MUDOU */}
      <form className="booking" action={formAction}>
        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" min={1} max={9} defaultValue={1} />
        </div>
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue="economy">
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
        </div>
        <SubmitButton pendingText="Booking…">Book</SubmitButton>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

## Para ler mais

- [createPortal — react.dev](https://react.dev/reference/react-dom/createPortal) — Portals (slides 6–9)
- [useActionState — react.dev](https://react.dev/reference/react/useActionState) — Actions com state (slides 12–18)
- [<form> — react.dev](https://react.dev/reference/react-dom/components/form) — `action`, FormData, reset automático (slide 12)
- [useFormStatus — react.dev](https://react.dev/reference/react-dom/hooks/useFormStatus) — o status do form pai (slides 20–21)
- [useOptimistic — react.dev](https://react.dev/reference/react/useOptimistic) — UI otimista (slides 23–27)
