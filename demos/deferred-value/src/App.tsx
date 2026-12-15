import { useDeferredValue, useState } from 'react';
import { SlowList } from './SlowList';

function Without() {
  const [query, setQuery] = useState('');
  return (
    <section className="col">
      <h2>Sem useDeferredValue</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter flights…" />
      <SlowList query={query} />
    </section>
  );
}

function With() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  return (
    <section className="col">
      <h2>Com useDeferredValue</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter flights…" />
      <div className={isStale ? 'stale' : undefined}>
        <SlowList query={deferredQuery} />
      </div>
    </section>
  );
}

export function App() {
  return (
    <>
      <h1>useDeferredValue · sem e com</h1>
      <p className="hint">
        A mesma lista lenta (300 voos). Escrevam depressa <b>lisbon a320</b> em cada lado e comparem o input.
        À esquerda o input "prende"; à direita responde já e a lista vem a seguir (fica esbatida enquanto está desatualizada).
      </p>
      <div className="cols">
        <Without />
        <With />
      </div>
    </>
  );
}
