import { DELIVERY_STAGES, stageIndex } from "../../data/deliveryStages";
import type { DeliveryStage } from "../../types/delivery";
import "./trackProgress.css";

/** Ordered > Packing > Shipped > Delivered. Purely visual: it shows where the package is. */
function TrackProgress({ stage }: { stage: DeliveryStage }) {
  const current = stageIndex(stage);
  return (
    <ol className="track-progress" aria-label="Delivery progress">
      {DELIVERY_STAGES.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li
            key={s.key}
            className={`track-progress__step track-progress__step--${state}`}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="track-progress__dot" aria-hidden="true" />
            <span className="track-progress__label">{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default TrackProgress;
