import { createContext, memo, use, useMemo, useState, type ReactNode } from 'react';
import { useRenderCount } from './useRenderCount';
import { RenderBadge } from './RenderBadge';

// ── Context: UM value com duas coisas (count e theme) ─────────────────────
type AppValue = {
  count: number;
  theme: 'light' | 'dark';
  increment: () => void;
  toggleTheme: () => void;
};

const AppContext = createContext<AppValue | null>(null);

function useApp() {
  const ctx = use(AppContext);
  if (!ctx) throw new Error('useApp() só funciona dentro de <AppProvider>');
  return ctx;
}

function AppProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // useMemo: o value só muda quando o count ou o theme mudam (o custo do slide 12)
  const value = useMemo(
    () => ({
      count,
      theme,
      increment: () => setCount((c) => c + 1),
      toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    }),
    [count, theme],
  );

  return <AppContext value={value}>{children}</AppContext>;
}

// ── Os consumers ─────────────────────────────────────────────────────────
// memo: garante que NÃO fazem render por causa do pai. Se fazem, é por causa do Context.

const CountView = memo(function CountView() {
  const { count } = useApp();
  return <div className="box">count = {count} <RenderBadge n={useRenderCount()} /></div>;
});

const ThemeView = memo(function ThemeView() {
  const { theme } = useApp(); // só quer o theme… mas recebe o value INTEIRO
  return <div className="box">theme = {theme} <RenderBadge n={useRenderCount()} /></div>;
});

const Buttons = memo(function Buttons() {
  const { increment, toggleTheme } = useApp(); // só quer as functions… idem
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

export function ContextSide() {
  return (
    <section className="col">
      <h2>Context</h2>
      <AppProvider>
        <CountView />
        <ThemeView />
        <Buttons />
      </AppProvider>
      <p className="hint">
        +1 count → os <b>três</b> fazem render. O ThemeView e os Buttons não usam o count,
        mas o value é um object novo e o Context não tem selectors.
      </p>
    </section>
  );
}
