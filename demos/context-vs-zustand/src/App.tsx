import { ContextSide } from './ContextSide';
import { ZustandSide } from './ZustandSide';

export function App() {
  return (
    <>
      <h1>Context vs Zustand · quem faz render?</h1>
      <p className="hint">
        Cada caixa mostra quantas vezes o component fez render (pisca a amarelo quando faz).
        Carreguem em <b>+1 count</b> dos dois lados e comparem.
      </p>
      <div className="cols">
        <ContextSide />
        <ZustandSide />
      </div>
    </>
  );
}
