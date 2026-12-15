// 300 voos inventados, só para a lista ter tamanho
const CITIES = ['Lisbon', 'Porto', 'Faro', 'Madrid', 'Paris', 'London', 'Rome', 'Berlin', 'Funchal', 'Ponta Delgada'];
const AIRCRAFT = ['A220', 'A320', 'A320neo', 'A321', 'B737-800', 'E190', 'E195'];

export type DemoFlight = { id: number; label: string };

export const FLIGHTS: DemoFlight[] = Array.from({ length: 300 }, (_, i) => {
  const from = CITIES[i % CITIES.length];
  const to = CITIES[(i * 7 + 3) % CITIES.length];
  return { id: i + 1, label: `#${i + 1} · ${from} ➜ ${to} · ${AIRCRAFT[i % AIRCRAFT.length]}` };
});

export function filterFlights(query: string) {
  // todas as palavras têm de aparecer: "lisbon a320" encontra "Lisbon ➜ Porto · A320"
  const words = query.toLowerCase().split(' ').filter(Boolean);
  return FLIGHTS.filter((f) => words.every((w) => f.label.toLowerCase().includes(w)));
}
