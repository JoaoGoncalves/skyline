// O key muda em cada render → o span é recriado → a animação "flash" volta a correr
export function RenderBadge({ n }: { n: number }) {
  return <span key={n} className="renders flash">renders: {n}</span>;
}
