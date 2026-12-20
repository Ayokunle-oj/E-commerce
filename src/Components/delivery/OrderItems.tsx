import { lineTotal } from "../../data/deliveryStages";
import { formatNaira } from "../search/format";
import type { OrderItem } from "../../types/delivery";
import "./orderItems.css";

/** What was bought: name, brand, quantity and price of each item. */
function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="order-items">
      {items.map((item) => (
        <li key={`${item.brand}-${item.name}`} className="order-items__row">
          <div className="order-items__text">
            <p className="order-items__name">{item.name}</p>
            <p className="order-items__meta">
              Brand: {item.brand} · Qty {item.quantity} ×{" "}
              {formatNaira(item.unitPrice)}
            </p>
          </div>
          <span className="order-items__price">
            {formatNaira(lineTotal(item))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default OrderItems;
