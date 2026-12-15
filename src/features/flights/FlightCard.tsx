import { memo } from "react";
import { Badge } from "../../ui/Badge";
import { Button } from "../../ui/Button";
import type { Flight } from "./data/flight";
import { Link } from "react-router";
import { useBasket } from "../basket/basket-store";

type FlightCardProps = {
  flight: Flight;
};

const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'short' });

function FlightCardBase({ flight}: FlightCardProps) {
  
  const selected = useBasket(state => state.selected[flight.id] ?? false);
  const toggle = useBasket(state => state.toggle);

  const lowestPrice = Math.min(...flight.prices.map((p) => p.amount));

  return (
    <article className={selected ? 'card selected' : 'card'}>
      <header className="card-header">
        <h3>
          <Link to={`/flights/${flight.id}`}>{flight.from} ➜ {flight.to}</Link>
        </h3>
        {flight.delayed ? (
          <Badge variant="warn">+{flight.delay} min</Badge>
        ) : (
          <Badge>on Time</Badge>
        )}
      </header>
      <p>Flight #{flight.id} . {flight.aircraft.type}</p>
      <p>{dateFormat.format(new Date(flight.date))}</p>
      <p className="price">from {lowestPrice} €</p>
      <Button variant={selected ? 'ghost' : 'primary'} onClick={() => toggle(flight.id)}>
        {selected ? 'Remove' : 'Select'}
      </Button>
    </article>
  );
}


export const FlightCard = memo(FlightCardBase);

