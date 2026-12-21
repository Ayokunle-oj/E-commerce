import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { listUssdBanks } from "../../services/paymentService";
import { isId } from "../../services/paymentValidation";
import type { UssdBank } from "../../types/payment";
import "./ussdBankPick.css";

interface Props {
  onChoose: (bankId: string) => void;
  onChangeMethod: () => void;
  /** True while the code is being made. */
  working: boolean;
}

/** USSD step 1: which bank are you paying from? The code is different for every bank. */
function UssdBankPick({ onChoose, onChangeMethod, working }: Props) {
  const [banks, setBanks] = useState<UssdBank[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [bankId, setBankId] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    listUssdBanks()
      .then((list) => {
        if (!stale) setBanks(list.filter((b) => isId(b.id)));
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [attempt]);

  return (
    <div className="ussd-pick">
      <header className="ussd-pick__header">
        <button type="button" className="ussd-pick__back" onClick={onChangeMethod} aria-label="Back to choose a payment method">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h1 className="ussd-pick__title">Pay with USSD</h1>
      </header>

      <p className="ussd-pick__text">
        Choose the bank your phone number is linked to. We’ll give you a code to dial. You don’t need internet to pay.
      </p>

      {failed && (
        <div className="ussd-pick__error" role="alert">
          We couldn’t load the banks.{" "}
          <button
            type="button"
            className="ussd-pick__retry"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!failed && banks === null && <p className="ussd-pick__text">Loading banks…</p>}

      {banks && (
        <fieldset className="ussd-pick__list">
          <legend className="ussd-pick__legend">Your bank</legend>
          {banks.map((bank) => (
            <label key={bank.id} className={`ussd-pick__bank${bankId === bank.id ? " ussd-pick__bank--active" : ""}`}>
              <input
                type="radio"
                name="ussd-bank"
                value={bank.id}
                checked={bankId === bank.id}
                onChange={() => setBankId(bank.id)}
              />
              {bank.name}
            </label>
          ))}
        </fieldset>
      )}

      <div className="ussd-pick__actions">
        <button
          type="button"
          className="ussd-pick__go"
          disabled={!bankId || working}
          aria-busy={working || undefined}
          onClick={() => onChoose(bankId)}
        >
          {working ? "Getting your code…" : "Get my code"}
        </button>
        <button type="button" className="ussd-pick__change" onClick={onChangeMethod}>
          Change payment method
        </button>
      </div>
    </div>
  );
}

export default UssdBankPick;
