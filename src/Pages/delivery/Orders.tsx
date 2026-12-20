import { useEffect, useState } from "react";
import { PackageOpen } from "lucide-react";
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

/** /account/orders and /account/delivery: every order with its progress bar. */
function Orders() {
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

  return (
    <>
      <PageHeader
        title="Orders"
        description="Track your packages and confirm delivery."
      />
      {failed ? (
        <LoadError what="your orders" onRetry={retry} />
      ) : orders === null ? (
        <SkeletonRegion label="your orders" className="orders-list">
          <Skeleton height={150} radius="md" />
          <Skeleton height={150} radius="md" />
        </SkeletonRegion>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No orders yet"
          actions={<ButtonLink to="/">Start shopping</ButtonLink>}
        >
          Once you order something, you can follow it here.
        </EmptyState>
      ) : (
        <ul className="orders-list">
          {orders.map((o) => (
            <li key={o.order.id}>
              <OrderTrackCard {...o} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Orders;
