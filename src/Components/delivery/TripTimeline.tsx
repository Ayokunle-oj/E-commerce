import { DELIVERY_STAGES } from "../../data/deliveryStages";
import type { TrackedOrder, TrackingSnapshot } from "../../types/delivery";
import { formatDay, formatTime } from "./formatTime";
import "./tripTimeline.css";

function placeFor(key: string, order: TrackedOrder) {
  switch (key) {
    case "ordered":
      return "Payment received";
    case "packing":
      return `Packed at ${order.pickup.name}`;
    case "shipped":
      return `On its way by ${order.freight === "air" ? "air" : "sea"} freight`;
    case "in_transit":
      return `With your rider, ${order.rider.name}`;
    default:
      return `Delivered to ${order.dropoff.name}`;
  }
}

/** Newest first. Stages not reached yet are greyed out with no time. */
function TripTimeline({
  order,
  snapshot,
}: {
  order: TrackedOrder;
  snapshot: TrackingSnapshot;
}) {
  const rows = [...DELIVERY_STAGES].reverse();
  return (
    <ol className="trip-timeline" aria-label="Trip history">
      {rows.map((s) => {
        const at = snapshot.reachedAt[s.key];
        return (
          <li
            key={s.key}
            className={`trip-timeline__row${at ? "" : " trip-timeline__row--todo"}`}
          >
            <span className="trip-timeline__dot" aria-hidden="true" />
            <div className="trip-timeline__text">
              <p className="trip-timeline__title">{s.label}</p>
              <p className="trip-timeline__place">
                {at ? placeFor(s.key, order) : "Not yet"}
              </p>
            </div>
            {at && (
              <time className="trip-timeline__time" dateTime={at}>
                {formatTime(at)}
                <span>{formatDay(at)}</span>
              </time>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default TripTimeline;
