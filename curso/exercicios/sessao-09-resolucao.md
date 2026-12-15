# Exercício da Sessão 9 — resolução

Ponto de partida: tag `sessao-09`. E1 obrigatório, E2 extra, E3 bónus.
Testado a 9 dez (Chrome headless + json-server real + Vite dev): `/bookings` → 6 reservas · `first` → URL `?class=first`, `GET /bookings?_sort=createdAt&_order=desc&flightClass=first`, 2 reservas; enquanto carrega, a lista anterior fica (bónus) · voltar a `all` → da cache, **sem request** · first com 6 lugares → "First class: at most 4 seats" · `npx oxlint` 0 avisos · `npm run build` OK.

---

## E1 · Obrigatório — filtrar por classe

### Passo 1 · A API recebe a classe

```ts
// src/features/bookings/data/bookings-api.ts — MUDAR a fetchAllBookings (+ o import do FlightClass no topo)
import type { FlightClass } from '../../flights/data/flight';

export async function fetchAllBookings(flightClass: FlightClass | 'all', signal?: AbortSignal): Promise<Booking[]> {
  const params = new URLSearchParams({ _sort: 'createdAt', _order: 'desc' });
  if (flightClass !== 'all') params.set('flightClass', flightClass);
  const response = await fetch(`${API_URL}/bookings?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}
```

### Passo 2 · A key muda com a classe

```ts
// src/features/bookings/data/bookings-queries.ts — SUBSTITUIR
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type { FlightClass } from '../../flights/data/flight';
import { fetchAllBookings } from './bookings-api';

export type ClassFilter = FlightClass | 'all';

// ['bookings'] → a "raiz": invalidar esta key invalida todas as que começam por ela
export const bookingKeys = {
  all: ['bookings'] as const,
  list: (flightClass: ClassFilter) => [...bookingKeys.all, { flightClass }] as const,
};

export function bookingsQuery(flightClass: ClassFilter) {
  return queryOptions({
    queryKey: bookingKeys.list(flightClass), // a key muda → é outra entrada na cache → novo fetch
    queryFn: ({ signal }) => fetchAllBookings(flightClass, signal),
    placeholderData: keepPreviousData, // bónus: mostra a lista anterior enquanto a nova chega
  });
}
```

- `bookingKeys.list('first')` → `['bookings', { flightClass: 'first' }]`: outra entrada na cache, outro fetch.
- `bookingKeys.all` → `['bookings']`: a "raiz". `invalidateQueries({ queryKey: bookingKeys.all })` invalida **todas** as listas — é *prefix matching*.
- Organizar as keys num object (`bookingKeys`) é o padrão "query key factory": as keys ficam num só sítio, sem strings repetidas.
- Sem o `{ flightClass }` na key: mudar o filtro **não** fazia novo fetch — a cache devolvia a lista da key `['bookings']`, a mesma para todas as classes.

### Passo 3 · A página: o filtro no URL

```tsx
// src/features/bookings/BookingsPage.tsx — SUBSTITUIR
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { Panel } from '../../ui/Panel';
import { deleteBooking } from './data/bookings-api';
import { bookingKeys, bookingsQuery, type ClassFilter } from './data/bookings-queries';

export function BookingsPage() {
  // ler: data + status, sem useState nem useEffect
  const [searchParams, setSearchParams] = useSearchParams();
  const flightClass = (searchParams.get('class') ?? 'all') as ClassFilter;
  const { data: bookings, isPending, isError, error, isFetching } = useQuery(bookingsQuery(flightClass));

  // escrever: a mutation · no fim, marcar a cache como "stale" → volta a pedir ao server
  const queryClient = useQueryClient();
  const cancel = useMutation({
    mutationFn: deleteBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });

  if (isPending) return <p className="empty">Loading bookings…</p>;
  if (isError) return <p className="form-error">Could not load bookings: {error.message}</p>;

  return (
    <Panel
      title="My Bookings"
      actions={<span className="chip">{isFetching ? 'refreshing…' : `${bookings.length} bookings`}</span>}
    >
      <title>Skyline • My Bookings</title>
      <select aria-label="Class" value={flightClass} onChange={(e) => setSearchParams(e.target.value === 'all' ? {} : { class: e.target.value })}>
        <option value="all">all classes</option>
        <option value="economy">economy</option>
        <option value="business">business</option>
        <option value="first">first</option>
      </select>
      {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
      <ul className="bookings">
        {bookings.map((b) => {
          const cancelling = cancel.isPending && cancel.variables === b.id;
          return (
            <li key={b.id} className={cancelling ? 'pending' : undefined}>
              <Link to={`/flights/${b.flightId}`}>Flight #{b.flightId}</Link> · {b.passenger} · {b.seats} × {b.flightClass}{' '}
              <button type="button" className="link" disabled={cancelling} onClick={() => cancel.mutate(b.id)}>
                {cancelling ? 'Cancelling…' : 'Cancel'}
              </button>
            </li>
          );
        })}
      </ul>
      {cancel.isError && <p className="form-error">Could not cancel this booking. Please try again.</p>}
    </Panel>
  );
}
```

E no `BookingForm` (Q4 da sessão): o import passa a `bookingKeys`, e a linha fica `queryClient.invalidateQueries({ queryKey: bookingKeys.all });`.

---

## E2 · Extra — `.refine`

```ts
// src/features/bookings/data/booking-schema.ts — o bookingSchema ganha um .refine no fim
export const bookingSchema = z.object({
  passenger: z.string().trim().min(2, 'At least 2 characters'),
  email: z.email('Not a valid email'),
  seats: z.coerce.number().int().min(1, 'At least 1 seat').max(9, 'At most 9 seats'),
  flightClass: z.enum(['economy', 'business', 'first']),
}).refine((b) => b.flightClass !== 'first' || b.seats <= 4, {
  message: 'First class: at most 4 seats',
  path: ['seats'],
});
```

O `.refine` recebe a reserva inteira (já validada field a field). O `path: ['seats']` põe a mensagem em `fieldErrors.seats` — e o form mostra-a sem mudarmos nada no JSX. O `z.infer` continua a dar o mesmo `BookingInput`.

---

## E3 · Bónus — `keepPreviousData`

Já está no Passo 2: `placeholderData: keepPreviousData`. Enquanto a lista nova não chega, o `data` é a lista anterior, `isPending` fica `false` (não há "Loading…") e `isFetching` fica `true` (o chip mostra "refreshing…"). Há também `isPlaceholderData`, para, por exemplo, pôr a lista em itálico enquanto não chega a nova.
