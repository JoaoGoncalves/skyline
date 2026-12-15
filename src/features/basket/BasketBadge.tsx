import { selectSelectedCount, useBasket } from "./basket-store";


export function BasketBadge() {

    const count = useBasket(selectSelectedCount);
    const clear = useBasket(state => state.clear);

  return (
    <span className="basket">
      {count} selected
      {count > 0 && (
        <button type='button' className="link" onClick={clear}>clear</button>
      )}
    </span>
  );
}
