import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import EmptyState from "../Ui/EmptyState";
import { ButtonLink } from "../Ui/Button";
import LoadError from "../skeleton/LoadError";
import SkeletonRegion from "../skeleton/SkeletonRegion";
import { Skeleton } from "../skeleton/Skeleton";
import OrderTrackCard from "./OrderTrackCard";
import { fetchOrders } from "../../services/deliveryService";
import type { OrderTracking } from "../../types/delivery";
import "./recentOrders.css";

const SHOWN = 3;

/** The newest few orders, each opening its tracking page. Used on the account home. */
function RecentOrders() {
  const [orders, setOrders] = useState<OrderTracking[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchOrders()
      .then((list) => {
        if (cancelled) return;
        const newest = [...list].sort((a, b) =>
          (b.snapshot.reachedAt.ordered ?? "").localeCompare(
            a.snapshot.reachedAt.ordered ?? "",
          ),
        );
        setOrders(newest.slice(0, SHOWN));
      })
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

  if (failed) return <LoadError what="your orders" onRetry={retry} />;
  if (orders === null) {
    return (
      <SkeletonRegion label="your orders" className="recent-orders">
        <Skeleton height={140} radius="md" />
        <Skeleton height={140} radius="md" />
      </SkeletonRegion>
    );
  }
  if (orders.length === 0) {
    return (
      <EmptyState
        compact
        icon={Package}
        title="No orders yet"
        actions={
          <ButtonLink to="/" size="sm">
            Start shopping
          </ButtonLink>
        }
      >
        When you place an order, you&rsquo;ll be able to track it here.
      </EmptyState>
    );
  }
  return (
    <ul className="recent-orders">
      {orders.map((o) => (
        <li key={o.order.id}>
          <OrderTrackCard {...o} />
        </li>
      ))}
    </ul>
  );
}

export default RecentOrders;
