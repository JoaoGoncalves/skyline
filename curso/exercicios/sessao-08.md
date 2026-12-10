# Exercício de revisão · Sessão 8

**Tema:** Actions, `useActionState`, `useFormStatus`, `useOptimistic` — e um component genérico em TypeScript.
**Ponto de partida:** o Skyline no fim da Sessão 8, num branch novo a partir da tag: `git switch -c exercicio-s8 sessao-08` (assim os vossos commits ficam num branch). Com o `npm start` a correr (json-server + Vite).
**Tempo:** obrigatório ≈ 30 min · extra ≈ 30 min · bónus ≈ 10 min. Temos duas semanas: a correção é no início da sessão de **qui 10 dez**.

---

## Obrigatório

### 1. Cancelar uma reserva

Cada reserva da lista ganha um botão **Cancel**, que faz `DELETE /bookings/:id` no json-server.

- Uma function `deleteBooking(id)` no `data/bookings-api.ts`, com o mesmo atraso de 1 s do `createBooking`.
- A reserva desaparece **logo** da lista (otimista). Se o `DELETE` falhar, volta a aparecer, com a mensagem "Could not cancel this booking. Please try again."
- Usem a **mesma** Action do `useActionState`: cada `<li>` tem um pequeno `<form action={formAction}>` com dois hidden inputs, `intent="cancel"` e o `id`. Na Action, o `intent` decide o que fazer.
- O `useOptimistic` passa a ter duas mudanças possíveis — adicionar e remover. Descrevam-nas com uma **discriminated union** (`{ type: 'add'; … } | { type: 'remove'; … }`).
- Uma reserva ainda "· booking…" não mostra o Cancel.

Pista: para testar o rollback, o mesmo `throw` temporário da aula, agora no `deleteBooking`.

## Extra

### 2. Um `Field<T>` genérico

No `BookingForm`, os fields `passenger`, `email` e `seats` repetem o mesmo bloco: `div.field`, `label` e `input`. Extraiam-no para `src/ui/Field.tsx`.

- Recebe as props de um `<input>` (`ComponentProps<'input'>`), mais `label`.
- **Generic:** `Field<T>`, em que `T` é o type do form. O `name` só aceita as keys de `T`.
- O `id` vem do `useId` (já não precisamos de ids fixos como `"passenger"`).
- O type do form pode ser `Omit<NewBooking, 'flightId'>` (o `flightId` não é um field do form). No `BookingForm`:

```tsx
type BookingFields = Omit<NewBooking, 'flightId'>;
<Field<BookingFields> name="passenger" label="Passenger" required />
```

Confirmem: `name="pasenger"` (com o erro de escrita) tem de dar error de TypeScript.

## Bónus

### 3. "Booking for Ana…"

Enquanto a reserva está a ser enviada, o `SubmitButton` mostra o nome de quem está a reservar: "Booking for Ana…".

- Pista: o `useFormStatus` devolve também o `data` — o FormData que está a ser submetido.

---

## Antes de dar por terminado

```bash
npx oxlint         # 0 avisos
npm run build      # tem de passar sem errors de TypeScript
```

E na consola do browser: nenhum aviso do React (atenção aos `key`).
