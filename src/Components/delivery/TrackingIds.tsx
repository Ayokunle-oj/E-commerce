import CopyField from "./CopyField";
import type { TrackedOrder } from "../../types/delivery";
import "./trackingIds.css";

/** Tracking ID and order ID, each with a Copy button. */
function TrackingIds({
  order,
}: {
  order: Pick<TrackedOrder, "id" | "trackingId">;
}) {
  return (
    <div className="tracking-ids">
      <CopyField label="Tracking ID" value={order.trackingId} />
      <CopyField label="Order ID" value={order.id} />
    </div>
  );
}

export default TrackingIds;
