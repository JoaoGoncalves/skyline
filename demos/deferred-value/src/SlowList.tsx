import { memo } from 'react';
import { filterFlights } from './flights';

// Uma lista "pesada" de propósito: cada linha gasta ~0,5 ms a fazer render.
// 300 linhas → ~150 ms por render. Num portátil rápido, ponham o CPU em 4x slowdown (DevTools › Performance).
function SlowRow({ label }: { label: string }) {
  const start = performance.now();
  while (performance.now() - start < 0.5) {
    // não faz nada: só ocupa o CPU
  }
  return <li>{label}</li>;
}

// memo é essencial: no render urgente (só o input mudou), a lista recebe a mesma query e é saltada
export const SlowList = memo(function SlowList({ query }: { query: string }) {
  const flights = filterFlights(query);
  return (
    <ul className="list">
      {flights.map((f) => (
        <SlowRow key={f.id} label={f.label} />
      ))}
    </ul>
  );
});
