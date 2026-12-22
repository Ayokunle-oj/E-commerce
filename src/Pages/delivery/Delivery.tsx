import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import PageHeader from "../profile/PageHeader";
import OrderTrackCard from "../../Components/delivery/OrderTrackCard";
import EmptyState from "../../Components/Ui/EmptyState";
import { ButtonLink } from "../../Components/Ui/Button";
import LoadError from "../../Components/skeleton/LoadError";
import SkeletonRegion from "../../Components/skeleton/SkeletonRegion";
import { Skeleton } from "../../Components/skeleton/Skeleton";
import { fetchOrders } from "../../services/deliveryService";
import type { OrderTracking } from "../../types/delivery";
import "./orders.css";
import "./delivery.css";

// Finished means delivered AND confirmed by the customer
const isPast = ({ snapshot }: OrderTracking) =>
  snapshot.stage === "delivered" && snapshot.confirmed;

/** /account/delivery: what is still on the way, then what has arrived. */
function Delivery() {
  const [orders, setOrders] = useState<OrderTracking[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchOrders()
      .then((list) => !cancelled && setOrders(list))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setOrders(null);
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  const groups = [
    { title: "Active", list: (orders ?? []).filter((o) => !isPast(o)) },
    { title: "Past", list: (orders ?? []).filter(isPast) },
  ].filter((group) => group.list.length > 0);

  return (
    <>
      <PageHeader title="Delivery" description="Active and past deliveries." />
      {failed ? (
        <LoadError what="your deliveries" onRetry={retry} />
      ) : orders === null ? (
        <SkeletonRegion label="your deliveries" className="orders-list">
          <Skeleton height={150} radius="md" />
          <Skeleton height={150} radius="md" />
        </SkeletonRegion>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No deliveries yet"
          actions={<ButtonLink to="/">Start shopping</ButtonLink>}
        >
          Once you order something, its delivery shows here.
        </EmptyState>
      ) : (
        groups.map(({ title, list }) => (
          <section key={title}>
            <h2 className="delivery__title">{title}</h2>
            <ul className="orders-list">
              {list.map((o) => (
                <li key={o.order.id}>
                  <OrderTrackCard {...o} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

export default Delivery;
