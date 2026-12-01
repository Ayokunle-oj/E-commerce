import { MapPin, Receipt, Truck } from "lucide-react";
import type { DeliveryDetails } from "../../../data/productExtras";
import { DELIVERY_FEE, formatNaira } from "../../../Pages/cart/cartUtils";
import SectionCard from "./SectionCard";

interface DeliverySectionProps {
  delivery: DeliveryDetails;
}

function DeliverySection({ delivery }: DeliverySectionProps) {
  const { minDays, maxDays, notes = [] } = delivery;
  return (
    <SectionCard id="delivery" title="Delivery information">
      <ul className="info-list">
        <li>
          <Truck size={18} aria-hidden="true" />
          <span>
            Estimated arrival:{" "}
            <strong>{minDays === maxDays ? `${maxDays} days` : `${minDays} to ${maxDays} days`}</strong>{" "}
            after your order is confirmed.
          </span>
        </li>
        <li>
          <MapPin size={18} aria-hidden="true" />
          <span>Pick up on campus or get it delivered to your hostel.</span>
        </li>
        <li>
          <Receipt size={18} aria-hidden="true" />
          <span>Delivery fee {formatNaira(DELIVERY_FEE)}, added at checkout.</span>
        </li>
        {notes.map((note) => (
          <li key={note}>
            <Truck size={18} aria-hidden="true" />
            <span>{note}</span>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export default DeliverySection;
