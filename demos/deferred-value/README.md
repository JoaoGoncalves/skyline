# useDeferredValue · sem e com (S11)

Mini demo para a **Sessão 11**: a mesma lista lenta (300 voos, cada linha gasta ~0,5 ms) com e sem `useDeferredValue`.

```bash
npm install
npm run dev        # http://localhost:5173 (ou a porta seguinte, se a 5173 estiver ocupada)
```

Escrevam depressa `lisbon a320` em cada lado:

| | Sem | Com `useDeferredValue` |
|---|---|---|
| O input | "prende": cada tecla espera pelo render da lista | responde logo |
| A lista | atualiza a cada tecla | vem a seguir, esbatida enquanto está desatualizada |

**Porquê:** com `useDeferredValue`, o React faz primeiro um render urgente com o valor **antigo** (a lista tem `memo` e é saltada, só o input muda) e depois um render em background com o valor novo, que é **interrompido** se chegar outra tecla.

Num computador muito rápido a diferença nota-se pouco: nas DevTools, separador **Performance**, ponham o CPU em **4x slowdown**.

`memo` é essencial: sem ele, o render urgente também refazia a lista e não se ganhava nada. (No Skyline não é preciso: o React Compiler já faz esse trabalho.)
