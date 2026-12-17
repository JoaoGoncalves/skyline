import { useDeferredValue, useEffect, useEffectEvent, useState } from "react";
import { Panel } from "../../ui/Panel";
import { FlightList } from "./FlightList";
import { SearchForm } from "./SearchForm";
import { useLoaderData, useSearchParams } from "react-router";
import { flightsLoader } from "./loaders";
import { selectSelectedCount, useBasket } from "../basket/basket-store";
import type { Flight } from "./data/flight";


type Filter = {from: string, to: string}

export function FlightSearch() {

    const {filter, flights} = useLoaderData< typeof flightsLoader>()
    const [searchParams, setSearchParams] = useSearchParams();


    // state derivado
    const selectedCount = useBasket(selectSelectedCount);

    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query)
    const isStale = query !== deferredQuery;
    const visibleFlights = filterFlights(flights, deferredQuery);

    const logSearch = useEffectEvent( (searched: Filter)=> {
      console.info(`[Skyline] ${searched.from} -> ${searched.to} - ${selectedCount} no cesto.`);
    })

    useEffect(() => {
     if(filter) logSearch(filter)
    }, [filter])



  return (
    <>
      <Panel title="Flight Search" actions={<span className="chip">{selectedCount} selected</span>}>
        <SearchForm 
          key={searchParams.toString()}
          initialFilter={filter}
          onSearch={ f => setSearchParams(f)} 
          onClear={()=> setSearchParams({})} />
       
        {flights.length > 0 && (
          <input 
            className="filter"
            type='search'
            placeholder="Filter by flight # or aircraft"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        )}
        <div className={isStale ? 'busy' : undefined}>
          <FlightList flights={visibleFlights} />
        </div>

      </Panel>
      <hr />
      <BasketDebug />
    </>
  );
}

function filterFlights(flights: Flight[], query: string){
  const q = query.trim().toLowerCase();
  if(!q) return flights;
  return flights.filter( f => `#${f.id} ${f.aircraft.type}`.toLowerCase().includes(q) )
}


function BasketDebug (){
  const selected = useBasket(state => state.selected);
  return <pre>{JSON.stringify(selected,null, 2)}</pre>;
}
