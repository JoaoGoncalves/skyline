# React Avançado · Sessão 9 · Código passo a passo

O código que escrevemos na aula, pela ordem dos slides (o número do slide corresponde ao PDF em `curso/slides/`).
Cada bloco indica o ficheiro e se é **CRIAR** (ficheiro novo), **SUBSTITUIR** (conteúdo completo) ou **ACRESCENTAR**.
Os comandos de terminal correm na pasta do projeto (a que tem o `package.json`).

---

> **Formato:** cada bloco diz **o ficheiro e o que fazer** (CRIAR, ACRESCENTAR, SUBSTITUIR). Nos SUBSTITUIR: primeiro **cada sítio que muda, com o Porquê**; depois o **ficheiro completo** com as marcas `← NOVO` / `← MUDOU`.

## SLIDE 9 · Z1 · Instalar o Zod e o schema da reserva

### Terminal  (num segundo terminal; o `npm start` continua a correr)

```bash
npm i zod
```

### Ficheiro: src/features/bookings/data/booking-schema.ts  (CRIAR)

```ts
import { z } from 'zod';

// uma só fonte de verdade: as regras E o type
export const bookingSchema = z.object({
  passenger: z.string().trim().min(2, 'At least 2 characters'),
  email: z.email('Not a valid email'),
  seats: z.coerce.number().int().min(1, 'At least 1 seat').max(9, 'At most 9 seats'),
  flightClass: z.enum(['economy', 'business', 'first']),
});

export type BookingInput = z.infer<typeof bookingSchema>;

// os errors por field, como o z.flattenError os devolve
export type BookingErrors = Partial<Record<keyof BookingInput, string[]>>;
```

## SLIDE 10–11 · Z1 · safeParse na Action e os errors no form

### Ficheiro: src/features/bookings/BookingForm.tsx  (SUBSTITUIR o ficheiro todo)

**O que muda (em relação ao fim da Sessão 8):**
- imports: + `z` e + `bookingSchema`, `type BookingErrors` · sai o `FlightClass`
- `BookingState`: + `errors: BookingErrors` (e `errors: {}` no state inicial)
- Action: o `newBooking` montado à mão passa a `bookingSchema.safeParse(Object.fromEntries(formData))` · inválido → `return` com `z.flattenError(result.error).fieldErrors` (sem POST) · válido → `{ flightId, ...result.data }`
- os dois `return` do `try`/`catch` levam `errors: {}`
- JSX: `noValidate` no `<form>` · em cada input: sai o `required`/`min`/`max`, entra `aria-invalid` e o `<p className="field-error">` · o `<select>` só ganha o `<p className="field-error">` (o `z.enum` também o valida)

```tsx
import { useActionState, useOptimistic } from 'react';
import { z } from 'zod';   // ← NOVO
import { SubmitButton } from '../../ui/SubmitButton';
import type { Booking, NewBooking, OptimisticBooking } from './data/booking';
import { bookingSchema, type BookingErrors } from './data/booking-schema';   // ← NOVO
import { createBooking } from './data/bookings-api';
import { BookingList } from './BookingList';

type BookingState = {
  bookings: Booking[];
  error: string | null;
  errors: BookingErrors;   // ← NOVO
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction] = useActionState(bookFlight, {
    bookings: initialBookings,
    error: null,
    errors: {},   // ← NOVO
  });

  // o que se mostra: state.bookings + as reservas ainda a caminho do server
  const [optimisticBookings, addOptimisticBooking] = useOptimistic<OptimisticBooking[], OptimisticBooking>(
    state.bookings,
    (current, booking) => [...current, booking],
  );

  // a Action: recebe o state anterior e o FormData · o que devolve passa a ser o state
  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const result = bookingSchema.safeParse(Object.fromEntries(formData));   // ← NOVO
    if (!result.success) {
      return { ...prev, error: null, errors: z.flattenError(result.error).fieldErrors };   // ← NOVO
    }

    const newBooking: NewBooking = { flightId, ...result.data }; // result.data: BookingInput, já validado   // ← MUDOU: já validado, sem o as FlightClass
    // aparece já na lista · desaparece sozinha quando a Action termina (com sucesso ou não)
    addOptimisticBooking({ ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true });
    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null, errors: {} };   // ← MUDOU: + errors
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.', errors: {} };   // ← MUDOU: + errors
    }
  }

  return (
    <>
      <BookingList bookings={optimisticBookings} />
      {/* noValidate: quem valida é o Zod (o browser deixa passar tudo) */}
      <form className="booking" action={formAction} noValidate>  {/* ← MUDOU: + noValidate */}
        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" aria-invalid={!!state.errors.passenger} />  {/* ← MUDOU: + aria-invalid */}
          {state.errors.passenger && <p className="field-error">{state.errors.passenger[0]}</p>}  {/* ← NOVO */}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" aria-invalid={!!state.errors.email} />
          {state.errors.email && <p className="field-error">{state.errors.email[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" defaultValue={1} aria-invalid={!!state.errors.seats} />
          {state.errors.seats && <p className="field-error">{state.errors.seats[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue="economy">
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
          {/* o z.enum também valida o <select>: um value mudado no DevTools não passa */}
          {state.errors.flightClass && <p className="field-error">{state.errors.flightClass[0]}</p>}  {/* ← NOVO */}
        </div>
        <SubmitButton pendingText="Booking…">Book</SubmitButton>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

## SLIDE 13 · Z2 · Manter o que foi escrito

### Ficheiro: src/features/bookings/BookingForm.tsx  (SUBSTITUIR o ficheiro todo)

**O que muda (em relação ao Z1):**
- import: + `type BookingInput` · novo type `BookingValues` · `BookingState`: + `values?`
- Action: `const values = Object.fromEntries(formData) as BookingValues` · o `safeParse(values)` · os dois `return` de error levam `values`
- JSX: cada field ganha `defaultValue={state.values?.…}` (seats `?? 1`, class `?? 'economy'`)
- no sucesso **não** se devolve `values` → o form fica vazio, como deve

```tsx
import { useActionState, useOptimistic } from 'react';
import { z } from 'zod';
import { SubmitButton } from '../../ui/SubmitButton';
import type { Booking, NewBooking, OptimisticBooking } from './data/booking';
import { bookingSchema, type BookingErrors, type BookingInput } from './data/booking-schema';   // ← MUDOU: + BookingInput
import { createBooking } from './data/bookings-api';
import { BookingList } from './BookingList';

// o que o utilizador escreveu (para não se perder quando o form faz reset)
type BookingValues = Partial<Record<keyof BookingInput, string>>;   // ← NOVO

type BookingState = {
  bookings: Booking[];
  error: string | null;
  errors: BookingErrors;
  values?: BookingValues;   // ← NOVO
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction] = useActionState(bookFlight, {
    bookings: initialBookings,
    error: null,
    errors: {},
  });

  // o que se mostra: state.bookings + as reservas ainda a caminho do server
  const [optimisticBookings, addOptimisticBooking] = useOptimistic<OptimisticBooking[], OptimisticBooking>(
    state.bookings,
    (current, booking) => [...current, booking],
  );

  // a Action: recebe o state anterior e o FormData · o que devolve passa a ser o state
  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const values = Object.fromEntries(formData) as BookingValues; // inputs de texto: tudo string   // ← NOVO
    const result = bookingSchema.safeParse(values);   // ← MUDOU
    if (!result.success) {
      return { ...prev, error: null, errors: z.flattenError(result.error).fieldErrors, values };   // ← MUDOU: + values
    }

    const newBooking: NewBooking = { flightId, ...result.data }; // result.data: BookingInput, já validado
    // aparece já na lista · desaparece sozinha quando a Action termina (com sucesso ou não)
    addOptimisticBooking({ ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true });
    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null, errors: {} };
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.', errors: {}, values };   // ← MUDOU: + values
    }
  }

  return (
    <>
      <BookingList bookings={optimisticBookings} />
      {/* noValidate: quem valida é o Zod (o browser deixa passar tudo) */}
      <form className="booking" action={formAction} noValidate>
        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" defaultValue={state.values?.passenger} aria-invalid={!!state.errors.passenger} />  {/* ← MUDOU: + defaultValue */}
          {state.errors.passenger && <p className="field-error">{state.errors.passenger[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" defaultValue={state.values?.email} aria-invalid={!!state.errors.email} />
          {state.errors.email && <p className="field-error">{state.errors.email[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" defaultValue={state.values?.seats ?? 1} aria-invalid={!!state.errors.seats} />
          {state.errors.seats && <p className="field-error">{state.errors.seats[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue={state.values?.flightClass ?? 'economy'}>
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
          {state.errors.flightClass && <p className="field-error">{state.errors.flightClass[0]}</p>}
        </div>
        <SubmitButton pendingText="Booking…">Book</SubmitButton>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

## SLIDE 21 · Q1 · Instalar e ligar o TanStack Query

### Terminal  (num segundo terminal; o `npm start` continua a correr)

```bash
npm i @tanstack/react-query @tanstack/react-query-devtools
```

### Ficheiro: src/query-client.ts  (CRIAR)

```ts
import { QueryClient } from '@tanstack/react-query';

// a cache de server state da app inteira (uma só instância)
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 min "fresh": não volta ao server antes disso
    },
  },
});
```

**Porquê:**
- O `QueryClient` **é** a cache: um object que guarda os dados do server, por key. Uma só instância, fora dos components, partilhada por toda a app.
- `staleTime`: quanto tempo os dados contam como "fresh". O default é **0** (sempre stale → volta a pedir sempre que um component monta). Com 1 min vamos *ver* a cache a funcionar — e vamos ver o problema que isso traz, no Q4.

### Ficheiro: src/main.tsx  (SUBSTITUIR o ficheiro todo — mudam 2 sítios)

- **imports:** `QueryClientProvider`, `ReactQueryDevtools` e o nosso `queryClient`.
  **Porquê:** o Provider põe a cache disponível a toda a árvore (o mesmo padrão do `<Context value>`).
- **render:** o `RouterProvider` passa a estar **dentro** do `QueryClientProvider`, e o `<ReactQueryDevtools />` ao lado.
  **Porquê:** os components das rotas usam `useQuery` → têm de estar dentro do Provider. As DevTools só entram no build de desenvolvimento.

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router/dom'
import { router } from './router';
import type { ClientOnErrorFunction } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';   // ← NOVO
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';   // ← NOVO
import { queryClient } from './query-client';   // ← NOVO

const logError: ClientOnErrorFunction = (error, { location, pattern }) => {
  console.error(`[Skyline] ${location.pathname} (${pattern})`, error);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>   {/* ← NOVO */}
      <RouterProvider router={router} onError={logError} />
      <ReactQueryDevtools />   {/* ← NOVO */}
    </QueryClientProvider>
  </StrictMode>,
)
```

## SLIDE 22 · Q2 · A query das reservas e a página My Bookings

### Ficheiro: src/features/bookings/data/bookings-api.ts  (ACRESCENTAR antes do `createBooking`)

```ts
// todas as reservas, as mais recentes primeiro (json-server 0.17: _sort / _order)
export async function fetchAllBookings(signal?: AbortSignal): Promise<Booking[]> {
  const response = await fetch(`${API_URL}/bookings?_sort=createdAt&_order=desc`, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function deleteBooking(id: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1000)); // simula um server lento
  const response = await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
}
```

**Porquê:**
- A API **não muda** por causa do TanStack Query: continuam a ser functions `async` que fazem `fetch` e fazem `throw` se a response não for `ok`. O TanStack Query não faz fetch — gere o que as nossas functions devolvem.
- `deleteBooking` é a mesma do exercício da Sessão 8 (quem a fez já a tem).

### Ficheiro: src/features/bookings/data/bookings-queries.ts  (CRIAR)

```ts
import { queryOptions } from '@tanstack/react-query';
import { fetchAllBookings } from './bookings-api';

// a "definição" da query num só sítio: a key (o nome na cache) + a function que vai buscar
export const bookingsQuery = queryOptions({
  queryKey: ['bookings'],
  queryFn: ({ signal }) => fetchAllBookings(signal),
});
```

**Porquê:**
- `queryKey`: o **nome** destes dados na cache. Quem pedir `['bookings']` recebe os mesmos dados — e dois components ao mesmo tempo fazem **um** só request.
- `queryFn`: a function que vai buscar. O `signal` vem de borla: se ninguém precisar dos dados a meio do request, é cancelado (o `AbortController` da Sessão 5, sem o escrevermos).
- `queryOptions(…)`: junta key + function num object tipado, para usar no `useQuery` e no `invalidateQueries` sem repetir a key.

### Ficheiro: src/features/bookings/BookingsPage.tsx  (CRIAR)

```tsx
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Panel } from '../../ui/Panel';
import { bookingsQuery } from './data/bookings-queries';

export function BookingsPage() {
  // ler: data + status, sem useState nem useEffect
  const { data: bookings, isPending, isError, error, isFetching } = useQuery(bookingsQuery);

  if (isPending) return <p className="empty">Loading bookings…</p>;
  if (isError) return <p className="form-error">Could not load bookings: {error.message}</p>;

  return (
    <Panel
      title="My Bookings"
      actions={<span className="chip">{isFetching ? 'refreshing…' : `${bookings.length} bookings`}</span>}
    >
      <title>Skyline • My Bookings</title>
      {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
      <ul className="bookings">
        {bookings.map((b) => (
          <li key={b.id}>
            <Link to={`/flights/${b.flightId}`}>Flight #{b.flightId}</Link> · {b.passenger} · {b.seats} × {b.flightClass}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
```

**Porquê:**
- `isPending`: ainda **não há dados nenhuns** (1.º load). `isFetching`: há um request a decorrer — mesmo que já haja dados na cache (refetch em background).
- Depois dos dois `return` antecipados, o TypeScript **sabe** que `bookings` é `Booking[]` (não `undefined`): o `data` é uma discriminated union, como o `result` do Zod.
- Comparar com o `useFlights` da Sessão 5: lá eram `useState` × 3, um `useEffect`, o `AbortController` e o cleanup. Aqui é uma linha.

## SLIDE 23 · Q2 · A rota /bookings e o link

### Ficheiro: src/router.tsx  (ACRESCENTAR, antes da rota `about`)

```tsx
          {
            path: "bookings",   // ← NOVO
            lazy: async () => {
              const { BookingsPage } = await import('./features/bookings/BookingsPage');
              return { Component: BookingsPage };
            },
          },
```

**Porquê:** rota lazy, como o `about` (Sessão 7). **Sem loader**: quem vai buscar os dados é o `useQuery`, dentro do component.

### Ficheiro: src/App.tsx  (ACRESCENTAR um NavLink, a seguir ao de Flights)

```tsx
        <NavLink to='/bookings'>Bookings</NavLink>
```

### Ficheiro: src/index.css  (ACRESCENTAR no fim)

```css
/* Sessão 9 · botão com ar de link (Cancel) */
button.link { background: none; border: none; padding: 0; color: var(--primary); text-decoration: underline; cursor: pointer; font: inherit; }
button.link:disabled { opacity: 0.5; cursor: not-allowed; }
```

> **Slide 24 (sem código):** voltar aos slides para o esquema "O que acontece ao abrir /bookings" — a demo que acabaram de ver, passo a passo. Depois, Q3.

## SLIDE 25 · Q3 · Cancelar com useMutation

### Ficheiro: src/features/bookings/BookingsPage.tsx  (SUBSTITUIR o ficheiro todo — mudam 3 sítios)

- **imports:** + `useMutation`, `useQueryClient` · + `deleteBooking`.
- **a mutation:** `useMutation({ mutationFn: deleteBooking, onSuccess: … invalidateQueries … })`.
  **Porquê:** uma mutation é "uma escrita com status" (`isPending`, `isError`, `variables`). No `onSuccess`, **não** mexemos na lista à mão: dizemos à cache "estes dados estão velhos" e ela volta a pedir.
- **no `<li>`:** o botão Cancel chama `cancel.mutate(b.id)`; `cancel.variables` diz **qual** reserva está a ser cancelada.

```tsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';   // ← MUDOU
import { Link } from 'react-router';
import { Panel } from '../../ui/Panel';
import { deleteBooking } from './data/bookings-api';   // ← NOVO
import { bookingsQuery } from './data/bookings-queries';

export function BookingsPage() {
  // ler: data + status, sem useState nem useEffect
  const { data: bookings, isPending, isError, error, isFetching } = useQuery(bookingsQuery);

  // escrever: a mutation · no fim, marcar a cache como "stale" → volta a pedir ao server
  const queryClient = useQueryClient();   // ← NOVO
  const cancel = useMutation({   // ← NOVO
    mutationFn: deleteBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingsQuery.queryKey }),
  });

  if (isPending) return <p className="empty">Loading bookings…</p>;
  if (isError) return <p className="form-error">Could not load bookings: {error.message}</p>;

  return (
    <Panel
      title="My Bookings"
      actions={<span className="chip">{isFetching ? 'refreshing…' : `${bookings.length} bookings`}</span>}
    >
      <title>Skyline • My Bookings</title>
      {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
      <ul className="bookings">
        {bookings.map((b) => {
          const cancelling = cancel.isPending && cancel.variables === b.id;   // ← NOVO
          return (
            <li key={b.id} className={cancelling ? 'pending' : undefined}>
              <Link to={`/flights/${b.flightId}`}>Flight #{b.flightId}</Link> · {b.passenger} · {b.seats} × {b.flightClass}{' '}
              <button type="button" className="link" disabled={cancelling} onClick={() => cancel.mutate(b.id)}>   {/* ← NOVO */}
                {cancelling ? 'Cancelling…' : 'Cancel'}
              </button>
            </li>
          );
        })}
      </ul>
      {cancel.isError && <p className="form-error">Could not cancel this booking. Please try again.</p>}   {/* ← NOVO */}
    </Panel>
  );
}
```

**Porquê (o resto):**
- `mutate(b.id)`: o argumento vai para a `mutationFn` → `deleteBooking(b.id)`. O type vem da `deleteBooking`: `mutate('x')` dá error de TypeScript.
- Aqui **não** é um form, é um `onClick`: o TanStack Query não depende das Actions. (No `BookingForm` continuamos com as Actions — e no Q4 os dois falam um com o outro.)

## SLIDE 26 · Q4 · A Action do BookingForm avisa a cache

### Ficheiro: src/features/bookings/BookingForm.tsx  (MUDAR 3 sítios — o resto fica como no Z2)

```tsx
import { useQueryClient } from '@tanstack/react-query';   // ← NOVO
import { bookingsQuery } from './data/bookings-queries';   // ← NOVO
```

```tsx
export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const queryClient = useQueryClient();   // ← NOVO
```

```tsx
    try {
      const booking = await createBooking(newBooking);
      queryClient.invalidateQueries({ queryKey: bookingsQuery.queryKey });   // ← NOVO: a página My Bookings fica "stale"
      return { bookings: [...prev.bookings, booking], error: null, errors: {} };
```

**Porquê:**
- `invalidateQueries` marca a query como **stale**. Se a página estiver aberta, volta a pedir já; se não estiver (o nosso caso), volta a pedir **quando montar**.
- Não fazemos `await`: a Action não tem de esperar pela cache de outra página.
- É a mesma linha do `onSuccess` do Q3: **quem escreve, invalida** — seja uma mutation ou uma Action.

## Para ler mais

- [Zod — Basic usage](https://zod.dev/basics) — `safeParse`, `z.infer` (slides 5–13)
- [Zod — Formatting errors](https://zod.dev/error-formatting) — `z.flattenError` (slide 10)
- [TanStack Query — Overview](https://tanstack.com/query/latest/docs/framework/react/overview) — server state vs client state (slide 16)
- [TanStack Query — Important Defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) — `staleTime`, `gcTime`, refetch (slides 18, 23)
- [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) — keys como "dependencies" (slide 22, exercício)
- [TanStack Query — Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations) e [Invalidations from Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations) (slides 19, 25–26)
- [TanStack Query — queryOptions](https://tanstack.com/query/latest/docs/framework/react/guides/query-options) (slide 22)
