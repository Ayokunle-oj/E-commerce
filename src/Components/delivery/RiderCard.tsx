import { Phone } from "lucide-react";
import type { Rider } from "../../types/delivery";
import "../Ui/button.css";
import "./riderCard.css";

function RiderCard({ rider }: { rider: Rider }) {
  return (
    <div className="rider-card">
      <span className="rider-card__avatar" aria-hidden="true">
        {rider.name.charAt(0)}
      </span>
      <div className="rider-card__text">
        <p className="rider-card__name">{rider.name}</p>
        <p className="rider-card__role">Your rider</p>
      </div>
      <a className="btn btn--secondary btn--sm" href={`tel:${rider.phone}`}>
        <Phone size={16} aria-hidden="true" />
        Call
      </a>
    </div>
  );
}

export default RiderCard;
