import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Badge from "../Ui/Badge";
import TrackProgress from "./TrackProgress";
import {
  describeStatus,
  itemsSummary,
  totalOf,
} from "../../data/deliveryStages";
import { formatNaira } from "../search/format";
import type { OrderTracking } from "../../types/delivery";
import "./orderTrackCard.css";

/** One order in the list. The whole card opens that order's tracking page. */
function OrderTrackCard({ order, snapshot }: OrderTracking) {
  const status = describeStatus(snapshot);
  return (
    <Link className="order-card" to={`/account/orders/${order.id}`}>
      <div className="order-card__top">
        <div className="order-card__text">
          <p className="order-card__id">Order {order.id}</p>
          <p className="order-card__items">{itemsSummary(order)}</p>
        </div>
        <span className="order-card__total">{formatNaira(totalOf(order))}</span>
      </div>
      <TrackProgress stage={snapshot.stage} />
      <div className="order-card__bottom">
        <Badge tone={status.tone}>{status.text}</Badge>
        <span className="order-card__open">
          Track
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default OrderTrackCard;
