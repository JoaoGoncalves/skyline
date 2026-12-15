import type { Flight } from "./data/flight";
import { FlightCard } from "./FlightCard";

type FlightListProps = {
  flights: Flight[];
};

export function FlightList({ flights}: FlightListProps) {

    if(flights.length === 0){
        return <p className="empty">No Flights found</p>
    }

  return (
    <div className="grid">
      {flights.map( (flight) => (
        <FlightCard 
            key={flight.id}
            flight={flight}
        />
      ))}
    </div>
  );
}
