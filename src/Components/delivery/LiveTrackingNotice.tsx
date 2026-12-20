import { ShieldCheck } from "lucide-react";
import { LIVE_VIEW_MINUTES } from "../../data/deliveryStages";
import type { DeliveryStage } from "../../types/delivery";
import "./liveTrackingNotice.css";

/** Shown in place of the map until the rider is close. The map is hidden to keep riders safe. */
function LiveTrackingNotice({ stage }: { stage: DeliveryStage }) {
  const text =
    stage === "in_transit"
      ? `Your rider is on the way. The live map opens when they are about ${LIVE_VIEW_MINUTES} minutes away. We hide it until then to keep our riders safe.`
      : `Live tracking starts once your rider has your order and is about ${LIVE_VIEW_MINUTES} minutes away. We hide it until then to keep our riders safe.`;
  return (
    <p className="live-notice" role="note">
      <ShieldCheck size={20} aria-hidden="true" />
      <span>{text}</span>
    </p>
  );
}

export default LiveTrackingNotice;
