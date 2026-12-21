import PayCopyRow from "./PayCopyRow";
import PayPanelShell from "./PayPanelShell";
import { formatNaira } from "../../Pages/cart/cartUtils";
import { cleanLabel, isAccountNumber, isMoney } from "../../services/paymentValidation";
import type { TransferDetails } from "../../types/payment";
import "./transferPanel.css";

interface Props {
  details: TransferDetails;
  onSent: () => void;
  onExpire: () => void;
  onChangeMethod: () => void;
}

/** The bank transfer screen: the account to pay, with a Copy button on each line. */
function TransferPanel({ details, onSent, onExpire, onChangeMethod }: Props) {
  // The details are checked once more before they are shown. Anything odd is never displayed,
  // so a wrong account number can never be copied.
  const safe = isAccountNumber(details.accountNumber) && isMoney(details.amount) && details.amount > 0;

  return (
    <PayPanelShell
      title="Pay by transfer"
      amount={isMoney(details.amount) ? details.amount : 0}
      expiresAt={details.expiresAt}
      onExpire={onExpire}
      onChangeMethod={onChangeMethod}
      sentLabel="I’ve sent the money"
      onSent={onSent}
      isDemo={details.isDemo}
    >
      {safe ? (
        <>
          <PayCopyRow label="Bank name" display={cleanLabel(details.bankName)} copyValue={cleanLabel(details.bankName)} />
          <PayCopyRow label="Account number" display={details.accountNumber} copyValue={details.accountNumber} />
          <PayCopyRow label="Account name" display={cleanLabel(details.accountName)} copyValue={cleanLabel(details.accountName)} />
          <PayCopyRow label="Amount" display={formatNaira(details.amount)} copyValue={String(details.amount)} />
          <p className="transfer-panel__hint">
            Send the exact amount to this account only. A different amount may not be matched to your order.
          </p>
        </>
      ) : (
        <p className="transfer-panel__error" role="alert">
          We couldn’t show these payment details safely. Please choose another payment method.
        </p>
      )}
    </PayPanelShell>
  );
}

export default TransferPanel;
