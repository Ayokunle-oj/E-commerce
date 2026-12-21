import { Phone } from "lucide-react";
import PayCopyRow from "./PayCopyRow";
import PayPanelShell from "./PayPanelShell";
import { cleanLabel, isMoney, isUssdCode } from "../../services/paymentValidation";
import type { UssdDetails } from "../../types/payment";
import "./ussdPanel.css";

interface Props {
  details: UssdDetails;
  onSent: () => void;
  onExpire: () => void;
  onChangeMethod: () => void;
}

/** USSD step 2: the code to dial, with a Copy button and a Dial button for phones. */
function UssdPanel({ details, onSent, onExpire, onChangeMethod }: Props) {
  // The code is checked before it is shown or put in a phone link. Only digits, * and # get through.
  const safe = isUssdCode(details.code) && isMoney(details.amount) && details.amount > 0;

  return (
    <PayPanelShell
      title="Pay with USSD"
      amount={isMoney(details.amount) ? details.amount : 0}
      expiresAt={details.expiresAt}
      onExpire={onExpire}
      onChangeMethod={onChangeMethod}
      sentLabel="I’ve dialled the code"
      onSent={onSent}
      isDemo={details.isDemo}
    >
      {safe ? (
        <>
          <PayCopyRow label={`Code for ${cleanLabel(details.bankName)}`} display={details.code} copyValue={details.code} />
          <a className="ussd-panel__dial" href={`tel:${details.code.replace("#", "%23")}`}>
            <Phone size={16} aria-hidden="true" />
            Dial on this phone
          </a>
          <ol className="ussd-panel__steps">
            <li>Dial the code from the phone number linked to your bank account.</li>
            <li>Follow the prompts. Type your PIN on your phone only, never anywhere else.</li>
            <li>When your bank says it’s done, come back and tap “I’ve dialled the code”.</li>
          </ol>
        </>
      ) : (
        <p className="ussd-panel__error" role="alert">
          We couldn’t show this code safely. Please choose another payment method.
        </p>
      )}
    </PayPanelShell>
  );
}

export default UssdPanel;
