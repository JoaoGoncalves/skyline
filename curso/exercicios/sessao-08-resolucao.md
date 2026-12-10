# Exercício da Sessão 8 — resolução

Ponto de partida: tag `sessao-08`. E1 é a resposta ao obrigatório, E2 ao extra, E3 ao bónus.
Testado a 9 dez (Chrome headless + json-server real + Vite dev, `StrictMode`): reservar → o botão mostra "Booking for Ana Bónus…" e a reserva aparece com "· booking…" · Cancel → sai **logo** da lista, `DELETE /bookings/7` ≈ 1 s depois · o form da reserva **não** perde o que estava escrito com o Cancel · `npx oxlint` 0 avisos · `npm run build` OK.

---

## E1 · Obrigatório — cancelar uma reserva

### Passo 1 · O `DELETE` na API

```ts
// src/features/bookings/data/bookings-api.ts — ACRESCENTAR antes do createBooking
export async function deleteBooking(id: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1000)); // simula um server lento
  const response = await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
}
```

O json-server responde ao `DELETE /bookings/:id` e apaga a reserva do `db.json`. Um `DELETE` não devolve nada que nos interesse → `Promise<void>`.

### Passo 2 · Um Cancel em cada reserva

```tsx
// src/features/bookings/BookingList.tsx — SUBSTITUIR
```tsx
import type { OptimisticBooking } from './data/booking';

type BookingListProps = {
  bookings: OptimisticBooking[];
  cancelAction: (formData: FormData) => void; // o formAction do useActionState
};

export function BookingList({ bookings, cancelAction }: BookingListProps) {
  if (bookings.length === 0) return <p className="empty">No bookings yet.</p>;

  return (
    <ul className="bookings">
      {bookings.map((b) => (
        <li key={b.id} className={b.pending ? 'pending' : undefined}>
          {b.passenger} · {b.seats} × {b.flightClass}
          {b.pending && ' · booking…'}
          {!b.pending && (
            <form action={cancelAction} className="inline">
              <input type="hidden" name="intent" value="cancel" />
              <input type="hidden" name="id" value={b.id} />
              <button type="submit" className="link">Cancel</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
```

- Cada `<li>` tem um **form pequeno**, com a mesma `formAction` do `useActionState` (vem por props).
- Os dois **hidden inputs** vão no FormData: `intent="cancel"` diz à Action o que fazer, `id` diz qual.
- A reserva ainda "· booking…" (id negativo, provisório) **não** tem Cancel: ainda não existe no server.
- O type `(formData: FormData) => void` é o da `formAction` que o `useActionState` devolve.

### Passo 3 · Uma Action, duas intenções — e uma discriminated union no `useOptimistic`

No `BookingForm.tsx`:

```tsx
// duas mudanças otimistas possíveis → uma discriminated union
type OptimisticChange =
  | { type: 'add'; booking: OptimisticBooking }
  | { type: 'remove'; id: number };

const [optimisticBookings, changeOptimistic] = useOptimistic<OptimisticBooking[], OptimisticChange>(
  state.bookings,
  (current, change) =>
    change.type === 'add' ? [...current, change.booking] : current.filter((b) => b.id !== change.id),
);

// uma só Action para os dois forms: o hidden input "intent" diz qual foi
async function bookingAction(prev: BookingState, formData: FormData): Promise<BookingState> {
  if (formData.get('intent') === 'cancel') return cancelBooking(prev, Number(formData.get('id')));
  return bookFlight(prev, formData);
}

async function cancelBooking(prev: BookingState, id: number): Promise<BookingState> {
  changeOptimistic({ type: 'remove', id });
  try {
    await deleteBooking(id);
    return { bookings: prev.bookings.filter((b) => b.id !== id), error: null };
  } catch {
    return { ...prev, error: 'Could not cancel this booking. Please try again.' };
  }
}
```

- No reducer, o `change.type === 'add'` **estreita** o type: dentro do ramo, o TypeScript sabe que existe `change.booking`; no outro, `change.id`.
- O `bookFlight` passa a chamar `changeOptimistic({ type: 'add', booking: { … } })`.
- Rollback: se o `DELETE` falhar, a Action devolve o `prev` (que ainda tem a reserva) e o otimista acaba → a reserva **volta** sozinha.
- O `useActionState` passa a usar `bookingAction`, e a `BookingList` recebe `cancelAction={formAction}`.

Para ver o rollback: o `throw` temporário, agora no `deleteBooking` (e tirá-lo a seguir).

---

## E2 · Extra — `Field<T>` genérico

```tsx
// src/ui/Field.tsx — CRIAR
```tsx
import { useId, type ComponentProps } from 'react';

// T = o type do form · o name só aceita as keys de T
type FieldProps<T> = Omit<ComponentProps<'input'>, 'name' | 'id'> & {
  name: keyof T & string;
  label: string;
};

export function Field<T>({ name, label, ...rest }: FieldProps<T>) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} {...rest} />
    </div>
  );
}
```

- `Omit<ComponentProps<'input'>, 'name' | 'id'>`: todas as props de um `<input>`, **menos** o `name` (que redefinimos, mais estreito) e o `id` (vem do `useId`).
- `keyof T & string`: as keys de `T` que são strings — é o que um atributo `name` aceita.
- `{...rest}` no fim: o `type`, o `required`, o `defaultValue`, etc., passam direto para o `<input>`.

No `BookingForm`:

```tsx
// os fields do form: a reserva sem o flightId (esse vem das props)
type BookingFields = Omit<NewBooking, 'flightId'>;

<Field<BookingFields> name="passenger" label="Passenger" required />
<Field<BookingFields> name="email" label="Email" type="email" required />
<Field<BookingFields> name="seats" label="Seats" type="number" min={1} max={9} defaultValue={1} />
```

`<Field<BookingFields> …>` é a sintaxe para passar o generic explicitamente em JSX. Experimentem `name="pasenger"`: error de TypeScript.

---

## E3 · Bónus — "Booking for Ana…"

```tsx
// src/ui/SubmitButton.tsx — SUBSTITUIR
```tsx
import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from './Button';

type SubmitButtonProps = {
  pendingText: string | ((data: FormData) => string);   // ← MUDOU: texto fixo ou calculado a partir do FormData
  children: ReactNode;
};

export function SubmitButton({ pendingText, children }: SubmitButtonProps) {
  const { pending, data } = useFormStatus(); // data: o FormData que está a ser submetido (null se não houver submit)
  const text = typeof pendingText === 'function' && data ? pendingText(data) : pendingText;
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (text as string) : children}
    </Button>
  );
}
```

```tsx
// no BookingForm
<SubmitButton pendingText={(data) => `Booking for ${data.get('passenger')}…`}>Book</SubmitButton>
```

- O `useFormStatus` devolve também o `data`: o **FormData que está a ser submetido** (ou `null` quando não há submit).
- O `pendingText` passa a aceitar uma string **ou** uma function — o `SubmitButton` continua a servir para outros forms.
- Atenção: com o Cancel, o form da reserva **não** está a submeter — o `useFormStatus` lê só o form **pai** do botão. O "Booking for…" só aparece ao reservar.

---

## O `BookingForm` completo

```tsx
import { useActionState, useOptimistic } from "react";
import type { Booking, NewBooking, OptimisticBooking } from "./data/booking";
import type { FlightClass } from "../flights/data/flight";
import { createBooking, deleteBooking } from "./data/bookings-api";
import { BookingList } from "./BookingList";
import { SubmitButton } from "../../ui/SubmitButton";
import { Field } from "../../ui/Field";

type BookingState = {
  bookings: Booking[];
  error: string | null;
};

// duas mudanças otimistas possíveis → uma discriminated union
type OptimisticChange =
  | { type: 'add'; booking: OptimisticBooking }
  | { type: 'remove'; id: number };

// os fields do form: a reserva sem o flightId (esse vem das props)
type BookingFields = Omit<NewBooking, 'flightId'>;

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {
  const [state, formAction] = useActionState(bookingAction, {
    bookings: initialBookings,
    error: null,
  });

  const [optimisticBookings, changeOptimistic] = useOptimistic<OptimisticBooking[], OptimisticChange>(
    state.bookings,
    (current, change) =>
      change.type === 'add' ? [...current, change.booking] : current.filter((b) => b.id !== change.id),
  );

  // uma só Action para os dois forms: o hidden input "intent" diz qual foi
  async function bookingAction(prev: BookingState, formData: FormData): Promise<BookingState> {
    if (formData.get('intent') === 'cancel') return cancelBooking(prev, Number(formData.get('id')));
    return bookFlight(prev, formData);
  }

  async function cancelBooking(prev: BookingState, id: number): Promise<BookingState> {
    changeOptimistic({ type: 'remove', id });
    try {
      await deleteBooking(id);
      return { bookings: prev.bookings.filter((b) => b.id !== id), error: null };
    } catch {
      return { ...prev, error: 'Could not cancel this booking. Please try again.' };
    }
  }

  async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {
    const newBooking: NewBooking = {
      flightId,
      passenger: String(formData.get('passenger')),
      email: String(formData.get('email')),
      seats: Number(formData.get('seats')),
      flightClass: formData.get('flightClass') as FlightClass,
    };

    changeOptimistic({
      type: 'add',
      booking: { ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true },
    });

    try {
      const booking = await createBooking(newBooking);
      return { bookings: [...prev.bookings, booking], error: null };
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.' };
    }
  }

  return (
    <>
      <BookingList bookings={optimisticBookings} cancelAction={formAction} />
      <form className="booking" action={formAction}>
        <Field<BookingFields> name="passenger" label="Passenger" required />
        <Field<BookingFields> name="email" label="Email" type="email" required />
        <Field<BookingFields> name="seats" label="Seats" type="number" min={1} max={9} defaultValue={1} />
        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue="economy">
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
        </div>
        <SubmitButton pendingText={(data) => `Booking for ${data.get('passenger')}…`}>Book</SubmitButton>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );
}
```

## CSS (acrescentar no fim do `index.css`)

```css
form.inline { display: inline; margin-left: 0.5rem; }
button.link { background: none; border: none; padding: 0; color: var(--primary); text-decoration: underline; cursor: pointer; font: inherit; }
```
