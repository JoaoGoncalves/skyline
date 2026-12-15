import { useEffect, useEffectEvent } from "react";
import { Panel } from "../../ui/Panel";
import { FlightList } from "./FlightList";
import { SearchForm } from "./SearchForm";
import { useLoaderData, useSearchParams } from "react-router";
import { flightsLoader } from "./loaders";
import { selectSelectedCount, useBasket } from "../basket/basket-store";

type Filter = {from: string, to: string}

export function FlightSearch() {

    const {filter, flights} = useLoaderData< typeof flightsLoader>()
    const [searchParams, setSearchParams] = useSearchParams();


    // state derivado
    const selectedCount = useBasket(selectSelectedCount);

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
       
        <FlightList flights={flights} />
      </Panel>
      <hr />
      <BasketDebug />
    </>
  );
}


function BasketDebug (){
  const selected = useBasket(state => state.selected);
  return <pre>{JSON.stringify(selected,null, 2)}</pre>;
}
