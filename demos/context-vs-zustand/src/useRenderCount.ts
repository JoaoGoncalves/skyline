import { useRef } from 'react';

// Conta quantas vezes o component fez render (um ref não provoca render)
export function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}
