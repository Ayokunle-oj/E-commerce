import { Truck } from "lucide-react";
import { DELIVERY_FEE, formatNaira } from "../../../Pages/cart/cartUtils";
import "./sections.css";

interface DeliveryInfoProps {
  delivery?: {
    minDays: number;
    maxDays: number;
  };
}

function DeliveryInfo({ delivery }: DeliveryInfoProps) {
  if (!delivery) return null;

  const estimate =
    delivery.minDays === delivery.maxDays
      ? `${delivery.maxDays} days`
      : `${delivery.minDays} to ${delivery.maxDays} days`;

  return (
    <div className="delivery-info">
      <Truck size={20} aria-hidden="true" />
      <p className="delivery-info__text">
        Estimated delivery in <strong>{estimate}</strong>. Fee:{" "}
        <strong>{formatNaira(DELIVERY_FEE)}</strong>.
      </p>
    </div>
  );
}

export default DeliveryInfo;
