import { CreditCard, Landmark, Smartphone, type LucideIcon } from "lucide-react";
import { NEW_CARD, type MethodSelection } from "./methodSelection";
import type { PaymentMethodKind, SavedCard } from "../../types/payment";
import "./methodList.css";

interface Props {
  selection: MethodSelection;
  onChange: (next: MethodSelection) => void;
  /** null while the saved cards are loading */
  cards: SavedCard[] | null;
}

const METHODS: { kind: PaymentMethodKind; title: string; detail: string; icon: LucideIcon }[] = [
  { kind: "transfer", title: "Bank transfer", detail: "Pay from your banking app", icon: Landmark },
  { kind: "card", title: "Card", detail: "Saved card or a new one on Paystack", icon: CreditCard },
  { kind: "ussd", title: "USSD", detail: "Dial a code, no internet needed", icon: Smartphone },
];

/** The payment methods as one group of radio buttons. Choosing Card shows the saved cards under it. */
function MethodList({ selection, onChange, cards }: Props) {
  return (
    <fieldset className="method-list">
      <legend className="method-list__legend">Payment method</legend>

      {METHODS.map(({ kind, title, detail, icon: Icon }) => {
        const active = selection.kind === kind;
        return (
          <div key={kind} className="method-list__item">
            <label className={`method-list__option${active ? " method-list__option--active" : ""}`}>
              <input
                className="method-list__input"
                type="radio"
                name="payment-method"
                value={kind}
                checked={active}
                onChange={() =>
                  onChange({
                    kind,
                    cardId: kind === "card" ? (cards?.[0]?.id ?? NEW_CARD) : selection.cardId,
                  })
                }
              />
              <span className="method-list__icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="method-list__text">
                <span className="method-list__title">{title}</span>
                <span className="method-list__detail">{detail}</span>
              </span>
              <span className="method-list__radio" aria-hidden="true" />
            </label>

            {kind === "card" && active && (
              <div className="method-list__cards" role="radiogroup" aria-label="Choose a card">
                {cards === null && <p className="method-list__note">Loading your cards…</p>}
                {(cards ?? []).map((card) => (
                  <label key={card.id} className="method-list__card">
                    <input
                      type="radio"
                      name="payment-card"
                      checked={selection.cardId === card.id}
                      onChange={() => onChange({ kind: "card", cardId: card.id })}
                    />
                    <span>
                      {card.brand} •••• {card.last4}
                      <span className="method-list__detail"> · expires {card.expiry}</span>
                    </span>
                  </label>
                ))}
                <label className="method-list__card">
                  <input
                    type="radio"
                    name="payment-card"
                    checked={selection.cardId === NEW_CARD}
                    onChange={() => onChange({ kind: "card", cardId: NEW_CARD })}
                  />
                  <span>
                    Use a different card
                    <span className="method-list__detail"> · typed on Paystack’s secure page</span>
                  </span>
                </label>
              </div>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

export default MethodList;
