import { memo } from 'react';
import { create } from 'zustand';
import { useRenderCount } from './useRenderCount';
import { RenderBadge } from './RenderBadge';

// ── Zustand: a MESMA informação, numa store ──────────────────────────────
type AppState = {
  count: number;
  theme: 'light' | 'dark';
  increment: () => void;
  toggleTheme: () => void;
};

const useAppStore = create<AppState>()((set) => ({
  count: 0,
  theme: 'light',
  increment: () => set((s) => ({ count: s.count + 1 })),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
}));

// ── Os consumers: cada um com o SEU selector ─────────────────────────────

const CountView = memo(function CountView() {
  const count = useAppStore((s) => s.count);
  return <div className="box">count = {count} <RenderBadge n={useRenderCount()} /></div>;
});

const ThemeView = memo(function ThemeView() {
  const theme = useAppStore((s) => s.theme); // só o theme → só acorda quando o theme muda
  return <div className="box">theme = {theme} <RenderBadge n={useRenderCount()} /></div>;
});

const Buttons = memo(function Buttons() {
  const increment = useAppStore((s) => s.increment);     // as functions nunca mudam
  const toggleTheme = useAppStore((s) => s.toggleTheme); // → nunca acordam
  return (
    <div className="box">
      <span>
        <button onClick={increment}>+1 count</button>
        <button onClick={toggleTheme}>toggle theme</button>
      </span>
      <RenderBadge n={useRenderCount()} />
    </div>
  );
});

export function ZustandSide() {
  return (
    <section className="col">
      <h2>Zustand</h2>
      {/* sem Provider */}
      <CountView />
      <ThemeView />
      <Buttons />
      <p className="hint">
        +1 count → <b>só</b> o CountView faz render. Cada selector devolve o seu pedaço,
        e o Zustand compara-o com o anterior (Object.is).
      </p>
    </section>
  );
}
