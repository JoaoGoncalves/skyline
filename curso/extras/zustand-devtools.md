# Zustand DevTools — ver a store no browser

**Sessão 10 · pormenor:** onde se vê o state de uma store Zustand, e cada mudança, enquanto se desenvolve?

## Resposta curta

Com a extensão **Redux DevTools** do browser. O Zustand liga-se a ela através do middleware `devtools`: cada `set` aparece como uma action, com o state antes e depois, o diff e o time-travel. Não é preciso Redux no projeto — só a extensão.

## Como se liga

1. Instalar a extensão **Redux DevTools** (Chrome, Edge ou Firefox).
2. Embrulhar a store com `devtools(…)`, tal como fizemos com o `persist`:

```ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useBasket = create<BasketState>()(
  devtools(
    (set) => ({
      selected: {},
      toggle: (flightId) =>
        set(
          (state) => ({ selected: { ...state.selected, [flightId]: !state.selected[flightId] } }),
          undefined,          // 2.º argumento do set: replace (aqui não)
          'basket/toggle',    // 3.º argumento: o nome da action na extensão
        ),
      clear: () => set({ selected: {} }, undefined, 'basket/clear'),
    }),
    { name: 'Basket' },       // o nome da store na extensão
  ),
);
```

3. Abrir o DevTools do browser › separador **Redux** › escolher a instância **Basket**. Clicar em Select num voo → aparece `basket/toggle`.

Sem o 3.º argumento do `set`, as actions aparecem como `anonymous`.

## Com o `persist` (a store do Skyline no fim da S10)

Os middlewares embrulham-se uns nos outros. O `devtools` fica **por fora**, para ver também o que o `persist` faz:

```ts
export const useBasket = create<BasketState>()(
  devtools(
    persist(
      (set) => ({ /* … igual … */ }),
      { name: 'skyline.basket-store' },
    ),
    { name: 'Basket' },
  ),
);
```

É também por isto que se escreve `create<BasketState>()(…)` com o `()` a meio: é o que deixa o TypeScript aceitar um ou mais middlewares à volta da store.

## Em produção

A extensão só liga se estiver instalada, mas o melhor é ativá-la só em desenvolvimento:

```ts
devtools((set) => ({ … }), { name: 'Basket', enabled: import.meta.env.DEV })
```

## Sem instalar nada

- **React DevTools › Components:** escolher um component que usa a store → secção *hooks* → `SyncExternalStore` mostra o valor que o selector devolveu (o pedaço, não a store inteira).
- **Application › Local Storage:** com o `persist`, o state gravado (`skyline.basket-store`).

## Referências

- Zustand — Middlewares › devtools: https://zustand.docs.pmnd.rs/middlewares/devtools
- Redux DevTools (extensão): https://github.com/reduxjs/redux-devtools
