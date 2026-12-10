# Exercício de revisão · Sessão 9

**Tema:** TanStack Query (query keys, invalidation) e Zod.
**Ponto de partida:** o Skyline no fim da Sessão 9, num branch novo a partir da tag: `git switch -c exercicio-s9 sessao-09`. Com o `npm start` a correr (json-server + Vite).
**Tempo:** obrigatório ≈ 25 min · extra ≈ 15 min · bónus ≈ 5 min. Correção no início da sessão de **ter 15 dez**.

---

## Obrigatório

### 1. Filtrar as reservas por classe

Na página **My Bookings**, um `<select>` com as opções `all classes`, `economy`, `business` e `first`. Escolher uma classe mostra só as reservas dessa classe.

- A classe escolhida fica no URL, como search param: `/bookings?class=first` (como os filtros da pesquisa de voos, na Sessão 6).
- Quem filtra é o **server**: o json-server 0.17 aceita `?flightClass=first`. A `fetchAllBookings` passa a receber a classe (`'all'` = sem filtro).
- A **query key** tem de mudar com a classe: `['bookings', { flightClass }]`. Pensem na key como as dependencies de um `useEffect`: tudo o que a `queryFn` usa vai na key.
- O `bookingsQuery` passa a ser uma function: `bookingsQuery(flightClass)`, que devolve o `queryOptions(…)`.
- O Cancel e a Action do `BookingForm` têm de continuar a **invalidar todas** as listas (de todas as classes). Pista: `invalidateQueries({ queryKey: ['bookings'] })` invalida todas as keys que **começam** por `['bookings']`.

Confirmem nas DevTools: uma entrada na cache por classe. Voltar a uma classe já vista (dentro de 1 min) → aparece logo, sem request (Network).

## Extra

### 2. Uma regra com dois fields

Em **first**, no máximo **4** lugares. A mensagem "First class: at most 4 seats" aparece no field `seats`.

- Pista: o `.refine` do Zod, no `bookingSchema`, recebe a reserva inteira. O `path` diz em que field fica o error.

## Bónus

### 3. Sem "piscar" ao mudar de filtro

Ao mudar de classe pela primeira vez, a lista desaparece ("Loading bookings…") até chegar a nova. Façam com que a lista anterior fique visível (e o chip mostre "refreshing…") até chegar a nova.

- Pista: `placeholderData` nas options da query — e o `keepPreviousData` que o `@tanstack/react-query` exporta.

---

## Antes de dar por terminado

```bash
npx oxlint         # 0 avisos
npm run build      # tem de passar sem errors de TypeScript
```

E na consola do browser: nenhum aviso do React.
