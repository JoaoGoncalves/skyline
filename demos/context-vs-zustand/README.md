# Context vs Zustand · quem faz render? (S10)

Mini demo para o **slide 24**: a mesma informação (`count` + `theme`) num Context e numa store Zustand, com três consumers de cada lado. Cada caixa conta os seus renders e pisca quando faz render.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Clique | Context | Zustand |
|---|---|---|
| +1 count | os **3** fazem render | só o `CountView` |
| toggle theme | os **3** fazem render | só o `ThemeView` |

**Porquê:** o Context entrega o value **inteiro** a quem o lê; quando o value muda, todos acordam. O Zustand corre o **selector** de cada component e só acorda quem recebeu um resultado diferente (`Object.is`).

Todos os consumers têm `memo`, para garantir que o render vem do Context/store e não do pai. Sem `StrictMode`, para os números contarem 1 por render.

A forma "Context" de resolver isto seria partir em dois Contexts (um para o `count`, outro para o `theme`, e as functions num terceiro). Funciona, mas cresce mal: é o que o Zustand dá de graça.
